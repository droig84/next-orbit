import { expect, it } from "vitest";
import { idiomaPreferido } from "@/lib/idiomas";

it.each([
  ["pt-BR,pt;q=0.9,en-US;q=0.8", "pt"],
  ["fr-FR,en;q=0.5,pt;q=0.7", "pt"],
  ["en-US,en;q=0.9", "en"],
  ["es-MX", "es"],
  ["de,pt;q=0", "es"],
  ["", "es"],
  [null, "es"],
])("elige el idioma para %s", (encabezado, esperado) => {
  expect(idiomaPreferido(encabezado)).toBe(esperado);
});
