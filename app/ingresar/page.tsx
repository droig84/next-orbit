import { redirect } from "next/navigation";
import { interfaz, sesionActual } from "@/lib/sesion";
import { PantallaAcceso } from "../acceso";
import { accionIngresar } from "../acciones";
import { SelectorIdioma } from "../idioma";
import { FormularioIngreso } from "./formulario";

export default async function Ingresar() {
  const sesion = await sesionActual();
  if (sesion) redirect(sesion.debeCrearClave ? "/crear-clave" : "/");
  const { t: textos } = await interfaz();
  const t = textos.ingresar;
  return (
    <PantallaAcceso
      marca={textos.marca}
      extra={<SelectorIdioma compacto />}
      foto={{ edicion: t.edicion, nota: t.privado }}
      fotoEnCelular
      pie={t.sinAcceso}
    >
      <div className="recuadro">
        <strong>{t.primeraVez}</strong>
        <p>{t.primeraVezDetalle}</p>
      </div>
      <h1>{t.titulo}</h1>
      <p>{t.intro}</p>
      <FormularioIngreso
        accion={accionIngresar}
        textos={{
          correo: t.correo,
          ejemplo: t.ejemplo,
          clave: t.clave,
          mostrar: t.mostrar,
          ocultar: t.ocultar,
          recordar: t.recordar,
          boton: t.boton,
          enviando: t.enviando,
        }}
      />
      <details>
        <summary>{t.olvido}</summary>
        <p>{t.olvidoDetalle}</p>
      </details>
    </PantallaAcceso>
  );
}
