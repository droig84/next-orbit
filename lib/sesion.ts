import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { DIAS_SESION, leerSesion, type Sesion } from "./acceso";
import { db } from "./db";
import { type Administrador, HORAS_SESION_EQUIPO, leerSesionEquipo } from "./equipo";
import { esIdioma, type Idioma, idiomaPreferido } from "./idiomas";
import { textos } from "./textos";
import type { Textos } from "./textos/es";

const COOKIE = "orbit_sesion";

export async function leerToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

const COOKIE_BREVE = "orbit_sesion_breve";

/** Sin `recordar`, la sesión se olvida al cerrar el navegador. Al cambiar la clave se respeta lo elegido al ingresar. */
export async function guardarToken(token: string, recordar?: boolean): Promise<void> {
  const galletas = await cookies();
  const breve = recordar === undefined ? galletas.has(COOKIE_BREVE) : !recordar;
  if (breve) {
    galletas.set(COOKIE_BREVE, "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
  } else {
    galletas.delete(COOKIE_BREVE);
  }
  galletas.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: breve ? undefined : DIAS_SESION * 24 * 60 * 60,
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

const COOKIE_IDIOMA = "orbit_idioma";

/** Idioma elegido en este navegador, si la persona ya eligió uno. */
export async function leerIdiomaElegido(): Promise<Idioma | null> {
  const valor = (await cookies()).get(COOKIE_IDIOMA)?.value;
  return esIdioma(valor) ? valor : null;
}

export async function guardarIdiomaElegido(idioma: Idioma): Promise<void> {
  (await cookies()).set(COOKIE_IDIOMA, idioma, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
  });
}

export const idiomaActual = cache(
  async (): Promise<Idioma> =>
    (await sesionActual())?.idioma ??
    (await leerIdiomaElegido()) ??
    idiomaPreferido((await headers()).get("accept-language")),
);

/** Idioma y textos de la persona que está viendo la página. */
export async function interfaz(): Promise<{ idioma: Idioma; t: Textos }> {
  const idioma = await idiomaActual();
  return { idioma, t: textos[idioma] };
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
