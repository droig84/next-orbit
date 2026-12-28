import type { Sql } from "postgres";
import { normalizarCorreo, registrarIntento } from "./acceso";
import { cifrarClave, nuevoToken, sha256, verificarClaveOSenuelo } from "./claves";
import { LARGO_MAXIMO_CLAVE } from "./reglas-clave";

export const HORAS_SESION_EQUIPO = 12;

export type Administrador = { id: string; nombre: string };

export type ResultadoIngresoEquipo =
  | { ok: true; token: string }
  | { ok: false; error: "credenciales" | "demasiados_intentos" };

/** Crea la cuenta o, si ya existe, la reactiva con una clave nueva y cierra sus sesiones. */
export async function guardarCuentaEquipo(
  sql: Sql,
  datos: { correo: string; nombre: string },
): Promise<string> {
  const correo = normalizarCorreo(datos.correo);
  const clave = nuevoToken().slice(0, 20);
  const hash = await cifrarClave(clave);
  await sql.begin(async (tx) => {
    const [cuenta] = await tx<{ id: string }[]>`
      insert into administradores (correo, nombre, clave_hash) values (${correo}, ${datos.nombre}, ${hash})
      on conflict (correo) do update set
        nombre = excluded.nombre, clave_hash = excluded.clave_hash, activo = true
      returning id`;
    await tx`delete from sesiones_equipo where administrador_id = ${cuenta!.id}`;
    await tx`delete from intentos_acceso where correo = ${claveIntentos(correo)}`;
  });
  return clave;
}

// Una misma persona puede tener cuenta de participante y del equipo; sus intentos no se mezclan.
function claveIntentos(correo: string): string {
  return `equipo:${correo}`;
}

export async function ingresarEquipo(
  sql: Sql,
  datos: { correo: string; clave: string },
): Promise<ResultadoIngresoEquipo> {
  const correo = normalizarCorreo(datos.correo);
  if (!correo || correo.length > 254 || datos.clave.length > LARGO_MAXIMO_CLAVE) {
    return { ok: false, error: "credenciales" };
  }
  if (!(await registrarIntento(sql, claveIntentos(correo)))) return { ok: false, error: "demasiados_intentos" };

  const [cuenta] = await sql<{ id: string; clave_hash: string }[]>`
    select id, clave_hash from administradores where correo = ${correo} and activo`;
  const valida = await verificarClaveOSenuelo(datos.clave, cuenta?.clave_hash);
  if (!cuenta || !valida) return { ok: false, error: "credenciales" };

  await sql`delete from intentos_acceso where correo = ${claveIntentos(correo)}`;
  const token = nuevoToken();
  await sql`
    insert into sesiones_equipo (token_hash, administrador_id, expira_en)
    values (${sha256(token)}, ${cuenta.id}, now() + make_interval(hours => ${HORAS_SESION_EQUIPO}))`;
  return { ok: true, token };
}

export async function leerSesionEquipo(sql: Sql, token: string): Promise<Administrador | null> {
  const [fila] = await sql<Administrador[]>`
    select a.id, a.nombre from sesiones_equipo s
    join administradores a on a.id = s.administrador_id and a.activo
    where s.token_hash = ${sha256(token)} and s.expira_en > now()`;
  return fila ?? null;
}

export async function cerrarSesionEquipo(sql: Sql, token: string): Promise<void> {
  await sql`delete from sesiones_equipo where token_hash = ${sha256(token)}`;
}
