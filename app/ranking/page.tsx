import { db } from "@/lib/db";
import { leerRanking } from "@/lib/estacion";
import { exigirSesion } from "@/lib/sesion";
import { formatearPuntos, textos } from "@/lib/textos";
import { Cabecera } from "../cabecera";

export default async function Ranking() {
  const sesion = await exigirSesion();
  const ranking = await leerRanking(db(), sesion.edicionId);
  const t = textos.ranking;

  return (
    <>
      <Cabecera actual="ranking" />
      <main className="contenido">
        <h1>{t.titulo}</h1>
        <p className="detalle">{t.intro}</p>
        <table className="ranking">
          <thead>
            <tr>
              <th scope="col">{t.puesto}</th>
              <th scope="col">{t.nombre}</th>
              <th scope="col">{t.pais}</th>
              <th scope="col">{t.puntos}</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((fila) => {
              const propia = fila.inscripcionId === sesion.inscripcionId;
              return (
                <tr key={fila.inscripcionId} className={propia ? "propia" : undefined}>
                  <td>{fila.puesto}</td>
                  <td>
                    {fila.nombre}
                    {propia && <span className="tu">{t.tu}</span>}
                  </td>
                  <td>{fila.pais ?? ""}</td>
                  <td>{formatearPuntos(fila.puntos)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </main>
    </>
  );
}
