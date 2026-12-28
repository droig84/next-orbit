import { describe, expect, it } from "vitest";
import { dibujarEstacion } from "@/lib/mapa/estacion";

describe("mapa de la estación", () => {
  it.each([1, 2, 6, 8, 14, 15, 36])("dibuja %i módulos, cada uno con al menos una pieza", (cantidad) => {
    const mapa = dibujarEstacion(cantidad);
    const dibujados = new Set(mapa.piezas.flatMap((p) => p.modulo ?? []));
    expect([...dibujados].sort((a, b) => a - b)).toEqual(Array.from({ length: cantidad }, (_, i) => i + 1));
    expect(mapa.piezas.every((p) => p.svg !== "" && !/NaN|Infinity|undefined/.test(p.svg))).toBe(true);
    expect(mapa.piezas.filter((p) => p.tipo === "panel")).toHaveLength(4);
    expect(`${mapa.completo} ${mapa.compacto}`).toMatch(/^(-?\d+ ?){8}$/);
  });

  it("conserva el encuadre del diseño con 14 módulos", () => {
    expect(dibujarEstacion(14).completo).toBe("-38 73 1066 483");
  });

  it("rechaza cantidades sin sentido", () => {
    for (const cantidad of [0, -1, 2.5, NaN]) expect(() => dibujarEstacion(cantidad)).toThrow();
  });
});
