import type { Sql } from "postgres";

/** Crea y activa una edición con sus módulos y la actividad de acceso en el módulo 1. */
export async function crearEdicion(
  sql: Sql,
  { nombre, modulos }: { nombre: string; modulos: number },
): Promise<string> {
  return sql.begin(async (tx) => {
    await tx`update ediciones set activa = false where activa`;
    const [edicion] = await tx<{ id: string }[]>`
      insert into ediciones (nombre, activa) values (${nombre}, true) returning id`;
    const { id } = edicion!;
    await tx`
      insert into modulos (edicion_id, posicion)
      select ${id}, posicion from generate_series(1, ${modulos}::int) as posicion`;
    await tx`
      insert into actividades (edicion_id, modulo_id, tipo, titulo, publicada_en)
      select edicion_id, id, 'acceso', 'Crear tu clave', now() from modulos
      where edicion_id = ${id} and posicion = 1`;
    return id;
  });
}
