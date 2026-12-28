import type { Sql, TransactionSql } from "postgres";
import { cifrarClave, mismoTexto, nuevoToken, sha256, verificarClave, verificarClaveOSenuelo } from "./claves";
import type { Idioma } from "./idiomas";
import { LARGO_MAXIMO_CLAVE, LARGO_MINIMO_CLAVE, tieneLetraYNumero } from "./reglas-clave";

export const DIAS_SESION = 30;
const MAXIMO_INTENTOS = 10;

export type Sesion = {
  participanteId: string;
  inscripcionId: string;
  edicionId: string;
  nombre: string;
  idioma: Idioma | null;
  debeCrearClave: boolean;
};

export type ResultadoIngreso =
  | { ok: true; token: string; participanteId: string; debeCrearClave: boolean }
  | { ok: false; error: "credenciales" | "demasiados_intentos" };

export type ErrorClave = "corta" | "larga" | "simple" | "es_inicial" | "es_correo";
export type ResultadoCrearClave =
  | { ok: true; token: string }
  | { ok: false; error: ErrorClave | "ya_creada" };
export type ResultadoCambiarClave =
  | { ok: true; token: string }
  | { ok: false; error: ErrorClave | "es_la_misma" | "actual_incorrecta" | "demasiados_intentos" };

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

async function abrirSesion(sql: Sql | TransactionSql, participanteId: string): Promise<string> {
  const token = nuevoToken();
  await sql`
    insert into sesiones (token_hash, participante_id, expira_en)
    values (${sha256(token)}, ${participanteId}, now() + make_interval(days => ${DIAS_SESION}))`;
  return token;
}

/**
 * Cuenta el intento antes de revisar la clave, para que varios simultáneos no eludan el límite.
 * El límite es por correo y no por IP: en la apertura cientos de personas comparten la misma red.
 */
export async function registrarIntento(sql: Sql, cuenta: string): Promise<boolean> {
  const [fila] = await sql<{ intentos: number }[]>`
    insert into intentos_acceso as i (correo, intentos, ventana_desde) values (${cuenta}, 1, now())
    on conflict (correo) do update set
      intentos = case when i.ventana_desde < now() - interval '15 minutes' then 1 else i.intentos + 1 end,
      ventana_desde = case when i.ventana_desde < now() - interval '15 minutes' then now() else i.ventana_desde end
    returning intentos`;
  return fila!.intentos <= MAXIMO_INTENTOS;
}

export async function ingresar(
  sql: Sql,
  datos: { correo: string; clave: string; claveInicial: string },
): Promise<ResultadoIngreso> {
  const correo = normalizarCorreo(datos.correo);
  if (!correo || correo.length > 254 || datos.clave.length > LARGO_MAXIMO_CLAVE) {
    return { ok: false, error: "credenciales" };
  }
  if (!(await registrarIntento(sql, correo))) return { ok: false, error: "demasiados_intentos" };

  const [persona] = await sql<{ id: string; clave_hash: string | null }[]>`
    select p.id, p.clave_hash
    from participantes p
    join inscripciones i on i.participante_id = p.id
    join ediciones e on e.id = i.edicion_id and e.activa
    where p.correo = ${correo} and p.activo`;

  const valida =
    persona?.clave_hash === null
      ? mismoTexto(datos.clave, datos.claveInicial)
      : await verificarClaveOSenuelo(datos.clave, persona?.clave_hash);
  if (!persona || !valida) return { ok: false, error: "credenciales" };

  await sql`delete from intentos_acceso where correo = ${correo}`;
  const token = await abrirSesion(sql, persona.id);
  return { ok: true, token, participanteId: persona.id, debeCrearClave: persona.clave_hash === null };
}

export async function leerSesion(sql: Sql, token: string): Promise<Sesion | null> {
  const [fila] = await sql<Sesion[]>`
    select p.id as "participanteId", i.id as "inscripcionId", e.id as "edicionId", p.nombre, p.idioma,
      p.clave_hash is null as "debeCrearClave"
    from sesiones s
    join participantes p on p.id = s.participante_id and p.activo
    join inscripciones i on i.participante_id = p.id
    join ediciones e on e.id = i.edicion_id and e.activa
    where s.token_hash = ${sha256(token)} and s.expira_en > now()`;
  return fila ?? null;
}

export async function cerrarSesion(sql: Sql, token: string): Promise<void> {
  await sql`delete from sesiones where token_hash = ${sha256(token)}`;
}

function revisarClave(clave: string, correo: string, claveInicial: string): ErrorClave | null {
  if (mismoTexto(clave, claveInicial)) return "es_inicial";
  if (clave.length < LARGO_MINIMO_CLAVE) return "corta";
  if (clave.length > LARGO_MAXIMO_CLAVE) return "larga";
  if (normalizarCorreo(clave) === correo) return "es_correo";
  if (!tieneLetraYNumero(clave)) return "simple";
  return null;
}

/** Guarda la clave propia y completa la actividad de acceso, que enciende el módulo 1. */
export async function crearClave(
  sql: Sql,
  datos: { sesion: Sesion; clave: string; claveInicial: string },
): Promise<ResultadoCrearClave> {
  const { participanteId, inscripcionId, edicionId } = datos.sesion;
  const [persona] = await sql<{ correo: string }[]>`
    select correo from participantes where id = ${participanteId}`;
  const error = revisarClave(datos.clave, persona!.correo, datos.claveInicial);
  if (error) return { ok: false, error };

  const hash = await cifrarClave(datos.clave);
  return sql.begin(async (tx): Promise<ResultadoCrearClave> => {
    // Si dos sesiones con la clave inicial compiten, solo la primera define la clave.
    const guardada = await tx`
      update participantes set clave_hash = ${hash}
      where id = ${participanteId} and clave_hash is null returning id`;
    if (guardada.length === 0) return { ok: false, error: "ya_creada" };

    await tx`
      update inscripciones set activada_en = coalesce(activada_en, now()) where id = ${inscripcionId}`;
    await tx`
      insert into completaciones (inscripcion_id, actividad_id, edicion_id)
      select ${inscripcionId}, id, edicion_id from actividades
      where edicion_id = ${edicionId} and tipo = 'acceso' and publicada_en <= now()
      on conflict do nothing`;
    // Se cierran las demás sesiones abiertas con la clave inicial, que es compartida.
    await tx`delete from sesiones where participante_id = ${participanteId}`;
    return { ok: true, token: await abrirSesion(tx, participanteId) };
  });
}

/** Cambia la clave desde el perfil. Exige la actual y cierra las demás sesiones de la persona. */
export async function cambiarClave(
  sql: Sql,
  datos: { participanteId: string; actual: string; nueva: string; claveInicial: string },
): Promise<ResultadoCambiarClave> {
  const { participanteId, actual, nueva } = datos;
  const [persona] = await sql<{ correo: string; clave_hash: string | null }[]>`
    select correo, clave_hash from participantes where id = ${participanteId}`;
  const error = revisarClave(nueva, persona!.correo, datos.claveInicial);
  if (error) return { ok: false, error };
  if (actual.length > LARGO_MAXIMO_CLAVE) return { ok: false, error: "actual_incorrecta" };

  // Cuenta aparte del ingreso: equivocarse aquí no debe impedir entrar desde otro equipo.
  const cuenta = `cambio:${persona!.correo}`;
  if (!(await registrarIntento(sql, cuenta))) return { ok: false, error: "demasiados_intentos" };
  const anterior = persona!.clave_hash;
  if (anterior === null || !(await verificarClave(actual, anterior))) {
    return { ok: false, error: "actual_incorrecta" };
  }
  if (mismoTexto(actual, nueva)) return { ok: false, error: "es_la_misma" };

  const hash = await cifrarClave(nueva);
  return sql.begin(async (tx): Promise<ResultadoCambiarClave> => {
    // Si el equipo la restableció o hubo otro cambio mientras tanto, la clave verificada ya no rige.
    const cambiada = await tx`
      update participantes set clave_hash = ${hash}
      where id = ${participanteId} and clave_hash = ${anterior} returning id`;
    if (cambiada.length === 0) return { ok: false, error: "actual_incorrecta" };
    await tx`delete from intentos_acceso where correo = ${cuenta}`;
    await tx`delete from sesiones where participante_id = ${participanteId}`;
    return { ok: true, token: await abrirSesion(tx, participanteId) };
  });
}

/** Devuelve la cuenta a la clave inicial y cierra sus sesiones. Conserva puntos y avance. */
export async function restablecerClave(sql: Sql, correoIngresado: string): Promise<boolean> {
  const correo = normalizarCorreo(correoIngresado);
  return sql.begin(async (tx) => {
    const [persona] = await tx<{ id: string }[]>`
      update participantes set clave_hash = null where correo = ${correo} returning id`;
    if (!persona) return false;
    await tx`delete from sesiones where participante_id = ${persona.id}`;
    await tx`delete from intentos_acceso where correo = ${correo}`;
    return true;
  });
}
