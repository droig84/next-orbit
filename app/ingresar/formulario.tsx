"use client";

import { useActionState, useState } from "react";
import type { EstadoFormulario } from "../acciones";

type Textos = {
  correo: string;
  ejemplo?: string;
  clave: string;
  mostrar: string;
  ocultar: string;
  /** Si falta, no se ofrece elegir cuánto dura la sesión. */
  recordar?: string;
  boton: string;
  enviando: string;
};

type Props = {
  accion: (estado: EstadoFormulario, formulario: FormData) => Promise<EstadoFormulario>;
  textos: Textos;
};

export function FormularioIngreso({ accion, textos }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const [visible, setVisible] = useState(false);
  return (
    <form action={enviar} className="formulario">
      {estado.error && (
        <p className="error" role="alert">
          {estado.error}
        </p>
      )}
      <label htmlFor="correo">{textos.correo}</label>
      <input
        id="correo"
        name="correo"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        placeholder={textos.ejemplo}
        defaultValue={estado.correo}
        required
      />
      <label htmlFor="clave">{textos.clave}</label>
      <div className="con-boton">
        <input
          id="clave"
          name="clave"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <button type="button" aria-controls="clave" onClick={() => setVisible(!visible)}>
          {visible ? textos.ocultar : textos.mostrar}
        </button>
      </div>
      {textos.recordar && (
        <label className="casilla">
          <input type="checkbox" name="recordar" defaultChecked />
          {textos.recordar}
        </label>
      )}
      <button className="principal" disabled={enviando}>
        {enviando ? textos.enviando : textos.boton}
      </button>
    </form>
  );
}
