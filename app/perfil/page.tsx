import { db } from "@/lib/db";
import { leerPerfil } from "@/lib/participantes";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { iniciales } from "@/lib/textos";
import { accionCambiarClave, accionSalir } from "../acciones";
import { Cabecera } from "../cabecera";
import { FormularioClave } from "../formulario-clave";
import { SelectorIdioma } from "../idioma";

export default async function Perfil() {
  const sesion = await exigirSesion();
  const persona = await leerPerfil(db(), sesion.participanteId);
  const { t: textos } = await interfaz();
  const t = textos.perfil;
  const { nueva, repetida, requisitos, enviando } = textos.clave;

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
        <p className="nota gris">{t.datos}</p>

        <section className="bloque" aria-labelledby="idioma-titulo">
          <h2 id="idioma-titulo">{t.idioma}</h2>
          <SelectorIdioma />
          <p className="detalle">{t.idiomaNota}</p>
        </section>

        <section className="bloque" aria-labelledby="clave-titulo">
          <h2 id="clave-titulo">{t.clave}</h2>
          <FormularioClave
            accion={accionCambiarClave}
            textos={{ nueva, repetida, requisitos, enviando, boton: t.boton }}
            cambio={{ actual: t.actual, guardada: t.guardada }}
          />
          <p className="detalle">{t.olvido}</p>
        </section>

        <form action={accionSalir}>
          <button className="enlace">{t.salir}</button>
        </form>
      </main>
    </>
  );
}
