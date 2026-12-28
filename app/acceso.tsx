import type { ReactNode } from "react";
import { Marca } from "./marca";

type Props = {
  marca: string;
  /** Lo que va junto a la marca, como el selector de idioma. */
  extra?: ReactNode;
  foto?: { edicion: string; nota: string };
  /** En celular la foto solo acompaña al ingreso; en los pasos siguientes deja su lugar al formulario. */
  fotoEnCelular?: boolean;
  pie?: string;
  children: ReactNode;
};

/** Pantallas de entrada: la foto a un lado y el formulario sobre verde al otro. */
export function PantallaAcceso({ marca, extra, foto, fotoEnCelular = false, pie, children }: Props) {
  return (
    <main className="acceso">
      <header>
        <Marca nombre={marca} />
        {extra}
      </header>
      <div className={fotoEnCelular ? "foto" : "foto solo-escritorio"}>
        {foto && (
          <div>
            <span className="antetitulo">{foto.edicion}</span>
            <p>{foto.nota}</p>
          </div>
        )}
      </div>
      <section>{children}</section>
      {pie && <footer>{pie}</footer>}
    </main>
  );
}
