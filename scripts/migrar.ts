import { conectar } from "../lib/db";
import { migrar } from "../lib/migraciones";

const sql = conectar();
try {
  const aplicadas = await migrar(sql);
  console.log(aplicadas.length ? `Aplicadas: ${aplicadas.join(", ")}` : "La base ya está al día");
} finally {
  await sql.end();
}
