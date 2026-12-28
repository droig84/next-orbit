import postgres, { type Sql } from "postgres";
import { crearClave, ingresar, leerSesion, type Sesion } from "@/lib/acceso";
import { migrar } from "@/lib/migraciones";
import { guardarParticipantes } from "@/lib/participantes";

export const CLAVE_INICIAL = "inicial-de-prueba";
export const CLAVE_PROPIA = "mi-clave-propia-1";

export function conectarPrueba(): Sql {
  const url = process.env.TEST_DATABASE_URL ?? "postgres://orbit:orbit@localhost:5432/next_orbit_test";
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("La base de prueba debe terminar en _test");
  return postgres(url, { prepare: false, onnotice: () => {} });
}

export async function reiniciar(sql: Sql): Promise<void> {
  await sql.unsafe("drop schema public cascade; create schema public");
  await migrar(sql);
}

export async function vaciar(sql: Sql): Promise<void> {
  await sql`truncate ediciones, participantes, administradores, intentos_acceso cascade`;
}

export async function agregar(sql: Sql, ...correos: string[]): Promise<void> {
  await guardarParticipantes(
    sql,
    correos.map((correo) => ({ correo, nombre: correo.split("@")[0]!, pais: null, telefono: null })),
  );
}

export async function entrar(sql: Sql, correo: string, clave = CLAVE_INICIAL): Promise<Sesion> {
  const ingreso = await ingresar(sql, { correo, clave, claveInicial: CLAVE_INICIAL });
  if (!ingreso.ok) throw new Error(ingreso.error);
  return (await leerSesion(sql, ingreso.token))!;
}

export async function activar(sql: Sql, correo: string): Promise<Sesion> {
  const sesion = await entrar(sql, correo);
  await crearClave(sql, { sesion, clave: CLAVE_PROPIA, claveInicial: CLAVE_INICIAL });
  return sesion;
}
