import { redirect } from "next/navigation";
import { PantallaAcceso } from "@/app/acceso";
import { FormularioIngreso } from "@/app/ingresar/formulario";
import { equipoActual } from "@/lib/sesion";
import { textosEquipo } from "@/lib/textos/equipo";
import { accionIngresarEquipo } from "../acciones";

export default async function IngresarEquipo() {
  if (await equipoActual()) redirect("/equipo");
  return (
    <PantallaAcceso marca={textosEquipo.marca}>
      <h1>{textosEquipo.ingresar.titulo}</h1>
      <FormularioIngreso accion={accionIngresarEquipo} textos={textosEquipo.ingresar} />
    </PantallaAcceso>
  );
}
