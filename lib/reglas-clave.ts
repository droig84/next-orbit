/** Aparte de `acceso` para que los textos no lleven código del servidor al navegador. */
export const LARGO_MINIMO_CLAVE = 8;
export const LARGO_MAXIMO_CLAVE = 200;

export function tieneLetraYNumero(clave: string): boolean {
  return /\p{L}/u.test(clave) && /\d/.test(clave);
}
