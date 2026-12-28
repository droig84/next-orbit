import Link from "next/link";
import { interfaz } from "@/lib/sesion";

const RUTAS = { estacion: "/", ranking: "/ranking", perfil: "/perfil" } as const;
type Seccion = keyof typeof RUTAS;

export async function Cabecera({ actual }: { actual: Seccion }) {
  const { t } = await interfaz();
  return (
    <header className="cabecera">
      <span className="marca">{t.marca}</span>
      <nav>
        {(Object.keys(RUTAS) as Seccion[]).map((seccion) => (
          <Link key={seccion} href={RUTAS[seccion]} aria-current={actual === seccion ? "page" : undefined}>
            {t.menu[seccion]}
          </Link>
        ))}
      </nav>
    </header>
  );
}
