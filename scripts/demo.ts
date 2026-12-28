import { crearClave, ingresar, leerSesion } from "../lib/acceso";
import { conectar } from "../lib/db";
import { crearEdicion } from "../lib/ediciones";
import { variable } from "../lib/entorno";
import { guardarParticipantes } from "../lib/participantes";

const MODULOS = 14;
const CLAVE_DEMO = "orbita-demo-1";
const personas = [
  { correo: "ana@example.com", nombre: "Ana Demo", pais: "Chile", telefono: null },
  { correo: "bruno@example.com", nombre: "Bruno Demo", pais: "Brasil", telefono: null },
  { correo: "carla@example.com", nombre: "Carla Demo", pais: "México", telefono: null },
];

const sql = conectar();
const claveInicial = variable("CLAVE_INICIAL");
try {
  const existentes = await sql`select 1 from ediciones limit 1`;
  if (existentes.length > 0) throw new Error("La base ya tiene una edición; la demo solo se carga en una base vacía");

  await crearEdicion(sql, { nombre: "Demo", modulos: MODULOS });
  await guardarParticipantes(sql, personas);
  // Ana queda sin ingresar, para probar el primer acceso.
  for (const { correo } of personas.slice(1)) {
    const ingreso = await ingresar(sql, { correo, clave: claveInicial, claveInicial });
    const sesion = ingreso.ok ? await leerSesion(sql, ingreso.token) : null;
    if (!sesion) throw new Error(`No se pudo preparar la cuenta ${correo}`);
    await crearClave(sql, { sesion, clave: CLAVE_DEMO, claveInicial });
  }
  console.log(`Demo lista. Primer ingreso: ana@example.com con CLAVE_INICIAL. Con clave propia: bruno@example.com / ${CLAVE_DEMO}`);
} finally {
  await sql.end();
}
