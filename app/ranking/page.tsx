import { db } from "@/lib/db";
import { leerEstacion, leerRanking } from "@/lib/estacion";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { Cabecera } from "../cabecera";
import { FilaPuesto } from "./puesto";

export default async function Ranking() {
  const sesion = await exigirSesion();
  const [ranking, modulos] = await Promise.all([
    leerRanking(db(), sesion.edicionId),
    leerEstacion(db(), sesion.inscripcionId),
  ]);
  const { idioma, t: textos } = await interfaz();
  const t = textos.ranking;

  return (
    <>
      <Cabecera actual="ranking" />
      <main className="pagina-ranking">
        <div className="banda">
          <div>
            <h1 className="con-marca">{t.titulo}</h1>
            <p>{t.intro}</p>
          </div>
        </div>
        <div className="contenido">
          <p className="nota">{t.empates}</p>
          <ol className="puestos">
            {ranking.map((fila) => (
              <FilaPuesto
                key={fila.inscripcionId}
                fila={fila}
                propia={fila.inscripcionId === sesion.inscripcionId}
                modulos={modulos.length}
                idioma={idioma}
              />
            ))}
          </ol>
        </div>
      </main>
    </>
  );
}
