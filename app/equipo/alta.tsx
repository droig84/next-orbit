"use client";

import Link from "next/link";
import { useActionState } from "react";
import { textosEquipo } from "@/lib/textos/equipo";
import { accionAgregar } from "./acciones";

const PAISES = ["Argentina", "Brasil", "Chile", "Colombia", "México", "Perú"];
const t = textosEquipo.alta;

export function FormularioAlta() {
  const [estado, accion, enviando] = useActionState(accionAgregar, {});
  const valores = estado.valores;
  return (
    <section className="bloque abierto" aria-labelledby="alta-titulo">
      <div>
        <h2 id="alta-titulo">{t.titulo}</h2>
        <p className="detalle">{t.intro}</p>
      </div>
      <form action={accion} className="bloque-formulario">
        <div className="campos">
          <label>
            {t.nombre}
            <input name="nombre" autoComplete="off" defaultValue={valores?.nombre} required />
          </label>
          <label>
            {t.correo}
            <input name="correo" type="email" autoComplete="off" defaultValue={valores?.correo} required />
          </label>
          <label>
            {t.telefono}
            <input name="telefono" type="tel" autoComplete="off" defaultValue={valores?.telefono} />
          </label>
          <label>
            {t.pais}
            <input name="pais" list="paises" autoComplete="off" defaultValue={valores?.pais} />
          </label>
          <datalist id="paises">
            {PAISES.map((pais) => (
              <option key={pais} value={pais} />
            ))}
          </datalist>
        </div>
        {estado.error && (
          <p className="error" role="alert">
            {estado.error}
          </p>
        )}
        <div className="acciones">
          <button className="boton fuerte" disabled={enviando}>
            {enviando ? t.enviando : t.boton}
          </button>
          <Link className="boton" href="/equipo">
            {textosEquipo.cancelar}
          </Link>
        </div>
      </form>
    </section>
  );
}
