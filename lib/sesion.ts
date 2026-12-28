import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { DIAS_SESION, leerSesion, type Sesion } from "./acceso";
import { db } from "./db";
import { type Administrador, HORAS_SESION_EQUIPO, leerSesionEquipo } from "./equipo";

const COOKIE = "orbit_sesion";

export async function leerToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

export async function guardarToken(token: string): Promise<void> {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DIAS_SESION * 24 * 60 * 60,
  });
}

export async function borrarToken(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export const sesionActual = cache(async (): Promise<Sesion | null> => {
  const token = await leerToken();
  return token ? leerSesion(db(), token) : null;
});

/** Para las páginas del portal: exige haber ingresado y tener clave propia. */
export async function exigirSesion(): Promise<Sesion> {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (sesion.debeCrearClave) redirect("/crear-clave");
  return sesion;
}

const COOKIE_EQUIPO = "orbit_equipo";
const RUTA_EQUIPO = "/equipo";

export async function leerTokenEquipo(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_EQUIPO)?.value;
}

export async function guardarTokenEquipo(token: string): Promise<void> {
  (await cookies()).set(COOKIE_EQUIPO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: RUTA_EQUIPO,
    maxAge: HORAS_SESION_EQUIPO * 60 * 60,
  });
}

export async function borrarTokenEquipo(): Promise<void> {
  (await cookies()).delete({ name: COOKIE_EQUIPO, path: RUTA_EQUIPO });
}

export const equipoActual = cache(async (): Promise<Administrador | null> => {
  const token = await leerTokenEquipo();
  return token ? leerSesionEquipo(db(), token) : null;
});

/** Toda página, acción o descarga del panel debe pasar por aquí. */
export async function exigirEquipo(): Promise<Administrador> {
  return (await equipoActual()) ?? redirect("/equipo/ingresar");
}
