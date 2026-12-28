import type { Idioma } from "../idiomas";
import { en } from "./en";
import { es, type Textos } from "./es";
import { pt } from "./pt";

export const textos: Record<Idioma, Textos> = { es, pt, en };

export const NOMBRES_IDIOMA: Record<Idioma, string> = { es: "Español", pt: "Português", en: "English" };

const REGIONES: Record<Idioma, string> = { es: "es-CL", pt: "pt-BR", en: "en-US" };

export function formatearPuntos(puntos: number, idioma: Idioma): string {
  return Math.round(puntos).toLocaleString(REGIONES[idioma]);
}
