import type { Sql } from "postgres";

export const ESTADOS = ["ingreso", "pendiente", "restablecida"] as const;
export type EstadoAcceso = (typeof ESTADOS)[number];

export type Tripulante = {
  inscripcionId: string;
  correo: string;
  nombre: string;
  pais: string | null;
  altaManual: boolean;
  primerIngreso: Date | null;
  estado: EstadoAcceso;
  puntos: number;
};

export type Filtros = { q: string; pais: string; estado: string };

/** Personas activas inscritas en la edición activa. Devuelve null si no hay edición. */
export async function leerTripulacion(sql: Sql): Promise<Tripulante[] | null> {
  const [edicion] = await sql<{ id: string }[]>`select id from ediciones where activa`;
  if (!edicion) return null;
  return sql<Tripulante[]>`
    select i.id as "inscripcionId", p.correo, p.nombre, p.pais, i.alta_manual as "altaManual", i.activada_en as "primerIngreso",
      case when p.clave_hash is not null then 'ingreso'
        when i.activada_en is null then 'pendiente'
        else 'restablecida' end as estado,
      coalesce(sum(a.puntos + c.bono), 0)::float8 as puntos
    from inscripciones i
    join participantes p on p.id = i.participante_id and p.activo
    left join completaciones c on c.inscripcion_id = i.id
    left join actividades a on a.id = c.actividad_id
    where i.edicion_id = ${edicion.id}
    group by i.id, p.id
    order by p.nombre, p.correo`;
}

function simplificar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filtrar(personas: Tripulante[], { q, pais, estado }: Filtros): Tripulante[] {
  const buscado = simplificar(q);
  return personas.filter(
    (p) =>
      simplificar(`${p.nombre} ${p.correo}`).includes(buscado) &&
      (!pais || p.pais === pais) &&
      (!estado || p.estado === estado),
  );
}

export function resumir(personas: Tripulante[]) {
  const contar = (estado: EstadoAcceso) => personas.filter((p) => p.estado === estado).length;
  // Quien tiene la clave restablecida ya había ingresado y conserva su módulo.
  const ingresaron = personas.length - contar("pendiente");
  return {
    total: personas.length,
    ingresaron,
    pendientes: contar("pendiente"),
    restablecidas: contar("restablecida"),
    porcentaje: personas.length === 0 ? 0 : Math.round((ingresaron / personas.length) * 100),
  };
}

/** Celda para Excel: entre comillas y sin que un texto se interprete como fórmula. */
function celda(valor: string | number): string {
  const texto = typeof valor === "string" && /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : String(valor);
  return `"${texto.replaceAll('"', '""')}"`;
}

/** CSV con BOM y punto y coma, que Excel en español abre directo en columnas. */
export function generarCsv(encabezados: string[], filas: (string | number)[][]): string {
  return "\uFEFF" + [encabezados, ...filas].map((fila) => fila.map(celda).join(";")).join("\r\n") + "\r\n";
}
