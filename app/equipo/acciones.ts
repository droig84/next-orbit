"use server";

import { redirect } from "next/navigation";
import { normalizarCorreo, restablecerClave } from "@/lib/acceso";
import { db } from "@/lib/db";
import { cerrarSesionEquipo, ingresarEquipo } from "@/lib/equipo";
import { campo } from "@/lib/formularios";
import { agregarParticipante } from "@/lib/participantes";
import { borrarTokenEquipo, exigirEquipo, guardarTokenEquipo, leerTokenEquipo } from "@/lib/sesion";
import { textosEquipo } from "@/lib/textos/equipo";
import { leerTripulacion } from "@/lib/tripulacion";
import type { EstadoFormulario } from "../acciones";
import { enlacePanel } from "./enlaces";

export type EstadoAlta = { error?: string; valores?: Record<"nombre" | "correo" | "telefono" | "pais", string> };

export async function accionIngresarEquipo(_: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const correo = campo(formulario, "correo");
  const resultado = await ingresarEquipo(db(), { correo, clave: campo(formulario, "clave") });
  if (!resultado.ok) return { error: textosEquipo.ingresar.errores[resultado.error], correo };
  await guardarTokenEquipo(resultado.token);
  redirect("/equipo");
}

export async function accionSalirEquipo(): Promise<void> {
  const token = await leerTokenEquipo();
  if (token) await cerrarSesionEquipo(db(), token);
  await borrarTokenEquipo();
  redirect("/equipo/ingresar");
}

export async function accionAgregar(_: EstadoAlta, formulario: FormData): Promise<EstadoAlta> {
  await exigirEquipo();
  const valores = {
    nombre: campo(formulario, "nombre"),
    correo: campo(formulario, "correo"),
    telefono: campo(formulario, "telefono"),
    pais: campo(formulario, "pais"),
  };
  const error = await agregarParticipante(db(), valores);
  if (error) return { error: textosEquipo.alta.errores[error], valores };
  const correo = normalizarCorreo(valores.correo);
  const agregada = (await leerTripulacion(db()))?.find((p) => p.correo === correo);
  redirect(enlacePanel({ aviso: "agregada", persona: agregada?.inscripcionId }));
}

export async function accionRestablecer(formulario: FormData): Promise<void> {
  await exigirEquipo();
  const persona = campo(formulario, "persona");
  const filtros = {
    q: campo(formulario, "q"),
    pais: campo(formulario, "pais"),
    estado: campo(formulario, "estado"),
  };
  // El enlace lleva el identificador y no el correo, que quedaría en los registros del servidor.
  const elegida = (await leerTripulacion(db()))?.find((p) => p.inscripcionId === persona);
  const hecho = elegida !== undefined && (await restablecerClave(db(), elegida.correo));
  redirect(enlacePanel(hecho ? { ...filtros, aviso: "restablecida", persona } : filtros));
}
