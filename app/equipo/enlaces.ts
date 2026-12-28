export type ParametrosPanel = Partial<
  Record<"q" | "pais" | "estado" | "persona" | "restablecer" | "agregar" | "aviso", string>
>;

export function enlacePanel(parametros: ParametrosPanel, ruta = "/equipo"): string {
  const consulta = new URLSearchParams(Object.entries(parametros).filter(([, valor]) => valor)).toString();
  return consulta ? `${ruta}?${consulta}` : ruta;
}
