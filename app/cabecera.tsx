import Link from "next/link";
import { exigirSesion, interfaz } from "@/lib/sesion";
import { iniciales, primerNombre } from "@/lib/textos";
import { SelectorIdioma } from "./idioma";
import { Marca } from "./marca";

const SECCIONES = {
  estacion: { ruta: "/", icono: "M3 11l9-7 9 7v9h-6v-6H9v6H3z" },
  ranking: {
    ruta: "/ranking",
    icono: "M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3",
  },
  perfil: { ruta: "/perfil", icono: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" },
} as const;
type Seccion = keyof typeof SECCIONES;

/** En celular el menú queda fijo abajo; en computador, el perfil pasa a la derecha con las iniciales. */
export async function Cabecera({ actual }: { actual: Seccion }) {
  const [{ nombre }, { t }] = await Promise.all([exigirSesion(), interfaz()]);
  return (
    <header className="cabecera">
      <div>
        <Marca nombre={t.marca} />
        <nav className="menu" aria-label={t.marca}>
          {(Object.keys(SECCIONES) as Seccion[]).map((seccion) => (
            <Link
              key={seccion}
              href={SECCIONES[seccion].ruta}
              className={seccion === "perfil" ? "solo-celular" : undefined}
              aria-current={actual === seccion ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={SECCIONES[seccion].icono} />
              </svg>
              {t.menu[seccion]}
            </Link>
          ))}
        </nav>
        <SelectorIdioma compacto />
        <Link href="/perfil" className="cuenta" aria-current={actual === "perfil" ? "page" : undefined}>
          <span className="iniciales" aria-hidden="true">
            {iniciales(nombre)}
          </span>
          <span>
            <strong>{t.estacion.saludo(primerNombre(nombre))}</strong>
            {t.menu.perfil}
          </span>
        </Link>
      </div>
    </header>
  );
}
