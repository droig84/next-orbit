import Image from "next/image";
import insignia from "./fondos/insignia.webp";

export function Marca({ nombre }: { nombre: string }) {
  return (
    <span className="marca">
      {/* Ya viene en su tamaño final y muy liviana: no pasa por el optimizador. */}
      <Image src={insignia} alt="" unoptimized priority />
      {nombre}
    </span>
  );
}
