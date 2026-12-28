import type { Idioma } from "../idiomas";
import { en } from "./en";
import { es, type Textos } from "./es";
import { pt } from "./pt";

export const textos: Record<Idioma, Textos> = { es, pt, en };

export const NOMBRES_IDIOMA: Record<Idioma, string> = { es: "Español", pt: "Português", en: "English" };

export function primerNombre(nombre: string): string {
  return nombre.trim().split(/\s+/)[0]!;
}

export function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  const extremos = palabras.length > 1 ? [palabras[0]!, palabras.at(-1)!] : palabras;
  return extremos.map((palabra) => [...palabra][0]!.toUpperCase()).join("");
}

const REGIONES: Record<Idioma, string> = { es: "es-CL", pt: "pt-BR", en: "en-US" };

export function formatearPuntos(puntos: number, idioma: Idioma): string {
  return Math.round(puntos).toLocaleString(REGIONES[idioma]);
}

/** Una sola zona horaria para todos: así las horas del ranking explican el orden de los empates. */
export function formatearIngreso(instante: Date, idioma: Idioma): string {
  return instante.toLocaleString(REGIONES[idioma], {
    timeZone: "America/Santiago",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}
