import { restablecerClave } from "../lib/acceso";
import { conectar } from "../lib/db";

const correo = process.argv[2];
if (!correo) {
  console.error("Uso: npm run participantes:restablecer -- persona@empresa.com");
  process.exit(1);
}
const sql = conectar();
try {
  if (await restablecerClave(sql, correo)) {
    console.log("Clave restablecida. La persona vuelve a ingresar con la clave inicial.");
  } else {
    console.error("No existe una persona con ese correo");
    process.exitCode = 1;
  }
} finally {
  await sql.end();
}
