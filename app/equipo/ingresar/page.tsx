import { redirect } from "next/navigation";
import { FormularioIngreso } from "@/app/ingresar/formulario";
import { equipoActual } from "@/lib/sesion";
import { textosEquipo } from "@/lib/textos/equipo";
import { accionIngresarEquipo } from "../acciones";

export default async function IngresarEquipo() {
  if (await equipoActual()) redirect("/equipo");
  return (
    <main className="acceso">
      <section className="tarjeta">
        <p className="marca">{textosEquipo.marca}</p>
        <h1>{textosEquipo.ingresar.titulo}</h1>
        <FormularioIngreso accion={accionIngresarEquipo} textos={textosEquipo.ingresar} />
      </section>
    </main>
  );
}
