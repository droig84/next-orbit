import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Sql } from "postgres";

const carpeta = path.join(process.cwd(), "db/migraciones");

/** Aplica en orden las migraciones pendientes, cada una en su transacción. */
export async function migrar(sql: Sql): Promise<string[]> {
  const archivos = (await readdir(carpeta)).filter((nombre) => nombre.endsWith(".sql")).sort();
  const aplicadas: string[] = [];

  for (const archivo of archivos) {
    const contenido = await readFile(path.join(carpeta, archivo), "utf8");
    await sql.begin(async (tx) => {
      // Dos despliegues simultáneos no deben aplicar la misma migración.
      await tx`select pg_advisory_xact_lock(hashtext('next-orbit-migraciones'))`;
      const [registro] = await tx`select to_regclass('migraciones') is not null as existe`;
      if (!registro?.existe) {
        await tx`create table migraciones (archivo text primary key, aplicada_en timestamptz not null default now())`;
        await tx`alter table migraciones enable row level security`;
      }
      const previas = await tx`select 1 from migraciones where archivo = ${archivo}`;
      if (previas.length > 0) return;
      await tx.unsafe(contenido);
      await tx`insert into migraciones (archivo) values (${archivo})`;
      aplicadas.push(archivo);
    });
  }
  return aplicadas;
}
