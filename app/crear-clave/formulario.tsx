"use client";

import { useActionState } from "react";
import { accionCrearClave } from "../acciones";

type Textos = { clave: string; repetida: string; requisito: string; boton: string; enviando: string };

export function FormularioClave({ textos, largoMinimo }: { textos: Textos; largoMinimo: number }) {
  const [estado, accion, enviando] = useActionState(accionCrearClave, {});
  return (
    <form action={accion} className="formulario">
      <label htmlFor="clave">{textos.clave}</label>
      <input
        id="clave"
        name="clave"
        type="password"
        autoComplete="new-password"
        minLength={largoMinimo}
        aria-describedby="requisito"
        required
      />
      <p id="requisito" className="detalle">
        {textos.requisito}
      </p>
      <label htmlFor="repetida">{textos.repetida}</label>
      <input id="repetida" name="repetida" type="password" autoComplete="new-password" required />
      {estado.error && (
        <p className="error" role="alert">
          {estado.error}
        </p>
      )}
      <button className="principal" disabled={enviando}>
        {enviando ? textos.enviando : textos.boton}
      </button>
    </form>
  );
}
