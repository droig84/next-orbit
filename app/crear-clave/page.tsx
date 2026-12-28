import { redirect } from "next/navigation";
import { interfaz, sesionActual } from "@/lib/sesion";
import { PantallaAcceso } from "../acceso";
import { accionCrearClave, accionSalir } from "../acciones";
import { FormularioClave } from "../formulario-clave";
import { SelectorIdioma } from "../idioma";

export default async function CrearClave() {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeCrearClave) redirect("/");
  const { t } = await interfaz();
  const { nueva, repetida, requisitos, enviando } = t.clave;
  return (
    <PantallaAcceso
      marca={t.marca}
      extra={<SelectorIdioma compacto />}
      foto={{ edicion: t.ingresar.edicion, nota: t.ingresar.privado }}
      pie={t.ingresar.sinAcceso}
    >
      <h1>{t.crearClave.titulo}</h1>
      <p>{t.crearClave.intro}</p>
      <FormularioClave
        accion={accionCrearClave}
        textos={{ nueva, repetida, requisitos, enviando, boton: t.crearClave.boton }}
      />
      <form action={accionSalir}>
        <button className="enlace">{t.perfil.salir}</button>
      </form>
    </PantallaAcceso>
  );
}
