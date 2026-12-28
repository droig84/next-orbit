import { redirect } from "next/navigation";
import { LARGO_MINIMO_CLAVE } from "@/lib/acceso";
import { sesionActual } from "@/lib/sesion";
import { textos } from "@/lib/textos";
import { accionSalir } from "../acciones";
import { FormularioClave } from "./formulario";

export default async function CrearClave() {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeCrearClave) redirect("/");
  return (
    <main className="acceso">
      <section className="tarjeta">
        <p className="marca">{textos.marca}</p>
        <h1>{textos.crearClave.titulo}</h1>
        <p className="detalle">{textos.crearClave.intro}</p>
        <FormularioClave textos={textos.crearClave} largoMinimo={LARGO_MINIMO_CLAVE} />
        <form action={accionSalir}>
          <button className="enlace">{textos.menu.salir}</button>
        </form>
      </section>
    </main>
  );
}
