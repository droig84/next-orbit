import { direccion, entre, mover, proyectar, type Punto, Trazo } from "./geometria";

export type Pieza = {
  tipo: "modulo" | "panel" | "fijo";
  /** Posición del módulo; ausente en paneles y estructura. */
  modulo?: number;
  svg: string;
};

export type Mapa = {
  /** De atrás hacia adelante: el orden de dibujo da la profundidad. */
  piezas: Pieza[];
  /** Encuadre con los paneles solares completos. */
  completo: string;
  /** Encuadre ceñido a los módulos, para pantallas angostas. */
  compacto: string;
};

const RADIO_CURVA = 150;
const GRADOS = 540;
const RADIO_TUBO = 21;
const SEPARACION = 8;
const BRIDA = 5;
/** Con menos tramos la curva deja de leerse como una S. */
const TRAMOS_MINIMOS = 10;
/** Los detalles se definieron sobre el diseño de 14 tramos y se reparten en proporción. */
const TRAMOS_DISENO = 14;

/** Punto de la S a los `s` grados de recorrido: dos arcos de 270° que se tocan en el centro. */
function enCurva(s: number): Punto {
  const [grados, lado] = s < GRADOS / 2 ? [-s, -1] : [s - 360, 1];
  const fi = (grados * Math.PI) / 180;
  return [RADIO_CURVA * Math.cos(fi), lado * RADIO_CURVA + RADIO_CURVA * Math.sin(fi)];
}

function encuadre(trazos: Trazo[], margen: number): string {
  const x0 = Math.min(...trazos.map((t) => t.limites.x0)) - margen;
  const y0 = Math.min(...trazos.map((t) => t.limites.y0)) - margen;
  const x1 = Math.max(...trazos.map((t) => t.limites.x1)) + margen;
  const y1 = Math.max(...trazos.map((t) => t.limites.y1)) + margen;
  return [x0, y0, x1 - x0, y1 - y0].map(Math.round).join(" ");
}

/** Dibuja la estación con la cantidad de módulos pedida. Mismo resultado para la misma cantidad. */
export function dibujarEstacion(modulos: number): Mapa {
  if (!Number.isInteger(modulos) || modulos < 1) throw new Error("La estación necesita al menos un módulo");

  // Con pocos módulos cada uno ocupa varios tramos; con muchos, el tubo se afina.
  const porModulo = Math.ceil(TRAMOS_MINIMOS / modulos);
  const tramos = modulos * porModulo;
  const paso = GRADOS / tramos;
  const cuerda = 2 * RADIO_CURVA * Math.sin((paso * Math.PI) / 360);
  const escala = Math.min(1, cuerda / 60);
  const r = RADIO_TUBO * escala;
  const separacion = SEPARACION * escala;
  const brida = BRIDA * escala;

  const enTramo = (indice: number) => Math.floor(((indice + 0.5) * tramos) / TRAMOS_DISENO);
  const repartir = (...indices: number[]) => new Set(indices.map(enTramo));
  const bloques = repartir(1, 6, 11);
  const antenas = repartir(0, 3, 7, 9, 12);
  const platos = repartir(2, 8);
  const centroTramo = (k: number) => entre(enCurva(k * paso), enCurva((k + 1) * paso), 0.5);

  const items: { w: number; tipo: Pieza["tipo"]; modulo?: number; trazo: Trazo }[] = [];
  const agregar = (w: number, tipo: Pieza["tipo"], dibujar: (g: Trazo) => void, modulo?: number) => {
    const trazo = new Trazo();
    dibujar(trazo);
    items.push({ w, tipo, modulo, trazo });
  };

  for (let k = 0; k < tramos; k++) {
    const [inicio, fin] = [enCurva(k * paso), enCurva((k + 1) * paso)];
    const { largo, t } = direccion(inicio, fin);
    const a = mover(inicio, t, k === 0 ? 0 : separacion);
    const b = mover(fin, t, k === tramos - 1 ? 0 : -separacion);
    const centro = entre(inicio, fin, 0.5);
    const [ai, bi] = [mover(a, t, brida), mover(b, t, -brida)];
    const modulo = Math.floor(k / porModulo) + 1;

    agregar(
      centro[1],
      "modulo",
      (g) => {
        const bridas = () => {
          g.cilindro(a, ai, r * 1.09, r, "cuerpo", { anillos: [0.5] });
          g.cilindro(bi, b, r * 1.09, r, "cuerpo", { anillos: [0.5] });
        };
        if (bloques.has(k)) {
          g.cilindro(ai, bi, r * 0.82, r, "cuerpo", { anillos: [0.1, 0.9], costillas: 8 });
          g.caja(centro, t, [largo * 0.56, r * 2.35, r * 2.15], r - r * 1.08, "cuerpo", {
            rejilla: 3,
            escotilla: true,
          });
          g.caja(entre(centro, b, 0.25), t, [15 * escala, 11 * escala, 8 * escala], r * 2.07, "saliente");
          bridas();
        } else {
          g.cilindro(ai, bi, r, r, "cuerpo", {
            anillos: [0.25, 0.5, 0.75],
            bandas: [0.08, 0.92],
            costillas: 10,
            escotilla: k % 2 ? 0.3 : 0.62,
          });
          bridas();
          g.caja(entre(a, b, 0.42), t, [17 * escala, 12 * escala, 6 * escala], r * 1.97, "saliente", { rejilla: 2 });
        }
        if (k === 0) g.cilindro(mover(a, t, -16), a, r * 0.58, r, "saliente", { tapa: true, anillos: [0.5] });
        if (k === tramos - 1) {
          g.cilindro(b, mover(b, t, 14), r * 0.58, r, "saliente", { tapa: true, anillos: [0.5] });
        }
        if (antenas.has(k)) {
          const [x, y] = proyectar(...entre(a, b, 0.22), r * 2);
          g.linea([[x, y], [x, y - 28]], "detalle antena");
          g.linea([[x - 4, y - 20], [x + 4, y - 20]], "detalle antena");
          g.elipse([x, y - 29], 2.6, 2.6, "saliente");
        }
        if (platos.has(k)) {
          const [x, y] = proyectar(...entre(a, b, 0.78), r * 2);
          const plato: Punto = [x + 10, y - 27];
          g.linea([[x, y], [x + 7, y - 20]], "detalle antena");
          g.elipse(plato, 12, 7.5, "saliente", -32);
          g.elipse(plato, 7, 4, "detalle", -32);
          g.linea([plato, [plato[0] + 7, plato[1] - 8]]);
        }
      },
      modulo,
    );

    if (k < tramos - 1) {
      agregar(fin[1] + 0.01, "fijo", (g) => {
        const siguiente = direccion(fin, enCurva((k + 2) * paso)).t;
        const { t: d } = direccion([0, 0], [t[0] + siguiente[0], t[1] + siguiente[1]]);
        g.cilindro(mover(fin, d, -separacion - 1), mover(fin, d, separacion + 1), r * 0.78, r, "fijo", {
          anillos: [0.5],
          costillas: 8,
        });
      });
    }
  }

  const radiador = (x: number, w: number, dir: Punto, cantidad: number, largo: number) =>
    agregar(w, "fijo", (g) => {
      const z = r * 0.4;
      for (let i = 0; i < cantidad; i++) {
        g.caja(mover([x, w], dir, i * 9), dir, [6, 13, largo], z - largo, "fijo", { rejilla: 3 });
      }
      g.brazo([proyectar(x, w, z), proyectar(...mover([x, w], dir, (cantidad - 1) * 9), z)], 2);
    });
  const R = RADIO_CURVA;
  radiador(-R + 8, -R * 0.55, [0, 1], 4, 46);
  radiador(-R * 0.5, R * 1.95 + r, [1, 0], 5, 40);
  radiador(R * 0.62, R * 1.85 + r, [1, 0], 5, 40);

  // Estanques bajo el centro y brazo robótico.
  agregar(-R * 0.15 + r + 10, "fijo", (g) => {
    const [x, w] = centroTramo(enTramo(6));
    for (const desde of [-30, 2]) {
      g.cilindro([x + desde, w + r + 6], [x + desde + 26, w + r + 6], 9, 2, "fijo", { anillos: [0.5], tapa: true });
    }
  });
  const base = centroTramo(enTramo(8));
  agregar(base[1] + 0.3, "fijo", (g) => {
    const [x, w] = base;
    const codos = [
      proyectar(x, w, r * 2),
      proyectar(x + 8, w - 6, r * 2 + 46),
      proyectar(x + 40, w - 10, r * 2 + 62),
    ];
    const mano = proyectar(x + 56, w - 6, r * 2 + 38);
    g.brazo([...codos, mano], 6);
    for (const codo of codos) g.elipse(codo, 5, 5, "fijo");
    const [mx, my] = mano;
    g.linea([[mx - 7, my + 9], [mx - 5, my], [mx + 5, my], [mx + 7, my + 9]], "brazo", ' stroke-width="3"');
  });

  const ala = (x0: number, x1: number, w0: number) => {
    const dir = Math.sign(x1 - x0);
    const eje = x1 - dir * 22;
    const este: Punto = [1, 0];
    agregar(w0 - 0.5, "fijo", (g) => {
      const largo = Math.abs(x1 - x0);
      g.caja([(x0 + x1) / 2, w0], este, [largo, 14, 14], r - 7, "fijo", { cruces: Math.round(largo / 22) });
      g.caja([eje, w0], este, [28, 24, 22], r - 11, "fijo", { rejilla: 2, escotilla: true });
      g.caja([x0 + dir * 40, w0], este, [22, 20, 18], r - 9, "fijo", { rejilla: 2 });
      g.cilindro([eje + dir * 14, w0], [eje + dir * 30, w0], 6, r, "fijo", { tapa: true });
    });
    radiador(x0 + dir * 70, w0 + 14, [dir, 0], 6, 44);
    for (const lado of [-1, 1]) {
      agregar(w0 + lado * 80, "panel", (g) => {
        const u: Punto = [dir * Math.sin(0.5) * lado, Math.cos(0.5) * lado];
        const v: Punto = [u[1] * lado, -u[0] * lado];
        const q = (largo: number, ancho: number) =>
          proyectar(...mover(mover([eje, w0], u, largo), v, ancho), r);
        g.brazo([q(0, 0), q(205, 0)], 2);
        for (const centro of [-36, 36]) {
          g.brazo([q(10, 0), q(26, centro)], 2);
          for (const [y0, y1] of [[centro - 28, centro - 1], [centro + 1, centro + 28]] as const) {
            g.poligono([q(28, y0), q(28, y1), q(205, y1), q(205, y0)], "celda");
            for (let i = 1; i < 24; i++) {
              const largo = 28 + (177 * i) / 24;
              g.linea([q(largo, y0), q(largo, y1)], "rejilla");
            }
            for (let i = 1; i < 4; i++) {
              const ancho = y0 + ((y1 - y0) * i) / 4;
              g.linea([q(28, ancho), q(205, ancho)], "rejilla");
            }
          }
          for (const largo of [28, 205]) g.linea([q(largo, centro - 30), q(largo, centro + 30)], "filo grueso");
        }
      });
    }
  };
  ala(-R + 6, -R - 230, R);
  ala(R - 6, R + 220, R);

  items.sort((a, b) => a.w - b.w);
  return {
    piezas: items.map(({ tipo, modulo, trazo }) => ({ tipo, modulo, svg: trazo.svg })),
    completo: encuadre(items.map((i) => i.trazo), 24),
    compacto: encuadre(items.filter((i) => i.tipo === "modulo").map((i) => i.trazo), 20),
  };
}
