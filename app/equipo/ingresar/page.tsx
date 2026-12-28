import { redirect } from "next/navigation";
import { FormularioIngreso } from "@/app/ingresar/formulario";
import { equipoActual } from "@/lib/sesion";
import { textos } from "@/lib/textos";
import { accionIngresarEquipo } from "../acciones";

export default async function IngresarEquipo() {
  if (await equipoActual()) redirect("/equipo");
  return (
    <main className="acceso">
      <section className="tarjeta">
        <p className="marca">{textos.marca}</p>
        <h1>{textos.equipo.ingresar.titulo}</h1>
        <FormularioIngreso accion={accionIngresarEquipo} textos={{ ...textos.ingresar, ...textos.equipo.ingresar }} />
      </section>
    </main>
  );
}
