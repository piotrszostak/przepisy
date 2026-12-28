// Składniki do odhaczania: w przepisie i na ekranie „Przygotuj składniki” (te same odhaczenia).

import { marked } from "./lib/marked.esm.js";
import { element } from "./element.js";
import { zMarkdownu } from "./markdown.js";
import { wczytajOdhaczone, zapiszOdhaczone, wyczyscOdhaczone } from "./odhaczenia.js";
import { przeliczSkladnik } from "./przepisy.js";

function zGrupami(przepis, zbudujPozycje) {
  const lista = element("ul", "skladniki__lista");
  let ostatniaGrupa = null;
  for (const skladnik of przepis.skladniki) {
    if (skladnik.grupa && skladnik.grupa !== ostatniaGrupa) {
      lista.append(element("li", "skladniki__grupa", skladnik.grupa));
      ostatniaGrupa = skladnik.grupa;
    }
    const pozycja = element("li", "skladnik");
    pozycja.append(zbudujPozycje(skladnik));
    lista.append(pozycja);
  }
  return lista;
}

// Sam odczyt, pod krokiem gotowania.
export function zbudujSpisSkladnikow(przepis, mnoznik) {
  return zGrupami(przepis, ({ tekst }) => {
    const wiersz = element("span", "skladnik__etykieta skladnik__etykieta--odczyt");
    wiersz.append(zMarkdownu("span", "skladnik__tekst", przeliczSkladnik(tekst, mnoznik), true));
    return wiersz;
  });
}

export function zbudujListeSkladnikow(przepis, plik) {
  const wyczysc = element("button", "skladniki__wyczysc", "Wyczyść");
  wyczysc.type = "button";
  wyczysc.setAttribute("aria-label", "Wyczyść zaznaczone składniki");
  // Pod listą, żeby było widać, że czyści zaznaczenia składników.
  const podLista = element("div", "skladniki__pod-lista");
  podLista.append(wyczysc);

  let odhaczone = wczytajOdhaczone(localStorage, plik, Date.now());
  const teksty = [];

  function odswiezPrzycisk() {
    wyczysc.disabled = odhaczone.size === 0;
  }

  const lista = zGrupami(przepis, (skladnik) => {
    const etykieta = element("label", "skladnik__etykieta");
    const tekst = element("span", "skladnik__tekst");
    const pole = element("input", "skladnik__pole");
    pole.type = "checkbox";
    teksty.push({ wezel: tekst, linia: skladnik.tekst, pole });
    pole.checked = odhaczone.has(skladnik.tekst);
    pole.addEventListener("change", () => {
      odhaczone = new Set(odhaczone);
      if (pole.checked) odhaczone.add(skladnik.tekst);
      else odhaczone.delete(skladnik.tekst);
      zapiszOdhaczone(localStorage, plik, odhaczone, Date.now());
      odswiezPrzycisk();
    });
    etykieta.append(tekst, pole);
    return etykieta;
  });

  wyczysc.addEventListener("click", () => {
    odhaczone = new Set();
    wyczyscOdhaczone(localStorage, plik);
    for (const { pole } of teksty) pole.checked = false;
    odswiezPrzycisk();
  });
  odswiezPrzycisk();

  return {
    lista,
    podLista,
    przelicz(mnoznik) {
      for (const { wezel, linia, pole } of teksty) {
        wezel.innerHTML = marked.parseInline(przeliczSkladnik(linia, mnoznik));
        pole.setAttribute("aria-label", wezel.textContent.trim());
      }
    },
  };
}
