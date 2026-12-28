export function variable(nombre: "DATABASE_URL" | "CLAVE_INICIAL"): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}. Ver .env.example.`);
  return valor;
}
