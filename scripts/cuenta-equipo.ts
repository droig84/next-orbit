import { normalizarCorreo } from "../lib/acceso";
import { conectar } from "../lib/db";
import { guardarCuentaEquipo } from "../lib/equipo";
import { esCorreo } from "../lib/participantes";

const [correo, nombre] = process.argv.slice(2);
if (!correo || !nombre || !esCorreo(normalizarCorreo(correo))) {
  console.error('Uso: npm run equipo:cuenta -- persona@empresa.com "Nombre"');
  process.exit(1);
}
const sql = conectar();
try {
  const clave = await guardarCuentaEquipo(sql, { correo, nombre });
  console.log(`Cuenta lista para ${nombre}. Clave, se muestra solo esta vez: ${clave}`);
} finally {
  await sql.end();
}
