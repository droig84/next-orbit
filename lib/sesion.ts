import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { DIAS_SESION, leerSesion, type Sesion } from "./acceso";
import { db } from "./db";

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
