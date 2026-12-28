// Gotowanie: jeden krok na ekranie. Krok 0 to „Przygotuj składniki”, potem kroki przygotowania.

import { zbudujKoszyk } from "./koszyk.js";
import { element } from "./element.js";
import { zbudujListeSkladnikow } from "./lista-skladnikow.js";
import { wczytajListe } from "./lista.js";
import { zMarkdownu } from "./markdown.js";
import { zbudujPrzyciskiNaglowka } from "./naglowek.js";
import { zbudujPowrot } from "./pasek.js";
import { opisPorcji, podzielPrzygotowanie, porcjeZMetryczki } from "./przepisy.js";

function przycisk(klasa, tekst, akcja) {
  const nowy = element("button", klasa, tekst);
  nowy.type = "button";
  nowy.addEventListener("click", akcja);
  return nowy;
}

function zbudujPostep(kroki, obecny, pokaz) {
  const postep = element("nav", "gotowanie__postep");
  postep.setAttribute("aria-label", "Kroki przepisu");
  kroki.forEach(({ nazwa }, indeks) => {
    const numer = indeks + 1;
    const odcinek = przycisk("gotowanie__odcinek", null, () => pokaz(numer));
    odcinek.setAttribute("aria-label", `Krok ${numer}: ${nazwa}`);
    odcinek.title = `${numer}. ${nazwa}`;
    if (numer === obecny) odcinek.setAttribute("aria-current", "step");
    else if (numer < obecny) odcinek.dataset.stan = "za-toba";
    postep.append(odcinek);
  });
  return postep;
}

export function pokazGotowanie(kontener, przepis, ekran) {
  const { kroki } = podzielPrzygotowanie(przepis);
  const porcje = porcjeZMetryczki(przepis.metryczka);
  const wybranePorcje = ekran.porcje ?? porcje?.liczba;
  const mnoznik = porcje ? wybranePorcje / porcje.liczba : 1;
  // Przepis mógł się skrócić od zapisu.
  let krok = Math.min(ekran.krok, kroki.length);

  const naglowek = element("header", "naglowek-przepisu");
  const koszyk = zbudujKoszyk(wczytajListe(localStorage).przepisy.length);
  naglowek.append(zbudujPowrot(), zbudujPrzyciskiNaglowka(ekran, koszyk));

  const sekcja = element("section", "gotowanie");
  sekcja.setAttribute("aria-label", `Gotowanie krok po kroku: ${ekran.tytul}`);

  function zbudujTresc() {
    const tresc = element("div", "gotowanie__tresc");
    const nazwa = element(
      "h1",
      "gotowanie__nazwa",
      kroki[krok - 1]?.nazwa ?? "Przygotuj składniki",
    );
    // Fokus po zmianie kroku: klikany przycisk znika razem ze starym krokiem.
    nazwa.tabIndex = -1;
    tresc.append(nazwa);
    if (krok === 0) {
      if (porcje) {
        const ile = opisPorcji(wybranePorcje, porcje.slowa);
        tresc.append(element("p", "przepis__metryczka", `Na ${ile}`));
      }
      const { lista, podLista, przelicz } = zbudujListeSkladnikow(przepis, ekran.plik);
      przelicz(mnoznik);
      tresc.append(lista, podLista);
    } else {
      tresc.append(zMarkdownu("div", "gotowanie__zdania", kroki[krok - 1].md));
    }
    return tresc;
  }

  function zbudujDol() {
    const wstecz = przycisk("gotowanie__wstecz", "←", () => pokaz(krok - 1));
    wstecz.setAttribute("aria-label", "Poprzedni krok");
    wstecz.disabled = krok === 0;
    const ostatni = krok === kroki.length;
    const dalej = przycisk("gotowanie__dalej", null, () =>
      ostatni ? ekran.zakoncz() : pokaz(krok + 1),
    );
    dalej.append(
      element("small", "", ostatni ? "to był ostatni krok" : "dalej"),
      element("span", "gotowanie__nastepny", ostatni ? "Gotowe, smacznego!" : kroki[krok].nazwa),
    );
    const srodek = element("div", "gotowanie__przyciski");
    srodek.append(wstecz, dalej);
    const dol = element("div", "gotowanie__dol");
    dol.append(srodek);
    return dol;
  }

  function rysuj() {
    const gora = element("div", "gotowanie__gora");
    gora.append(
      element("span", "", krok ? `Krok ${krok} z ${kroki.length}` : "Zanim zaczniesz"),
      przycisk("filtr__pastylka", "cały przepis", ekran.calyPrzepis),
    );
    sekcja.replaceChildren(gora, zbudujPostep(kroki, krok, pokaz), zbudujTresc(), zbudujDol());
    window.scrollTo(0, 0);
  }

  function pokaz(numer) {
    if (numer === krok) return;
    krok = numer;
    ekran.zmienKrok(krok);
    rysuj();
    sekcja.querySelector(".gotowanie__nazwa").focus({ preventScroll: true });
  }

  kontener.replaceChildren(naglowek, sekcja);
  rysuj();
}
