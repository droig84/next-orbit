"use server";

import { redirect } from "next/navigation";
import { cambiarClave, cerrarSesion, crearClave, ingresar } from "@/lib/acceso";
import { db } from "@/lib/db";
import { variable } from "@/lib/entorno";
import { campo } from "@/lib/formularios";
import { esIdioma } from "@/lib/idiomas";
import { guardarIdioma } from "@/lib/participantes";
import {
  borrarToken,
  exigirSesion,
  guardarIdiomaElegido,
  guardarToken,
  interfaz,
  leerIdiomaElegido,
  leerToken,
  sesionActual,
} from "@/lib/sesion";

export type EstadoFormulario = { error?: string; correo?: string; guardada?: boolean };

export async function accionIngresar(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const correo = campo(formulario, "correo");
  const resultado = await ingresar(db(), {
    correo,
    clave: campo(formulario, "clave"),
    claveInicial: variable("CLAVE_INICIAL"),
  });
  if (!resultado.ok) {
    const { t } = await interfaz();
    return { error: t.ingresar.errores[resultado.error], correo };
  }
  // Lo elegido en la pantalla de ingreso reemplaza lo guardado antes en el perfil.
  const idioma = await leerIdiomaElegido();
  if (idioma) await guardarIdioma(db(), resultado.participanteId, idioma);
  await guardarToken(resultado.token, campo(formulario, "recordar") !== "");
  redirect(resultado.debeCrearClave ? "/crear-clave" : "/");
}

export async function accionCrearClave(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeCrearClave) redirect("/");

  const { errores } = (await interfaz()).t.clave;
  const clave = campo(formulario, "clave");
  if (clave !== campo(formulario, "repetida")) return { error: errores.distintas };
  const resultado = await crearClave(db(), { sesion, clave, claveInicial: variable("CLAVE_INICIAL") });
  if (!resultado.ok) return { error: errores[resultado.error] };
  await guardarToken(resultado.token);
  redirect("/?bienvenida=1");
}

export async function accionCambiarClave(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const { participanteId } = await exigirSesion();
  const { errores } = (await interfaz()).t.clave;
  const nueva = campo(formulario, "clave");
  if (nueva !== campo(formulario, "repetida")) return { error: errores.distintas };
  const resultado = await cambiarClave(db(), {
    participanteId,
    actual: campo(formulario, "actual"),
    nueva,
    claveInicial: variable("CLAVE_INICIAL"),
  });
  if (!resultado.ok) return { error: errores[resultado.error] };
  await guardarToken(resultado.token);
  return { guardada: true };
}

export async function accionIdioma(formulario: FormData): Promise<void> {
  const idioma = campo(formulario, "idioma");
  if (!esIdioma(idioma)) return;
  await guardarIdiomaElegido(idioma);
  const sesion = await sesionActual();
  if (sesion) await guardarIdioma(db(), sesion.participanteId, idioma);
}

export async function accionSalir(): Promise<void> {
  const token = await leerToken();
  if (token) await cerrarSesion(db(), token);
  await borrarToken();
  redirect("/ingresar");
}
