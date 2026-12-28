import { IDIOMAS } from "@/lib/idiomas";
import { interfaz } from "@/lib/sesion";
import { NOMBRES_IDIOMA } from "@/lib/textos";
import { accionIdioma } from "./acciones";

export async function SelectorIdioma({ compacto = false }: { compacto?: boolean }) {
  const { idioma, t } = await interfaz();
  return (
    <form action={accionIdioma} className={compacto ? "idiomas compacto" : "idiomas"} role="group" aria-label={t.idioma}>
      {IDIOMAS.map((opcion) => (
        <button key={opcion} name="idioma" value={opcion} lang={opcion} aria-pressed={opcion === idioma}>
          {compacto ? <abbr title={NOMBRES_IDIOMA[opcion]}>{opcion.toUpperCase()}</abbr> : NOMBRES_IDIOMA[opcion]}
        </button>
      ))}
    </form>
  );
}
