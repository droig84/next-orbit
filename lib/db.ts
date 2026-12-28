import postgres, { type Sql } from "postgres";
import { variable } from "./entorno";

export function conectar(url = variable("DATABASE_URL")): Sql {
  // Sin sentencias preparadas: el pooler de Supabase en modo transacción no las admite.
  return postgres(url, { prepare: false, onnotice: () => {} });
}

// En desarrollo los módulos se recargan; se conserva la conexión para no agotar la base.
const global = globalThis as unknown as { baseDeDatos?: Sql };

export function db(): Sql {
  return (global.baseDeDatos ??= conectar());
}
