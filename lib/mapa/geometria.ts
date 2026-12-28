/**
 * Primitivas para dibujar la estación en SVG. El plano es (x, w) y la altura z; la cámara mira
 * inclinada desde el sur, por lo que w crece hacia quien mira.
 */
export type Punto = [number, number];

const INCLINACION = 0.55;
const ALTURA = 0.835;
const CENTRO: Punto = [500, 330];
const LADOS = 28;

export type Clase = "cuerpo" | "saliente" | "fijo";

export function proyectar(x: number, w: number, z = 0): Punto {
  return [CENTRO[0] + x, CENTRO[1] + w * INCLINACION - z * ALTURA];
}

export function entre(a: Punto, b: Punto, u: number): Punto {
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

export function direccion(a: Punto, b: Punto): { largo: number; t: Punto } {
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { largo, t: [(b[0] - a[0]) / largo, (b[1] - a[1]) / largo] };
}

/** Avanza desde un punto a lo largo de una dirección. */
export function mover(p: Punto, t: Punto, distancia: number): Punto {
  return [p[0] + t[0] * distancia, p[1] + t[1] * distancia];
}

function envolvente(puntos: Punto[]): Punto[] {
  const orden = [...puntos].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const giro = (o: Punto, a: Punto, b: Punto) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const mitad = (lista: Punto[]) => {
    const pila: Punto[] = [];
    for (const p of lista) {
      while (pila.length > 1 && giro(pila.at(-2)!, pila.at(-1)!, p) <= 0) pila.pop();
      pila.push(p);
    }
    return pila.slice(0, -1);
  };
  return [...mitad(orden), ...mitad(orden.reverse())];
}

const LUZ = (() => {
  const v = [-0.45, -0.2, 0.87] as const;
  const largo = Math.hypot(...v);
  return v.map((c) => c / largo) as [number, number, number];
})();

/** Acumula elementos SVG como texto y registra el espacio que ocupan. */
export class Trazo {
  private partes: string[] = [];
  readonly limites = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };

  get svg(): string {
    return this.partes.join("");
  }

  private abarcar([x, y]: Punto): void {
    const l = this.limites;
    l.x0 = Math.min(l.x0, x);
    l.y0 = Math.min(l.y0, y);
    l.x1 = Math.max(l.x1, x);
    l.y1 = Math.max(l.y1, y);
  }

  private lista(puntos: Punto[]): string {
    return puntos.map((p) => (this.abarcar(p), `${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join(" ");
  }

  poligono(puntos: Punto[], clase: string, extra = ""): void {
    this.partes.push(`<polygon points="${this.lista(puntos)}" class="${clase}"${extra}/>`);
  }

  linea(puntos: Punto[], clase = "detalle", extra = ""): void {
    this.partes.push(`<polyline points="${this.lista(puntos)}" class="${clase}"${extra}/>`);
  }

  elipse(c: Punto, rx: number, ry: number, clase: string, giro = 0): void {
    const radio = Math.max(rx, ry);
    this.abarcar([c[0] - radio, c[1] - radio]);
    this.abarcar([c[0] + radio, c[1] + radio]);
    const [x, y] = [c[0].toFixed(1), c[1].toFixed(1)];
    const transform = giro ? ` transform="rotate(${giro} ${x} ${y})"` : "";
    this.partes.push(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${clase}"${transform}/>`);
  }

  private sombrear(puntos: Punto[], normal: [number, number, number], fuerza = 1): void {
    const d = normal[0] * LUZ[0] + normal[1] * LUZ[1] + normal[2] * LUZ[2];
    const [clase, opacidad] = d > 0.35 ? ["luz", (d - 0.35) * 0.42] : ["sombra", (0.35 - d) * 0.55];
    this.poligono(puntos, clase, ` fill-opacity="${(opacidad * fuerza).toFixed(3)}"`);
  }

  private escotilla(esquinas: Punto[]): void {
    const [a, b, c, d] = esquinas as [Punto, Punto, Punto, Punto];
    this.poligono([a, b, c, d], "detalle marcado");
    this.linea([a, c]);
    this.linea([b, d]);
  }

  cilindro(
    a: Punto,
    b: Punto,
    radio: number,
    z: number,
    clase: Clase,
    o: { anillos?: number[]; bandas?: number[]; costillas?: number; tapa?: boolean; escotilla?: number } = {},
  ): void {
    const { t } = direccion(a, b);
    const n: Punto = [-t[1], t[0]];
    const borde = (c: Punto, th: number, r = radio) =>
      proyectar(c[0] + Math.cos(th) * r * n[0], c[1] + Math.cos(th) * r * n[1], z + Math.sin(th) * r);
    const visible = (th: number) => Math.cos(th) * t[0] * ALTURA + Math.sin(th) * INCLINACION > 0;
    const angulos = Array.from({ length: LADOS }, (_, i) => (i / LADOS) * 2 * Math.PI);
    const paso = (2 * Math.PI) / LADOS;

    this.poligono(envolvente(angulos.flatMap((th) => [borde(a, th), borde(b, th)])), clase);
    for (const th of angulos) {
      const medio = th + paso / 2;
      if (!visible(medio)) continue;
      this.sombrear(
        [borde(a, th), borde(a, th + paso), borde(b, th + paso), borde(b, th)],
        [Math.cos(medio) * n[0], Math.cos(medio) * n[1], Math.sin(medio)],
      );
    }

    const haciaVista = t[1] > 0;
    const extremo = haciaVista ? b : a;
    const cara = angulos.map((th) => borde(extremo, th));
    this.poligono(cara, clase);
    this.sombrear(cara, haciaVista ? [t[0], t[1], 0.6] : [-t[0], -t[1], 0.6], 0.35);

    const anillo = (c: Punto) => {
      let tramo: Punto[] = [];
      const cerrar = () => {
        if (tramo.length > 0) this.linea(tramo);
        tramo = [];
      };
      for (let i = 0; i <= 40; i++) {
        const th = (i / 40) * 2 * Math.PI;
        if (visible(th)) tramo.push(borde(c, th));
        else cerrar();
      }
      cerrar();
    };
    for (const u of o.anillos ?? []) anillo(entre(a, b, u));
    for (const u of o.bandas ?? []) {
      anillo(entre(a, b, u - 0.015));
      anillo(entre(a, b, u + 0.015));
    }
    const costillas = o.costillas ?? 0;
    for (let i = 0; i < costillas; i++) {
      const th = (i / costillas) * 2 * Math.PI + 0.2;
      if (visible(th)) this.linea([borde(a, th), borde(b, th)]);
    }
    if (o.tapa) {
      const centro = proyectar(extremo[0], extremo[1], z);
      for (const k of [0.45, 0.75]) this.poligono(cara.map((p) => entre(p, centro, k)), "detalle");
    }
    if (o.escotilla !== undefined) {
      const frente = Math.atan2(INCLINACION, t[0] * ALTURA);
      const [desde, hasta] = [entre(a, b, o.escotilla - 0.07), entre(a, b, o.escotilla + 0.07)];
      const r = radio * 1.01;
      this.escotilla([
        borde(desde, frente - 0.32, r),
        borde(hasta, frente - 0.32, r),
        borde(hasta, frente + 0.32, r),
        borde(desde, frente + 0.32, r),
      ]);
    }
  }

  caja(
    c: Punto,
    t: Punto,
    [largo, ancho, alto]: [number, number, number],
    z: number,
    clase: Clase,
    o: { cruces?: number; rejilla?: number; escotilla?: boolean } = {},
  ): void {
    const n: Punto = [-t[1], t[0]];
    const vertice = ([i, j, k]: [number, number, number]) => {
      const p = mover(mover(c, t, (largo / 2) * i), n, (ancho / 2) * j);
      return proyectar(p[0], p[1], z + alto * k);
    };
    type Vertice = [number, number, number];
    const caras: { vertices: [Vertice, Vertice, Vertice, Vertice]; normal: Vertice; tipo: string }[] = [
      { vertices: [[1, 1, 1], [1, -1, 1], [-1, -1, 1], [-1, 1, 1]], normal: [0, 0, 1], tipo: "techo" },
      { vertices: [[1, 1, 0], [1, 1, 1], [-1, 1, 1], [-1, 1, 0]], normal: [n[0], n[1], 0], tipo: "lado" },
      { vertices: [[1, -1, 0], [1, -1, 1], [-1, -1, 1], [-1, -1, 0]], normal: [-n[0], -n[1], 0], tipo: "lado" },
      { vertices: [[1, 1, 0], [1, 1, 1], [1, -1, 1], [1, -1, 0]], normal: [t[0], t[1], 0], tipo: "extremo" },
      { vertices: [[-1, 1, 0], [-1, 1, 1], [-1, -1, 1], [-1, -1, 0]], normal: [-t[0], -t[1], 0], tipo: "extremo" },
    ];
    for (const { vertices, normal, tipo } of caras) {
      if (normal[1] * ALTURA + normal[2] * INCLINACION <= 0) continue;
      const q = vertices.map(vertice) as [Punto, Punto, Punto, Punto];
      this.poligono(q, clase);
      this.sombrear(q, normal);
      if (tipo === "extremo") continue;

      const arriba = (u: number) => entre(q[3], q[0], u);
      const abajo = (u: number) => entre(q[2], q[1], u);
      const cruces = o.cruces ?? 0;
      for (let i = 0; i < cruces; i++) {
        this.linea([arriba(i / cruces), abajo((i + 1) / cruces)]);
        this.linea([arriba((i + 1) / cruces), abajo(i / cruces)]);
        if (i > 0) this.linea([arriba(i / cruces), abajo(i / cruces)]);
      }
      if (o.rejilla) {
        for (let i = 1; i < o.rejilla; i++) this.linea([arriba(i / o.rejilla), abajo(i / o.rejilla)]);
        this.linea([entre(q[0], q[1], 0.5), entre(q[3], q[2], 0.5)]);
      }
      if (o.escotilla && tipo === "lado") {
        const m = entre(q[0], q[2], 0.5);
        this.escotilla(q.map((p): Punto => [m[0] + (p[0] - m[0]) * 0.32, m[1] + (p[1] - m[1]) * 0.5]));
      }
    }
  }

  brazo(puntos: Punto[], grosor: number): void {
    this.linea(puntos, "brazo", ` stroke-width="${grosor}"`);
    this.linea(puntos, "filo");
  }
}
