import Link from "next/link";
import { Marca } from "@/app/marca";
import { db } from "@/lib/db";
import { exigirEquipo } from "@/lib/sesion";
import { formatearPuntos } from "@/lib/textos";
import { formatearFecha, textosEquipo as t } from "@/lib/textos/equipo";
import { ESTADOS, filtrar, leerTripulacion, resumir } from "@/lib/tripulacion";
import { accionRestablecer, accionSalirEquipo } from "./acciones";
import { FormularioAlta } from "./alta";
import { enlacePanel } from "./enlaces";

export default async function Panel({ searchParams }: PageProps<"/equipo">) {
  const equipo = await exigirEquipo();
  const consulta = await searchParams;
  const parametro = (nombre: string) => {
    const valor = consulta[nombre];
    return typeof valor === "string" ? valor : "";
  };
  const filtros = { q: parametro("q"), pais: parametro("pais"), estado: parametro("estado") };
  const personas = await leerTripulacion(db());

  const todas = personas ?? [];
  const visibles = filtrar(todas, filtros);
  const resumen = resumir(todas);
  const paises = [...new Set(todas.flatMap((p) => p.pais ?? []))].sort((a, b) => a.localeCompare(b, "es"));
  const buscar = (id: string) => todas.find((p) => p.inscripcionId === id);
  const porConfirmar = buscar(parametro("restablecer"));
  const avisada = buscar(parametro("persona"));
  const tipoAviso = parametro("aviso");
  const aviso =
    avisada && (tipoAviso === "agregada" || tipoAviso === "restablecida") && t.avisos[tipoAviso](avisada.nombre);

  return (
    <>
      <header className="cabecera">
        <div>
          <Marca nombre={t.marca} />
          <span className="seccion">{t.panel}</span>
          <span>{equipo.nombre}</span>
          <form action={accionSalirEquipo}>
            <button className="enlace">{t.salir}</button>
          </form>
        </div>
      </header>
      <main className="contenido panel">
        <div className="fila">
          <div>
            <h1>{t.titulo}</h1>
            <p className="detalle">{personas ? t.intro : t.sinEdicion}</p>
          </div>
          {personas && (
            <>
              <Link className="boton" href={enlacePanel({ agregar: "1" })}>
                {t.agregar}
              </Link>
              <a className="boton fuerte" href={enlacePanel(filtros, "/equipo/participantes.csv")}>
                {t.exportar}
              </a>
            </>
          )}
        </div>

        {personas && (
          <>
            <dl className="cifras">
              <div className="destacada">
                <dt>{t.resumen.ingresaron}</dt>
                <dd>
                  {resumen.ingresaron} / {resumen.total}
                </dd>
              </div>
              <div>
                <dt>{t.resumen.pendientes}</dt>
                <dd>{resumen.pendientes}</dd>
              </div>
              <div>
                <dt>{t.resumen.restablecidas}</dt>
                <dd>{resumen.restablecidas}</dd>
              </div>
              <div>
                <dt>{t.resumen.aBordo}</dt>
                <dd>{resumen.porcentaje} %</dd>
              </div>
            </dl>

            {parametro("agregar") && <FormularioAlta />}
            {aviso && (
              <p className="aviso" role="status">
                {aviso}
              </p>
            )}
            {porConfirmar?.estado === "ingreso" && (
              <form action={accionRestablecer} className="confirmar fila">
                <div>
                  <strong>{t.restablecer.pregunta(porConfirmar.nombre)}</strong>
                  <p className="detalle">{t.restablecer.detalle}</p>
                </div>
                <input type="hidden" name="persona" value={porConfirmar.inscripcionId} />
                <input type="hidden" name="q" value={filtros.q} />
                <input type="hidden" name="pais" value={filtros.pais} />
                <input type="hidden" name="estado" value={filtros.estado} />
                <button className="boton fuerte">{t.restablecer.confirmar}</button>
                <Link className="boton" href={enlacePanel(filtros)}>
                  {t.cancelar}
                </Link>
              </form>
            )}

            <section className="bloque" aria-labelledby="lista-titulo">
              <h2 id="lista-titulo">{t.lista.titulo}</h2>
              <form
                action="/equipo"
                className="campos"
                role="search"
                key={`${filtros.q}|${filtros.pais}|${filtros.estado}`}
              >
                <label>
                  {t.lista.buscar}
                  <input name="q" type="search" defaultValue={filtros.q} />
                </label>
                <label>
                  {t.lista.pais}
                  <select name="pais" defaultValue={filtros.pais}>
                    <option value="">{t.lista.todos}</option>
                    {paises.map((pais) => (
                      <option key={pais}>{pais}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {t.lista.estado}
                  <select name="estado" defaultValue={filtros.estado}>
                    <option value="">{t.lista.todos}</option>
                    {ESTADOS.map((estado) => (
                      <option key={estado} value={estado}>
                        {t.lista.estados[estado]}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="boton">{t.lista.filtrar}</button>
              </form>

              {visibles.length === 0 ? (
                <p>{t.lista.vacia}</p>
              ) : (
                <div className="desplazable">
                  <table className="tabla">
                    <thead>
                      <tr>
                        <th scope="col">{t.lista.persona}</th>
                        <th scope="col">{t.lista.pais}</th>
                        <th scope="col">{t.lista.estado}</th>
                        <th scope="col">{t.lista.primerIngreso}</th>
                        <th scope="col">{t.lista.puntos}</th>
                        <th scope="col">{t.lista.accion}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibles.map((p) => (
                        <tr key={p.inscripcionId}>
                          <th scope="row">
                            <strong>{p.nombre}</strong>
                            {p.altaManual && <span className="etiqueta">{t.lista.altaManual}</span>}
                            <span className="correo">{p.correo}</span>
                          </th>
                          <td>{p.pais ?? "—"}</td>
                          <td>
                            <span className={`etiqueta ${p.estado}`}>{t.lista.estados[p.estado]}</span>
                          </td>
                          <td>{p.primerIngreso ? formatearFecha(p.primerIngreso) : "—"}</td>
                          <td>{formatearPuntos(p.puntos, "es")}</td>
                          <td>
                            {p.estado === "ingreso" ? (
                              <Link
                                className="boton"
                                href={enlacePanel({ ...filtros, restablecer: p.inscripcionId })}
                                aria-label={t.restablecer.etiqueta(p.nombre)}
                                prefetch={false}
                              >
                                {t.restablecer.boton}
                              </Link>
                            ) : (
                              t.lista.sinAccion[p.estado]
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="detalle">{t.lista.mostrando(visibles.length, todas.length)}</p>
            </section>
          </>
        )}
      </main>
    </>
  );
}
