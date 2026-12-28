import { readFile } from "node:fs/promises";
import { conectar } from "../lib/db";
import { guardarParticipantes, leerCsv } from "../lib/participantes";

const archivo = process.argv[2];
if (!archivo) {
  console.error("Uso: npm run participantes:importar -- datos/participantes.csv");
  process.exit(1);
}
const personas = leerCsv(await readFile(archivo, "utf8"));
const sql = conectar();
try {
  const { nuevas, actualizadas } = await guardarParticipantes(sql, personas);
  console.log(`${nuevas} personas nuevas, ${actualizadas} actualizadas`);
} finally {
  await sql.end();
}
