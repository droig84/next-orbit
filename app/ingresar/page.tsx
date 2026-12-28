import { redirect } from "next/navigation";
import { interfaz, sesionActual } from "@/lib/sesion";
import { accionIngresar } from "../acciones";
import { SelectorIdioma } from "../idioma";
import { FormularioIngreso } from "./formulario";

export default async function Ingresar() {
  const sesion = await sesionActual();
  if (sesion) redirect(sesion.debeCrearClave ? "/crear-clave" : "/");
  const { t } = await interfaz();
  return (
    <main className="acceso">
      <section className="tarjeta">
        <SelectorIdioma compacto />
        <p className="marca">{t.marca}</p>
        <h1>{t.ingresar.titulo}</h1>
        <FormularioIngreso accion={accionIngresar} textos={t.ingresar} />
        <p className="detalle">{t.ingresar.ayuda}</p>
      </section>
    </main>
  );
}
