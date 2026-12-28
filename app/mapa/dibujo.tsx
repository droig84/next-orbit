"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { EstadoModulo } from "@/lib/estacion";
import { dibujarEstacion } from "@/lib/mapa/estacion";

const ANGOSTA = "(max-width: 640px)";

function escucharAncho(avisar: () => void): () => void {
  const consulta = window.matchMedia(ANGOSTA);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

type Props = { estados: EstadoModulo[]; descripcion: string; recienEncendido?: number };

/** Los estados van en el orden de los módulos. Los paneles se encienden con la estación completa. */
export default function Dibujo({ estados, descripcion, recienEncendido }: Props) {
  const mapa = useMemo(() => dibujarEstacion(estados.length), [estados.length]);
  const angosta = useSyncExternalStore(escucharAncho, () => window.matchMedia(ANGOSTA).matches);
  const completa = estados.every((estado) => estado === "encendido");

  return (
    <svg viewBox={angosta ? mapa.compacto : mapa.completo} role="img" aria-label={descripcion}>
      <defs>
        <filter id="brillo" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="halo" />
          <feColorMatrix in="halo" values="0 0 0 0 .76  0 0 0 0 .98  0 0 0 0 .21  0 0 0 .9 0" result="lima" />
          <feMerge>
            <feMergeNode in="lima" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {mapa.piezas.map(({ tipo, modulo, svg }, indice) => {
        const estado = modulo ? estados[modulo - 1] : tipo === "panel" && completa ? "encendido" : "";
        const nuevo = modulo !== undefined && modulo === recienEncendido ? "recien" : "";
        // El SVG lo genera dibujarEstacion a partir de un número; no incluye datos de personas.
        return <g key={indice} className={`${tipo} ${estado} ${nuevo}`} dangerouslySetInnerHTML={{ __html: svg }} />;
      })}
    </svg>
  );
}
