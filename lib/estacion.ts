import type { Sql } from "postgres";

export type EstadoModulo = "encendido" | "en_progreso" | "pendiente" | "proximamente";

export type Modulo = {
  posicion: number;
  nombre: string | null;
  actividades: number;
  completadas: number;
  estado: EstadoModulo;
};

export type Puesto = {
  puesto: number;
  inscripcionId: string;
  nombre: string;
  pais: string | null;
  puntos: number;
  ingreso: Date;
  encendidos: number;
};

export function estadoModulo(actividades: number, completadas: number): EstadoModulo {
  if (actividades === 0) return "proximamente";
  if (completadas === actividades) return "encendido";
  return completadas > 0 ? "en_progreso" : "pendiente";
}

/** Un módulo se enciende al completar todas sus actividades publicadas. */
export async function leerEstacion(sql: Sql, inscripcionId: string): Promise<Modulo[]> {
  const filas = await sql<Omit<Modulo, "estado">[]>`
    select m.posicion, m.nombre, count(a.id)::int as actividades, count(c.actividad_id)::int as completadas
    from inscripciones i
    join modulos m on m.edicion_id = i.edicion_id
    left join actividades a on a.modulo_id = m.id and a.publicada_en <= now()
    left join completaciones c on c.actividad_id = a.id and c.inscripcion_id = i.id
    where i.id = ${inscripcionId}
    group by m.id
    order by m.posicion`;
  return filas.map((fila) => ({ ...fila, estado: estadoModulo(fila.actividades, fila.completadas) }));
}

/** Personas activas que ya crearon su clave. Los empates favorecen a quien ingresó primero. */
export async function leerRanking(sql: Sql, edicionId: string): Promise<Puesto[]> {
  return sql<Puesto[]>`
    with totales as (
      select i.id, i.activada_en, p.nombre, p.pais, coalesce(sum(a.puntos + c.bono), 0) as puntos
      from inscripciones i
      join participantes p on p.id = i.participante_id and p.activo
      left join completaciones c on c.inscripcion_id = i.id
      left join actividades a on a.id = c.actividad_id
      where i.edicion_id = ${edicionId} and i.activada_en is not null
      group by i.id, p.id
    ), publicadas as (
      select id, modulo_id, count(*) over (partition by modulo_id) as del_modulo
      from actividades
      where edicion_id = ${edicionId} and publicada_en <= now()
    ), encendidos as (
      select inscripcion_id, count(*) as cantidad
      from (
        select c.inscripcion_id
        from completaciones c
        join publicadas a on a.id = c.actividad_id
        group by c.inscripcion_id, a.modulo_id, a.del_modulo
        having count(*) = a.del_modulo
      ) modulos_completos
      group by inscripcion_id
    )
    select (row_number() over (order by puntos desc, activada_en, id))::int as puesto,
      id as "inscripcionId", nombre, pais, puntos::float8 as puntos,
      activada_en as ingreso, coalesce(encendidos.cantidad, 0)::int as encendidos
    from totales
    left join encendidos on encendidos.inscripcion_id = totales.id
    order by puesto`;
}

/** Personas activas inscritas, hayan ingresado o no. */
export async function contarInscritos(sql: Sql, edicionId: string): Promise<number> {
  const [fila] = await sql<{ total: number }[]>`
    select count(*)::int as total
    from inscripciones i
    join participantes p on p.id = i.participante_id and p.activo
    where i.edicion_id = ${edicionId}`;
  return fila!.total;
}
