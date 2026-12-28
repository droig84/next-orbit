"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "./acciones";

type Props = {
  accion: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  textos: { nueva: string; repetida: string; requisito: string; enviando: string; boton: string };
  largoMinimo: number;
  /** Para un cambio de clave: pide también la actual y confirma en la misma página. */
  cambio?: { actual: string; guardada: string };
};

export function FormularioClave({ accion, textos, largoMinimo, cambio }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  return (
    <form action={enviar} className="formulario">
      {cambio && estado.guardada && (
        <p className="aviso" role="status">
          {cambio.guardada}
        </p>
      )}
      {cambio && (
        <>
          <label htmlFor="actual">{cambio.actual}</label>
          <input id="actual" name="actual" type="password" autoComplete="current-password" required />
        </>
      )}
      <label htmlFor="clave">{textos.nueva}</label>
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
