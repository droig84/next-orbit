import { db } from "@/lib/db";
import { type EstadoModulo, leerEstacion, leerRanking } from "@/lib/estacion";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { formatearPuntos } from "@/lib/textos";
import { Cabecera } from "./cabecera";
import { MapaEstacion } from "./mapa/mapa";

const ESTADOS: EstadoModulo[] = ["encendido", "en_progreso", "pendiente", "proximamente"];

export default async function Estacion({ searchParams }: PageProps<"/">) {
  const sesion = await exigirSesion();
  const [modulos, ranking, { bienvenida }] = await Promise.all([
    leerEstacion(db(), sesion.inscripcionId),
    leerRanking(db(), sesion.edicionId),
    searchParams,
  ]);
  const propio = ranking.find((puesto) => puesto.inscripcionId === sesion.inscripcionId);
  const encendidos = modulos.filter((modulo) => modulo.estado === "encendido").length;
  const celebrar = bienvenida !== undefined && encendidos > 0;
  const { idioma, t: textos } = await interfaz();
  const t = textos.estacion;

  return (
    <>
      <Cabecera actual="estacion" />
      <main className="contenido">
        {celebrar && (
          <p className="aviso" role="status">
            {t.bienvenida}
          </p>
        )}
        <h1>{t.saludo(sesion.nombre)}</h1>
        {propio && (
          <dl className="resumen">
            <div>
              <dt>{t.puntos}</dt>
              <dd>{formatearPuntos(propio.puntos, idioma)}</dd>
            </div>
            <div>
              <dt>{t.puesto}</dt>
              <dd>{propio.puesto}</dd>
            </div>
          </dl>
        )}
        <section className="estacion" aria-labelledby="estacion-titulo">
          <div>
            <h2 id="estacion-titulo">{t.titulo}</h2>
            <p>{t.encendidos(encendidos, modulos.length)}</p>
          </div>
          <MapaEstacion
            estados={modulos.map((modulo) => modulo.estado)}
            descripcion={t.descripcion(encendidos, modulos.length)}
            recienEncendido={celebrar ? 1 : undefined}
          />
          <ul className="leyenda" aria-label={t.leyenda}>
            {ESTADOS.filter((estado) => modulos.some((modulo) => modulo.estado === estado)).map((estado) => (
              <li key={estado} className={estado}>
                {t.estados[estado]}
              </li>
            ))}
          </ul>
        </section>
        <ol className="modulos">
          {modulos.map((modulo) => (
            <li key={modulo.posicion} className={`modulo ${modulo.estado}`}>
              <strong>{modulo.nombre ?? t.modulo(modulo.posicion)}</strong>
              <span>{t.estados[modulo.estado]}</span>
              {modulo.actividades > 1 && <span>{t.avance(modulo.completadas, modulo.actividades)}</span>}
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
