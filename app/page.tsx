import Link from "next/link";
import { db } from "@/lib/db";
import { contarInscritos, type EstadoModulo, leerEstacion, leerRanking } from "@/lib/estacion";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { formatearPuntos, primerNombre } from "@/lib/textos";
import { accionSalir } from "./acciones";
import { Cabecera } from "./cabecera";
import { MapaEstacion } from "./mapa/mapa";
import { FilaPuesto } from "./ranking/puesto";

const ESTADOS: EstadoModulo[] = ["encendido", "en_progreso", "pendiente", "proximamente"];
const PRIMEROS = 5;

function dosCifras(posicion: number): string {
  return String(posicion).padStart(2, "0");
}

export default async function Inicio({ searchParams }: PageProps<"/">) {
  const sesion = await exigirSesion();
  const [modulos, ranking, inscritos, { bienvenida }] = await Promise.all([
    leerEstacion(db(), sesion.inscripcionId),
    leerRanking(db(), sesion.edicionId),
    contarInscritos(db(), sesion.edicionId),
    searchParams,
  ]);
  const { idioma, t: textos } = await interfaz();
  const t = textos.estacion;

  const nombre = primerNombre(sesion.nombre);
  const propio = ranking.find((puesto) => puesto.inscripcionId === sesion.inscripcionId);
  const encendidos = modulos.filter((modulo) => modulo.estado === "encendido").length;
  const abiertos = modulos.filter((modulo) => modulo.estado !== "proximamente");
  const proximos = modulos.filter((modulo) => modulo.estado === "proximamente");
  const celebrar = bienvenida !== undefined && encendidos > 0;
  const recienPartida = encendidos === 1 && proximos.length === modulos.length - 1;
  const aBordo = inscritos === 0 ? 0 : Math.round((ranking.length / inscritos) * 100);
  const textoProximas =
    proximos.length > 0 &&
    t.proximasDetalle(proximos[0]!.posicion, proximos.at(-1)!.posicion);

  return (
    <>
      <Cabecera actual="estacion" />
      <main className="inicio">
        {celebrar && (
          <div className="celebracion" role="status">
            <span className="insignia-modulo" aria-hidden="true">
              01
            </span>
            <div>
              <span className="antetitulo">
                {t.encendido}
                {propio && ` · +${formatearPuntos(propio.puntos, idioma)} pts`}
              </span>
              <strong>{t.bienvenida(nombre)}</strong>
              <p>{t.bienvenidaDetalle}</p>
            </div>
          </div>
        )}

        <section className="portada">
          <div>
            <span className="antetitulo">{t.centro}</span>
            <h1>{t.portada}</h1>
            <p>{recienPartida ? t.portadaInicio(proximos.length) : t.portadaAvance(encendidos, modulos.length)}</p>
            <div className="acciones">
              <Link className="boton lima" href="/ranking">
                {t.verRanking}
              </Link>
              <a className="boton claro" href="#estacion">
                {t.verEstacion}
              </a>
            </div>
          </div>
        </section>

        <dl className="tablero">
          <div>
            <dt>{t.puntos}</dt>
            <dd>{formatearPuntos(propio?.puntos ?? 0, idioma)}</dd>
          </div>
          <div>
            <dt>{t.puesto}</dt>
            <dd>{propio ? `#${propio.puesto}` : "–"}</dd>
          </div>
          <div>
            <dt>{t.modulos}</dt>
            <dd>
              {encendidos}/{modulos.length}
            </dd>
          </div>
          <div className="solo-escritorio">
            <dt>{t.aBordo}</dt>
            <dd>{aBordo} %</dd>
          </div>
        </dl>

        <section className="estacion" id="estacion" aria-labelledby="estacion-titulo">
          <div>
            <span className="solo-celular">
              {t.centro} · {t.saludo(nombre)}
            </span>
            <h2 id="estacion-titulo" className="con-marca">
              {t.titulo}
            </h2>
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

        <section className="lideres solo-escritorio" aria-labelledby="lideres-titulo">
          <h2 id="lideres-titulo">{textos.ranking.titulo}</h2>
          <p>{textos.ranking.empates}</p>
          <ol className="puestos">
            {ranking.slice(0, PRIMEROS).map((fila) => (
              <FilaPuesto
                key={fila.inscripcionId}
                fila={fila}
                propia={fila === propio}
                modulos={modulos.length}
                idioma={idioma}
              />
            ))}
            {propio && propio.puesto > PRIMEROS && (
              <>
                {propio.puesto > PRIMEROS + 1 && (
                  <li className="salto" aria-hidden="true">
                    ···
                  </li>
                )}
                <FilaPuesto fila={propio} propia modulos={modulos.length} idioma={idioma} />
              </>
            )}
          </ol>
          <Link href="/ranking">{textos.ranking.completo} →</Link>
          {textoProximas && (
            <div className="proximas">
              <strong>{t.proximas}</strong>
              <p>{textoProximas}</p>
            </div>
          )}
        </section>

        <section className="misiones solo-celular" aria-labelledby="misiones-titulo">
          <h2 id="misiones-titulo" className="con-marca">
            {t.misiones}
          </h2>
          {abiertos.map((modulo) => (
            <div key={modulo.posicion} className={`mision ${modulo.estado}`}>
              <span className="insignia-modulo" aria-hidden="true">
                {dosCifras(modulo.posicion)}
              </span>
              <span>
                <strong>{modulo.nombre ?? t.modulo(modulo.posicion)}</strong>
                {t.estados[modulo.estado]}
                {modulo.actividades > 1 && ` · ${t.avance(modulo.completadas, modulo.actividades)}`}
              </span>
            </div>
          ))}
          <Link className="mision" href="/ranking">
            <span className="insignia-ranking" aria-hidden="true">
              #
            </span>
            <span>
              <strong>{textos.ranking.titulo}</strong>
              {propio && t.tuPuesto(propio.puesto, ranking.length)}
            </span>
            <span className="flecha" aria-hidden="true">
              →
            </span>
          </Link>
          {textoProximas && (
            <div className="proximas">
              <strong>{t.proximas}</strong>
              <p>{textoProximas}</p>
            </div>
          )}
          <div className="colectivo">
            <strong id="a-bordo">{t.aBordo}</strong>
            <strong>{aBordo} %</strong>
            <progress value={aBordo} max={100} aria-labelledby="a-bordo" />
            <p>{t.aBordoDetalle(ranking.length, inscritos)}</p>
          </div>
          <form action={accionSalir}>
            <button className="enlace">{textos.perfil.salir}</button>
          </form>
        </section>
      </main>
    </>
  );
}
