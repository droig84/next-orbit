import { conectar } from "../lib/db";
import { crearEdicion } from "../lib/ediciones";

const [nombre, cantidad] = process.argv.slice(2);
const modulos = Number(cantidad);
if (!nombre || !Number.isInteger(modulos) || modulos < 1) {
  console.error('Uso: npm run edicion:crear -- "Nombre de la edición" 14');
  process.exit(1);
}
const sql = conectar();
try {
  await crearEdicion(sql, { nombre, modulos });
  console.log(`Edición "${nombre}" creada y activa, con ${modulos} módulos`);
} finally {
  await sql.end();
}
