import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cambiarClave, cerrarSesion, crearClave, ingresar, leerSesion, restablecerClave } from "@/lib/acceso";
import { crearEdicion } from "@/lib/ediciones";
import { leerEstacion, leerRanking } from "@/lib/estacion";
import { activar, agregar, CLAVE_INICIAL, CLAVE_PROPIA, conectarPrueba, entrar, reiniciar, vaciar } from "./base";

const sql = conectarPrueba();
const ana = "ana@example.com";
const claveInicial = CLAVE_INICIAL;
const intentar = (correo: string, clave: string) => ingresar(sql, { correo, clave, claveInicial });

beforeAll(() => reiniciar(sql));
beforeEach(async () => {
  await vaciar(sql);
  await crearEdicion(sql, { nombre: "Prueba", modulos: 3 });
  await agregar(sql, ana);
});
afterAll(() => sql.end());

describe("ingreso", () => {
  it("acepta la clave inicial y obliga a crear una propia", async () => {
    expect(await intentar(" ANA@Example.com ", CLAVE_INICIAL)).toMatchObject({ ok: true, debeCrearClave: true });
    expect((await entrar(sql, ana)).debeCrearClave).toBe(true);
  });

  it("responde igual a una clave errada y a un correo fuera de la base", async () => {
    const error = { ok: false, error: "credenciales" };
    expect(await intentar(ana, "otra")).toEqual(error);
    expect(await intentar("nadie@example.com", CLAVE_INICIAL)).toEqual(error);
  });

  it("deja de aceptar la clave inicial cuando existe una propia", async () => {
    await activar(sql, ana);
    expect((await intentar(ana, CLAVE_INICIAL)).ok).toBe(false);
    expect(await intentar(ana, CLAVE_PROPIA)).toMatchObject({ ok: true, debeCrearClave: false });
  });

  it("rechaza a una persona desactivada y corta su sesión", async () => {
    const ingreso = await intentar(ana, CLAVE_INICIAL);
    await sql`update participantes set activo = false`;
    expect((await intentar(ana, CLAVE_INICIAL)).ok).toBe(false);
    expect(ingreso.ok && (await leerSesion(sql, ingreso.token))).toBeNull();
  });

  it("limita los intentos simultáneos por correo y libera al pasar la ventana", async () => {
    await agregar(sql, "bruno@example.com");
    const intentos = await Promise.all(Array.from({ length: 12 }, () => intentar(ana, "errada")));
    expect(intentos.filter((i) => !i.ok && i.error === "demasiados_intentos")).toHaveLength(2);
    expect(await intentar(ana, CLAVE_INICIAL)).toEqual({ ok: false, error: "demasiados_intentos" });
    expect((await intentar("bruno@example.com", CLAVE_INICIAL)).ok).toBe(true);

    await sql`update intentos_acceso set ventana_desde = now() - interval '16 minutes'`;
    expect((await intentar(ana, CLAVE_INICIAL)).ok).toBe(true);
  });

  it("no reconoce sesiones cerradas ni vencidas", async () => {
    const [una, otra] = [await intentar(ana, CLAVE_INICIAL), await intentar(ana, CLAVE_INICIAL)];
    if (!una.ok || !otra.ok) throw new Error("no ingresó");
    await cerrarSesion(sql, una.token);
    expect(await leerSesion(sql, una.token)).toBeNull();
    expect(await leerSesion(sql, otra.token)).not.toBeNull();
    await sql`update sesiones set expira_en = now()`;
    expect(await leerSesion(sql, otra.token)).toBeNull();
  });
});

describe("clave propia", () => {
  it("enciende el módulo 1 y suma sus puntos", async () => {
    const sesion = await activar(sql, ana);
    const estados = (await leerEstacion(sql, sesion.inscripcionId)).map((m) => m.estado);
    expect(estados).toEqual(["encendido", "proximamente", "proximamente"]);
    expect(await leerRanking(sql, sesion.edicionId)).toMatchObject([{ puesto: 1, nombre: "ana", puntos: 1000 }]);
  });

  it.each([
    ["corta", "corta"],
    [CLAVE_INICIAL, "es_inicial"],
    ["ANA@example.com", "es_correo"],
    ["x".repeat(201), "larga"],
    ["solo-letras", "simple"],
    ["9876543210", "simple"],
  ])("rechaza %s", async (clave, error) => {
    const sesion = await entrar(sql, ana);
    expect(await crearClave(sql, { sesion, clave, claveInicial })).toEqual({ ok: false, error });
    expect((await entrar(sql, ana)).debeCrearClave).toBe(true);
  });

  it("si dos sesiones compiten, solo una define la clave y las demás se cierran", async () => {
    const ingresos = [await intentar(ana, CLAVE_INICIAL), await intentar(ana, CLAVE_INICIAL)];
    const tokens = ingresos.map((i) => (i.ok ? i.token : ""));
    const sesiones = await Promise.all(tokens.map((t) => leerSesion(sql, t)));
    const resultados = await Promise.all(
      sesiones.map((s, i) => crearClave(sql, { sesion: s!, clave: `clave-propia-${i}`, claveInicial })),
    );
    expect(resultados.filter((r) => r.ok)).toHaveLength(1);
    expect(resultados.find((r) => !r.ok)).toEqual({ ok: false, error: "ya_creada" });
    expect(await Promise.all(tokens.map((t) => leerSesion(sql, t)))).toEqual([null, null]);
    expect(await sql`select 1 from completaciones`).toHaveLength(1);
  });

  describe("al cambiarla", () => {
    const cambiar = (participanteId: string, actual: string, nueva: string) =>
      cambiarClave(sql, { participanteId, actual, nueva, claveInicial });

    it("exige la actual, cierra las otras sesiones y deja de aceptar la anterior", async () => {
      const { participanteId } = await activar(sql, ana);
      const otra = await intentar(ana, CLAVE_PROPIA);
      expect(await cambiar(participanteId, "errada-123", "nueva-clave-2")).toMatchObject({ error: "actual_incorrecta" });
      expect(await cambiar(participanteId, CLAVE_PROPIA, CLAVE_PROPIA)).toMatchObject({ error: "es_la_misma" });
      expect(await cambiar(participanteId, CLAVE_PROPIA, CLAVE_INICIAL)).toMatchObject({ error: "es_inicial" });
      expect(otra.ok && (await leerSesion(sql, otra.token))).toBeTruthy();

      const cambio = await cambiar(participanteId, CLAVE_PROPIA, "nueva-clave-2");
      expect(cambio.ok && (await leerSesion(sql, cambio.token))).toMatchObject({ debeCrearClave: false });
      expect(otra.ok && (await leerSesion(sql, otra.token))).toBeNull();
      expect((await intentar(ana, CLAVE_PROPIA)).ok).toBe(false);
      expect((await intentar(ana, "nueva-clave-2")).ok).toBe(true);
    });

    it("limita los intentos sin bloquear el ingreso", async () => {
      const { participanteId } = await activar(sql, ana);
      const errados = Array.from({ length: 10 }, () => cambiar(participanteId, "errada-123", "nueva-clave-2"));
      await Promise.all(errados);
      expect(await cambiar(participanteId, CLAVE_PROPIA, "nueva-clave-2")).toMatchObject({ error: "demasiados_intentos" });
      expect((await intentar(ana, CLAVE_PROPIA)).ok).toBe(true);
    });

    it("no reemplaza una clave recién restablecida por el equipo", async () => {
      const { participanteId } = await activar(sql, ana);
      await restablecerClave(sql, ana);
      expect((await cambiar(participanteId, CLAVE_PROPIA, "nueva-clave-2")).ok).toBe(false);
      expect((await entrar(sql, ana)).debeCrearClave).toBe(true);
    });
  });

  it("al restablecerla vuelve la clave inicial sin perder ni duplicar puntos", async () => {
    const { edicionId } = await activar(sql, ana);
    const [antes] = await sql`select activada_en from inscripciones`;
    const abierta = await intentar(ana, CLAVE_PROPIA);
    expect(await restablecerClave(sql, ana)).toBe(true);
    expect(abierta.ok && (await leerSesion(sql, abierta.token))).toBeNull();
    expect((await intentar(ana, CLAVE_PROPIA)).ok).toBe(false);
    await activar(sql, ana);
    expect((await leerRanking(sql, edicionId))[0]?.puntos).toBe(1000);
    expect((await sql`select activada_en from inscripciones`)[0]).toEqual(antes);
    expect(await restablecerClave(sql, "nadie@example.com")).toBe(false);
  });
});
