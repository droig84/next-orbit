import type { Sql } from "postgres";
import { parse } from "csv-parse/sync";
import { normalizarCorreo } from "./acceso";

export type DatosParticipante = {
  correo: string;
  nombre: string;
  pais: string | null;
  telefono: string | null;
};

/** Lee un CSV con columnas correo, nombre, pais y telefono. Rechaza el archivo completo si hay errores. */
export function leerCsv(contenido: string): DatosParticipante[] {
  const filas = parse(contenido, {
    bom: true,
    columns: (encabezados: string[]) =>
      encabezados.map((e) => e.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")),
    delimiter: [",", ";"],
    skip_empty_lines: true,
    skip_records_with_empty_values: true,
    trim: true,
  }) as Record<string, string | undefined>[];

  const errores: string[] = [];
  const vistos = new Set<string>();
  const personas = filas.map((fila, indice) => {
    const correo = normalizarCorreo(fila.correo ?? "");
    const lugar = `Registro ${indice + 1}`;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errores.push(`${lugar}: correo ausente o inválido`);
    else if (vistos.has(correo)) errores.push(`${lugar}: correo repetido`);
    if (!fila.nombre) errores.push(`${lugar}: falta el nombre`);
    vistos.add(correo);
    return { correo, nombre: fila.nombre ?? "", pais: fila.pais || null, telefono: fila.telefono || null };
  });
  if (personas.length === 0) errores.push("El archivo no tiene participantes");
  if (errores.length > 0) throw new Error(errores.join("\n"));
  return personas;
}

/**
 * Agrega o actualiza personas y las inscribe en la edición activa. Sirve para la base completa y para
 * un alta manual. No toca claves ni avance, y una celda vacía no borra un dato ya guardado.
 */
export async function guardarParticipantes(
  sql: Sql,
  personas: DatosParticipante[],
): Promise<{ nuevas: number; actualizadas: number }> {
  return sql.begin(async (tx) => {
    const [edicion] = await tx<{ id: string }[]>`select id from ediciones where activa`;
    if (!edicion) throw new Error("No hay una edición activa");

    let nuevas = 0;
    for (const { correo, nombre, pais, telefono } of personas) {
      const [existente] = await tx`select 1 from participantes where correo = ${normalizarCorreo(correo)}`;
      if (!existente) nuevas += 1;
      await tx`
        with persona as (
          insert into participantes as p (correo, nombre, pais, telefono)
          values (${normalizarCorreo(correo)}, ${nombre}, ${pais}, ${telefono})
          on conflict (correo) do update set nombre = excluded.nombre,
            pais = coalesce(excluded.pais, p.pais), telefono = coalesce(excluded.telefono, p.telefono)
          returning id
        )
        insert into inscripciones (edicion_id, participante_id)
        select ${edicion.id}, id from persona
        on conflict do nothing`;
    }
    return { nuevas, actualizadas: personas.length - nuevas };
  });
}
