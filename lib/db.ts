import postgres, { type Sql } from "postgres";
import { variable } from "./entorno";

const LOCALES = ["localhost", "127.0.0.1", "[::1]"];

export function conectar(url = variable("DATABASE_URL")): Sql {
  return postgres(url, {
    // Sin sentencias preparadas: el pooler de Supabase en modo transacción no las admite.
    prepare: false,
    // Fuera de este equipo la conexión va siempre cifrada.
    ssl: LOCALES.includes(new URL(url).hostname) ? false : "require",
    // En Vercel cada instancia abre su propio grupo; entre todas comparten el límite del pooler.
    max: 3,
    idle_timeout: 10,
    onnotice: () => {},
  });
}

// En desarrollo los módulos se recargan; se conserva la conexión para no agotar la base.
const global = globalThis as unknown as { baseDeDatos?: Sql };

export function db(): Sql {
  return (global.baseDeDatos ??= conectar());
}
