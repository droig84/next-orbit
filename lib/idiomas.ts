export const IDIOMAS = ["es", "pt", "en"] as const;
export type Idioma = (typeof IDIOMAS)[number];

export function esIdioma(valor: unknown): valor is Idioma {
  return IDIOMAS.includes(valor as Idioma);
}

/** Primer idioma disponible según las preferencias del navegador (Accept-Language). */
export function idiomaPreferido(encabezado: string | null): Idioma {
  const preferencias = (encabezado ?? "")
    .split(",")
    .map((parte) => {
      const [etiqueta = "", ...parametros] = parte.trim().toLowerCase().split(";");
      const q = parametros.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { idioma: etiqueta.split("-")[0], peso: q ? Number(q.slice(2)) : 1 };
    })
    .filter(({ peso }) => peso > 0)
    .sort((a, b) => b.peso - a.peso);
  return preferencias.map((p) => p.idioma).find(esIdioma) ?? "es";
}
