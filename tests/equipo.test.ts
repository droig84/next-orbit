import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { restablecerClave } from "@/lib/acceso";
import { crearEdicion } from "@/lib/ediciones";
import { cerrarSesionEquipo, guardarCuentaEquipo, ingresarEquipo, leerSesionEquipo } from "@/lib/equipo";
import { agregarParticipante } from "@/lib/participantes";
import { filtrar, generarCsv, leerTripulacion, resumir } from "@/lib/tripulacion";
import { activar, agregar, CLAVE_INICIAL, CLAVE_PROPIA, conectarPrueba, entrar, reiniciar, vaciar } from "./base";

const sql = conectarPrueba();
const correo = "mar@example.com";

beforeAll(() => reiniciar(sql));
beforeEach(async () => {
  await vaciar(sql);
  await crearEdicion(sql, { nombre: "Prueba", modulos: 2 });
});
afterAll(() => sql.end());

describe("cuentas del equipo", () => {
  it("ingresa con su clave, y la sesión termina al salir, vencer o desactivar la cuenta", async () => {
    const clave = await guardarCuentaEquipo(sql, { correo: " MAR@example.com", nombre: "Mar" });
    const abrir = async () => {
      const ingreso = await ingresarEquipo(sql, { correo, clave });
      if (!ingreso.ok) throw new Error(ingreso.error);
      return ingreso.token;
    };
    const [a, b, c] = [await abrir(), await abrir(), await abrir()];
    expect(await leerSesionEquipo(sql, a)).toMatchObject({ nombre: "Mar" });
    await cerrarSesionEquipo(sql, a);
    expect(await leerSesionEquipo(sql, a)).toBeNull();
    await sql`update administradores set activo = false`;
    expect(await leerSesionEquipo(sql, b)).toBeNull();
    expect((await ingresarEquipo(sql, { correo, clave })).ok).toBe(false);
    await sql`update administradores set activo = true`;
    await sql`update sesiones_equipo set expira_en = now()`;
    expect(await leerSesionEquipo(sql, c)).toBeNull();
  });

  it("no confunde participantes con el equipo", async () => {
    await agregar(sql, correo);
    await activar(sql, correo);
    const error = { ok: false, error: "credenciales" };
    expect(await ingresarEquipo(sql, { correo, clave: CLAVE_PROPIA })).toEqual(error);
    expect(await ingresarEquipo(sql, { correo, clave: CLAVE_INICIAL })).toEqual(error);
  });

  it("limita los intentos sin bloquear la cuenta de participante del mismo correo", async () => {
    await agregar(sql, correo);
    for (let i = 0; i < 10; i++) await ingresarEquipo(sql, { correo, clave: "errada" });
    expect(await ingresarEquipo(sql, { correo, clave: "errada" })).toMatchObject({ error: "demasiados_intentos" });
    await expect(entrar(sql, correo)).resolves.toBeTruthy();
  });

  it("al generar otra clave invalida la anterior y sus sesiones", async () => {
    const primera = await guardarCuentaEquipo(sql, { correo, nombre: "Mar" });
    const ingreso = await ingresarEquipo(sql, { correo, clave: primera });
    const segunda = await guardarCuentaEquipo(sql, { correo, nombre: "Mar" });
    expect(ingreso.ok && (await leerSesionEquipo(sql, ingreso.token))).toBeNull();
    expect((await ingresarEquipo(sql, { correo, clave: primera })).ok).toBe(false);
    expect((await ingresarEquipo(sql, { correo, clave: segunda })).ok).toBe(true);
  });
});

describe("tripulación", () => {
  it("distingue quién ingresó, quién falta y a quién se le restableció la clave", async () => {
    await agregar(sql, "ana@example.com", "bruno@example.com", "carla@example.com");
    await activar(sql, "ana@example.com");
    await activar(sql, "bruno@example.com");
    await restablecerClave(sql, "bruno@example.com");
    const personas = (await leerTripulacion(sql))!;
    expect(personas.map((p) => [p.nombre, p.estado, p.puntos, p.primerIngreso !== null])).toEqual([
      ["ana", "ingreso", 1000, true],
      ["bruno", "restablecida", 1000, true],
      ["carla", "pendiente", 0, false],
    ]);
    expect(resumir(personas)).toEqual({ total: 3, ingresaron: 2, pendientes: 1, restablecidas: 1, porcentaje: 67 });
    expect(resumir([]).porcentaje).toBe(0);
    await sql`update ediciones set activa = false`;
    expect(await leerTripulacion(sql)).toBeNull();
  });

  it("agrega a mano, valida los datos y no toca a quien ya está", async () => {
    const persona = { correo: " Lucía@Example.com ", nombre: " Lucía Peña ", pais: "Chile", telefono: "" };
    expect(await agregarParticipante(sql, persona)).toBeNull();
    expect(await agregarParticipante(sql, { ...persona, nombre: "Otra" })).toBe("ya_esta");
    expect(await agregarParticipante(sql, { ...persona, nombre: " " })).toBe("faltan_datos");
    expect(await agregarParticipante(sql, { ...persona, correo: "lucia" })).toBe("correo_invalido");
    const personas = (await leerTripulacion(sql))!;
    expect(personas).toMatchObject([{ nombre: "Lucía Peña", altaManual: true, estado: "pendiente" }]);
    expect((await entrar(sql, "lucía@example.com")).debeCrearClave).toBe(true);

    const sinFiltro = { q: "", pais: "", estado: "" };
    expect(filtrar(personas, { ...sinFiltro, q: "PENA" })).toHaveLength(1);
    expect(filtrar(personas, { ...sinFiltro, pais: "Perú" })).toHaveLength(0);
    expect(filtrar(personas, { ...sinFiltro, estado: "ingreso" })).toHaveLength(0);
  });

  it("exporta sin que un nombre se ejecute como fórmula", () => {
    expect(generarCsv(["Nombre", "Puntos"], [['=1+1 "x"', 1000]])).toBe(
      '\uFEFF"Nombre";"Puntos"\r\n"\'=1+1 ""x""";"1000"\r\n',
    );
  });
});
