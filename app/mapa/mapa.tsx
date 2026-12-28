"use client";

import dynamic from "next/dynamic";
import type { EstadoModulo } from "@/lib/estacion";
import "./mapa.css";

// Se dibuja en el navegador: el SVG pesa cientos de KB y el código que lo genera, muy pocos.
const Dibujo = dynamic(() => import("./dibujo"), { ssr: false });

export function MapaEstacion(props: { estados: EstadoModulo[]; descripcion: string; recienEncendido?: number }) {
  return (
    <div className="mapa">
      <Dibujo {...props} />
    </div>
  );
}
