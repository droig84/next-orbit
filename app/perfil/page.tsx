import { LARGO_MINIMO_CLAVE } from "@/lib/reglas-clave";
import { db } from "@/lib/db";
import { leerPerfil } from "@/lib/participantes";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { accionCambiarClave, accionSalir } from "../acciones";
import { Cabecera } from "../cabecera";
import { FormularioClave } from "../formulario-clave";
import { SelectorIdioma } from "../idioma";

function iniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/);
  const extremos = palabras.length > 1 ? [palabras[0]!, palabras.at(-1)!] : palabras;
  return extremos.map((palabra) => [...palabra][0]!.toUpperCase()).join("");
}

export default async function Perfil() {
  const sesion = await exigirSesion();
  const persona = await leerPerfil(db(), sesion.participanteId);
  const { t: textos } = await interfaz();
  const t = textos.perfil;
  const { nueva, repetida, requisito, enviando } = textos.clave;

  return (
    <>
      <Cabecera actual="perfil" />
      <main className="contenido perfil">
        <div className="identidad">
          <span className="iniciales" aria-hidden="true">
            {iniciales(persona.nombre)}
          </span>
          <div>
            <h1>{persona.nombre}</h1>
            <p className="detalle">{[persona.correo, persona.pais].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        <p className="detalle">{t.datos}</p>

        <section className="bloque" aria-labelledby="idioma-titulo">
          <h2 id="idioma-titulo">{t.idioma}</h2>
          <SelectorIdioma />
          <p className="detalle">{t.idiomaNota}</p>
        </section>

        <section className="bloque" aria-labelledby="clave-titulo">
          <h2 id="clave-titulo">{t.clave}</h2>
          <FormularioClave
            accion={accionCambiarClave}
            textos={{ nueva, repetida, requisito, enviando, boton: t.boton }}
            largoMinimo={LARGO_MINIMO_CLAVE}
            cambio={{ actual: t.actual, guardada: t.guardada }}
          />
          <p className="detalle">{t.olvido}</p>
        </section>

        <form action={accionSalir}>
          <button className="boton">{t.salir}</button>
        </form>
      </main>
    </>
  );
}
