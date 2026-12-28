import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 14;
const R = 8;
const P = 5;
const LARGO = 32;

function derivar(clave: string, sal: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(clave.normalize("NFKC"), sal, LARGO, { N: n, r, p }, (error, resultado) =>
      error ? reject(error) : resolve(resultado),
    );
  });
}

export async function cifrarClave(clave: string): Promise<string> {
  const sal = randomBytes(16);
  const derivada = await derivar(clave, sal, N, R, P);
  return ["scrypt", N, R, P, sal.toString("base64"), derivada.toString("base64")].join("$");
}

export async function verificarClave(clave: string, hash: string): Promise<boolean> {
  const [, n, r, p, sal, esperada] = hash.split("$");
  if (!n || !r || !p || !sal || !esperada) throw new Error("Formato de clave desconocido");
  const derivada = await derivar(clave, Buffer.from(sal, "base64"), Number(n), Number(r), Number(p));
  return timingSafeEqual(derivada, Buffer.from(esperada, "base64"));
}

let senuelo: Promise<string> | undefined;

/** Sin hash, compara contra uno falso: un correo desconocido tarda lo mismo que uno registrado. */
export async function verificarClaveOSenuelo(clave: string, hash: string | undefined): Promise<boolean> {
  const valida = await verificarClave(clave, hash ?? (await (senuelo ??= cifrarClave(nuevoToken()))));
  return valida && hash !== undefined;
}

export function sha256(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

export function mismoTexto(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

export function nuevoToken(): string {
  return randomBytes(32).toString("base64url");
}
