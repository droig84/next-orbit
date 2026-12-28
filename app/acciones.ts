"use server";

import { redirect } from "next/navigation";
import { cerrarSesion, crearClave, ingresar } from "@/lib/acceso";
import { db } from "@/lib/db";
import { variable } from "@/lib/entorno";
import { borrarToken, guardarToken, leerToken, sesionActual } from "@/lib/sesion";
import { textos } from "@/lib/textos";

export type EstadoFormulario = { error?: string; correo?: string };

function campo(formulario: FormData, nombre: string): string {
  const valor = formulario.get(nombre);
  return typeof valor === "string" ? valor : "";
}

export async function accionIngresar(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const correo = campo(formulario, "correo");
  const resultado = await ingresar(db(), {
    correo,
    clave: campo(formulario, "clave"),
    claveInicial: variable("CLAVE_INICIAL"),
  });
  if (!resultado.ok) return { error: textos.ingresar.errores[resultado.error], correo };
  await guardarToken(resultado.token);
  redirect(resultado.debeCrearClave ? "/crear-clave" : "/");
}

export async function accionCrearClave(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeCrearClave) redirect("/");

  const clave = campo(formulario, "clave");
  if (clave !== campo(formulario, "repetida")) return { error: textos.crearClave.errores.distintas };
  const resultado = await crearClave(db(), { sesion, clave, claveInicial: variable("CLAVE_INICIAL") });
  if (!resultado.ok) return { error: textos.crearClave.errores[resultado.error] };
  await guardarToken(resultado.token);
  redirect("/?bienvenida=1");
}

export async function accionSalir(): Promise<void> {
  const token = await leerToken();
  if (token) await cerrarSesion(db(), token);
  await borrarToken();
  redirect("/ingresar");
}
