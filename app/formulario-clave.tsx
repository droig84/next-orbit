"use client";

import { useActionState, useState } from "react";
import { LARGO_MINIMO_CLAVE, tieneLetraYNumero } from "@/lib/reglas-clave";
import type { EstadoFormulario } from "./acciones";

type Props = {
  accion: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  textos: {
    nueva: string;
    repetida: string;
    requisitos: { largo: string; mezcla: string; iguales: string };
    enviando: string;
    boton: string;
  };
  /** Para un cambio de clave: pide también la actual y confirma en la misma página. */
  cambio?: { actual: string; guardada: string };
};

const VACIAS = { clave: "", repetida: "" };

export function FormularioClave({ accion, textos, cambio }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const [{ clave, repetida }, setEscritas] = useState(VACIAS);
  const requisitos = [
    { texto: textos.requisitos.largo, cumple: clave.length >= LARGO_MINIMO_CLAVE },
    { texto: textos.requisitos.mezcla, cumple: tieneLetraYNumero(clave) },
    { texto: textos.requisitos.iguales, cumple: clave !== "" && clave === repetida },
  ];
  return (
    <form action={enviar} className="formulario" onReset={() => setEscritas(VACIAS)}>
      {cambio && estado.guardada && (
        <p className="aviso" role="status">
          {cambio.guardada}
        </p>
      )}
      {estado.error && (
        <p className="error" role="alert">
          {estado.error}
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
        minLength={LARGO_MINIMO_CLAVE}
        aria-describedby="requisitos"
        onChange={({ target }) => setEscritas((previas) => ({ ...previas, clave: target.value }))}
        required
      />
      <label htmlFor="repetida">{textos.repetida}</label>
      <input
        id="repetida"
        name="repetida"
        type="password"
        autoComplete="new-password"
        onChange={({ target }) => setEscritas((previas) => ({ ...previas, repetida: target.value }))}
        required
      />
      <ul id="requisitos" className="requisitos">
        {requisitos.map(({ texto, cumple }) => (
          <li key={texto} className={cumple ? "cumple" : undefined}>
            <span role="img" aria-label={cumple ? "✓" : "○"} />
            {texto}
          </li>
        ))}
      </ul>
      <button className="principal" disabled={enviando}>
        {enviando ? textos.enviando : textos.boton}
      </button>
    </form>
  );
}
