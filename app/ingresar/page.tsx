import { redirect } from "next/navigation";
import { sesionActual } from "@/lib/sesion";
import { textos } from "@/lib/textos";
import { FormularioIngreso } from "./formulario";

export default async function Ingresar() {
  const sesion = await sesionActual();
  if (sesion) redirect(sesion.debeCrearClave ? "/crear-clave" : "/");
  return (
    <main className="acceso">
      <section className="tarjeta">
        <p className="marca">{textos.marca}</p>
        <h1>{textos.ingresar.titulo}</h1>
        <FormularioIngreso textos={textos.ingresar} />
        <p className="detalle">{textos.ingresar.ayuda}</p>
      </section>
    </main>
  );
}
