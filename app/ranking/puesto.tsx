import type { Puesto } from "@/lib/estacion";
import type { Idioma } from "@/lib/idiomas";
import { formatearIngreso, formatearPuntos, iniciales, textos } from "@/lib/textos";

type Props = { fila: Puesto; propia: boolean; modulos: number; idioma: Idioma };

export function FilaPuesto({ fila, propia, modulos, idioma }: Props) {
  const t = textos[idioma].ranking;
  return (
    <li className="puesto" value={fila.puesto} aria-current={propia ? "true" : undefined}>
      <strong className="lugar">{fila.puesto}</strong>
      <span className="iniciales" aria-hidden="true">
        {iniciales(fila.nombre)}
      </span>
      <span className="quien">
        <strong>
          {fila.nombre}
          {propia && ` (${t.tu})`}
        </strong>
        <span>{[fila.pais, t.ingreso(formatearIngreso(fila.ingreso, idioma))].filter(Boolean).join(" · ")}</span>
      </span>
      <span className="logro">
        <strong>{formatearPuntos(fila.puntos, idioma)}</strong>
        <span>{t.modulos(fila.encendidos, modulos)}</span>
      </span>
    </li>
  );
}
