"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "../acciones";

type Textos = { correo: string; clave: string; boton: string; enviando: string };

type Props = {
  accion: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  textos: Textos;
};

export function FormularioIngreso({ accion, textos }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  return (
    <form action={enviar} className="formulario">
      <label htmlFor="correo">{textos.correo}</label>
      <input
        id="correo"
        name="correo"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        defaultValue={estado.correo}
        required
      />
      <label htmlFor="clave">{textos.clave}</label>
      <input id="clave" name="clave" type="password" autoComplete="current-password" required />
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
