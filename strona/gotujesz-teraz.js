// „Gotujesz teraz” na ekranie głównym: karta dla każdego gotowanego dania, z ✕.

import { element } from "./element.js";
import { podzielPrzygotowanie } from "./przepisy.js";

// Bez przepisu (zdrowsza wersja jeszcze się wczytuje) zostaje sam numer kroku.
function opisKroku(krok, przepis) {
  if (krok === 0) return "przygotuj składniki";
  if (!przepis) return `krok ${krok}`;
  const { kroki } = podzielPrzygotowanie(przepis);
  const numer = Math.min(krok, kroki.length);
  return `krok ${numer} z ${kroki.length} · ${kroki[numer - 1].nazwa}`;
}

function zbudujKarte({ tytul, obraz, krok, przepis, adres, otworz, zrezygnuj }) {
  const karta = element("li", "gotujesz");
  const link = element("a", "gotujesz__link");
  link.href = adres;
  link.addEventListener("click", (zdarzenie) => {
    zdarzenie.preventDefault();
    otworz();
  });
  if (obraz) {
    const zdjecie = element("img", "gotujesz__obraz");
    zdjecie.src = obraz;
    zdjecie.alt = "";
    link.append(zdjecie);
  }
  const opis = element("span", "gotujesz__opis");
  opis.append(
    element("span", "gotujesz__maly", "Gotujesz teraz"),
    element("strong", "", tytul),
    element("span", "gotujesz__maly", opisKroku(krok, przepis)),
  );
  link.append(opis);

  const usun = element("button", "pastylka-przepisu__usun", "✕");
  usun.type = "button";
  usun.setAttribute("aria-label", `Zrezygnuj z gotowania: ${tytul}`);
  usun.addEventListener("click", zrezygnuj);
  karta.append(link, usun);
  return karta;
}

export function zbudujGotujeszTeraz(gotowane) {
  const lista = element("ul", "gotujesz-teraz");
  lista.setAttribute("aria-label", "Gotujesz teraz");
  lista.hidden = gotowane.length === 0;
  lista.append(...gotowane.map(zbudujKarte));
  return lista;
}
