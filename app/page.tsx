import { db } from "@/lib/db";
import { leerEstacion, leerRanking } from "@/lib/estacion";
import { exigirSesion } from "@/lib/sesion";
import { formatearPuntos, textos } from "@/lib/textos";
import { Cabecera } from "./cabecera";

export default async function Estacion({ searchParams }: PageProps<"/">) {
  const sesion = await exigirSesion();
  const [modulos, ranking, { bienvenida }] = await Promise.all([
    leerEstacion(db(), sesion.inscripcionId),
    leerRanking(db(), sesion.edicionId),
    searchParams,
  ]);
  const propio = ranking.find((puesto) => puesto.inscripcionId === sesion.inscripcionId);
  const encendidos = modulos.filter((modulo) => modulo.estado === "encendido").length;
  const t = textos.estacion;

  return (
    <>
      <Cabecera actual="estacion" />
      <main className="contenido">
        {bienvenida && encendidos > 0 && (
          <p className="aviso" role="status">
            {t.bienvenida}
          </p>
        )}
        <h1>{t.saludo(sesion.nombre)}</h1>
        <p className="detalle">{t.encendidos(encendidos, modulos.length)}</p>
        {propio && (
          <dl className="resumen">
            <div>
              <dt>{t.puntos}</dt>
              <dd>{formatearPuntos(propio.puntos)}</dd>
            </div>
            <div>
              <dt>{t.puesto}</dt>
              <dd>{propio.puesto}</dd>
            </div>
          </dl>
        )}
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
