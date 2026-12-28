import { redirect } from "next/navigation";
import { LARGO_MINIMO_CLAVE } from "@/lib/reglas-clave";
import { interfaz, sesionActual } from "@/lib/sesion";
import { accionCrearClave, accionSalir } from "../acciones";
import { FormularioClave } from "../formulario-clave";
import { SelectorIdioma } from "../idioma";

export default async function CrearClave() {
  const sesion = await sesionActual();
  if (!sesion) redirect("/ingresar");
  if (!sesion.debeCrearClave) redirect("/");
  const { t } = await interfaz();
  const { nueva, repetida, requisito, enviando } = t.clave;
  return (
    <main className="acceso">
      <section className="tarjeta">
        <SelectorIdioma compacto />
        <p className="marca">{t.marca}</p>
        <h1>{t.crearClave.titulo}</h1>
        <p className="detalle">{t.crearClave.intro}</p>
        <FormularioClave
          accion={accionCrearClave}
          textos={{ nueva, repetida, requisito, enviando, boton: t.crearClave.boton }}
          largoMinimo={LARGO_MINIMO_CLAVE}
        />
        <form action={accionSalir}>
          <button className="enlace">{t.perfil.salir}</button>
        </form>
      </section>
    </main>
  );
}
