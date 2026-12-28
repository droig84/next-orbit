/** El panel existe solo en español, aunque el portal esté en otro idioma. */
export default function LayoutEquipo({ children }: { children: React.ReactNode }) {
  return <div lang="es">{children}</div>;
}
