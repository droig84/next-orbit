import Link from "next/link";
import { textos } from "@/lib/textos";
import { accionSalir } from "./acciones";

export function Cabecera({ actual }: { actual: "estacion" | "ranking" }) {
  return (
    <header className="cabecera">
      <span className="marca">{textos.marca}</span>
      <nav>
        <Link href="/" aria-current={actual === "estacion" ? "page" : undefined}>
          {textos.menu.estacion}
        </Link>
        <Link href="/ranking" aria-current={actual === "ranking" ? "page" : undefined}>
          {textos.menu.ranking}
        </Link>
        <form action={accionSalir}>
          <button className="enlace">{textos.menu.salir}</button>
        </form>
      </nav>
    </header>
  );
}
