"use client";

import { useActionState } from "react";
import { accionIngresar } from "../acciones";

type Textos = { correo: string; clave: string; boton: string; enviando: string };

export function FormularioIngreso({ textos }: { textos: Textos }) {
  const [estado, accion, enviando] = useActionState(accionIngresar, {});
  return (
    <form action={accion} className="formulario">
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
