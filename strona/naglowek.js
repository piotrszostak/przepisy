import { zbudujPrzyciskBlokady } from "./blokada-ekranu.js";
import { element } from "./element.js";

// ⏲️ ☕ 🛒 po prawej stronie górnego paska przepisu i gotowania.
export function zbudujPrzyciskiNaglowka({ minutnik, blokadaEkranu }, koszyk) {
  const przyciski = element("div", "naglowek__przyciski");
  przyciski.append(minutnik.miejsceWPasku({ zegar: true }));
  const nieWygaszaj = zbudujPrzyciskBlokady(blokadaEkranu);
  if (nieWygaszaj) przyciski.append(nieWygaszaj);
  przyciski.append(koszyk);
  return przyciski;
}
