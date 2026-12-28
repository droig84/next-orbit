import type { Sql } from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { crearEdicion } from "@/lib/ediciones";
import { contarInscritos, leerEstacion, leerRanking } from "@/lib/estacion";
import { migrar } from "@/lib/migraciones";
import { guardarParticipantes, leerCsv } from "@/lib/participantes";
import { activar, agregar, conectarPrueba, reiniciar, vaciar } from "./base";

const sql = conectarPrueba();
let edicion: string;

beforeAll(() => reiniciar(sql));
beforeEach(async () => {
  await vaciar(sql);
  edicion = await crearEdicion(sql, { nombre: "Prueba", modulos: 2 });
});
afterAll(() => sql.end());

async function publicar(base: Sql, posicion: number, puntos = 1000, publicada: Date | null = new Date(0)) {
  const [fila] = await base<{ id: string }[]>`
    insert into actividades (edicion_id, modulo_id, tipo, titulo, puntos, publicada_en)
    select edicion_id, id, 'contenido', 'Lectura', ${puntos}, ${publicada} from modulos
    where edicion_id = ${edicion} and posicion = ${posicion} returning id`;
  return fila!.id;
}

const completar = (inscripcion: string, actividad: string, bono = 0) =>
  sql`insert into completaciones (inscripcion_id, actividad_id, edicion_id, bono)
      values (${inscripcion}, ${actividad}, ${edicion}, ${bono})`;

describe("migraciones", () => {
  it("no repite las ya aplicadas", async () => {
    expect(await migrar(sql)).toEqual([]);
  });

  it("deja todas las tablas cerradas a la API pública", async () => {
    expect(await sql`select relname from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`).toEqual([]);
  });
});

describe("estación", () => {
  it("enciende un módulo solo con todas sus actividades publicadas completas", async () => {
    await agregar(sql, "ana@example.com");
    const { inscripcionId } = await activar(sql, "ana@example.com");
    const primera = await publicar(sql, 2);
    const segunda = await publicar(sql, 2);
    await publicar(sql, 2, 1000, null);
    await publicar(sql, 2, 1000, new Date(Date.now() + 86_400_000));
    const modulo2 = async () => (await leerEstacion(sql, inscripcionId))[1];

    expect(await modulo2()).toMatchObject({ estado: "pendiente", actividades: 2 });
    await completar(inscripcionId, primera);
    expect(await modulo2()).toMatchObject({ estado: "en_progreso", completadas: 1 });
    await completar(inscripcionId, segunda);
    expect(await modulo2()).toMatchObject({ estado: "encendido", completadas: 2 });
  });

  it("no admite completar dos veces ni actividades de otra edición", async () => {
    await agregar(sql, "ana@example.com");
    const { inscripcionId } = await activar(sql, "ana@example.com");
    const actividad = await publicar(sql, 2);
    await completar(inscripcionId, actividad);
    await expect(completar(inscripcionId, actividad)).rejects.toThrow(/duplicate key/);

    const anterior = edicion;
    edicion = await crearEdicion(sql, { nombre: "Otra", modulos: 1 });
    const ajena = await publicar(sql, 1);
    await expect(completar(inscripcionId, ajena)).rejects.toThrow(/foreign key/);
    edicion = anterior;
    await expect(completar(inscripcionId, ajena)).rejects.toThrow(/foreign key/);
  });
});

describe("ranking", () => {
  it("ordena por puntos con bono, desempata por primer ingreso y omite a quien no ingresó", async () => {
    await agregar(sql, "ana@example.com", "bruno@example.com", "carla@example.com", "dario@example.com", "eva@example.com");
    for (const nombre of ["bruno", "ana", "carla", "eva"]) await activar(sql, `${nombre}@example.com`);
    const [carla] = await sql`select i.id from inscripciones i
      join participantes p on p.id = i.participante_id where p.nombre = 'carla'`;
    await completar(carla!.id, await publicar(sql, 2, 2000), 4.5);
    await sql`update participantes set activo = false where nombre = 'eva'`;

    expect((await leerRanking(sql, edicion)).map((p) => [p.puesto, p.nombre, p.puntos, p.encendidos])).toEqual([
      [1, "carla", 3004.5, 2],
      [2, "bruno", 1000, 1],
      [3, "ana", 1000, 1],
    ]);
    // Al abrirse otra actividad, el módulo 2 de Carla deja de estar completo.
    await publicar(sql, 2, 1000);
    expect((await leerRanking(sql, edicion))[0]?.encendidos).toBe(1);
    expect(await contarInscritos(sql, edicion)).toBe(4);
  });
});

describe("base de participantes", () => {
  it("lee CSV de Excel con punto y coma, BOM, tildes y mayúsculas", () => {
    expect(leerCsv("\uFEFFCorreo;Nombre;País;Teléfono\r\n ANA@Example.com;Ana Pérez;Chile;\r\n;;;\r\n")).toEqual([
      { correo: "ana@example.com", nombre: "Ana Pérez", pais: "Chile", telefono: null },
    ]);
  });

  it("informa todos los errores y no acepta el archivo", () => {
    expect(() => leerCsv("correo,nombre\nana,Ana\nb@example.com,B\nB@example.com,B\nc@example.com,")).toThrow(
      "Registro 1: correo ausente o inválido\nRegistro 3: correo repetido\nRegistro 4: falta el nombre",
    );
    expect(() => leerCsv("correo,nombre\n")).toThrow("no tiene participantes");
  });

  it("al importar de nuevo actualiza datos y conserva clave, avance y celdas vacías", async () => {
    const ana = { correo: "ana@example.com", nombre: "Ana", pais: "Chile", telefono: "123" };
    expect(await guardarParticipantes(sql, [ana])).toEqual({ nuevas: 1, actualizadas: 0 });
    await activar(sql, ana.correo);
    const bruno = { ...ana, correo: "bruno@example.com", nombre: "Bruno" };
    expect(await guardarParticipantes(sql, [{ ...ana, nombre: "Ana P.", pais: null }, bruno])).toEqual({
      nuevas: 1,
      actualizadas: 1,
    });
    const [fila] = await sql`select nombre, pais, clave_hash is not null as con_clave from participantes
      where correo = ${ana.correo}`;
    expect(fila).toEqual({ nombre: "Ana P.", pais: "Chile", con_clave: true });
    expect(await leerRanking(sql, edicion)).toHaveLength(1);
  });
});
