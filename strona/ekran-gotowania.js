// Gotowanie: jeden krok na ekranie. Krok 0 to „Przygotuj składniki”, potem kroki przygotowania.

import { zbudujKoszyk } from "./koszyk.js";
import { element } from "./element.js";
import { zbudujListeSkladnikow, zbudujSpisSkladnikow } from "./lista-skladnikow.js";
import { wczytajListe } from "./lista.js";
import { zMarkdownu } from "./markdown.js";
import { zbudujPrzyciskiNaglowka } from "./naglowek.js";
import { zbudujPowrot } from "./pasek.js";
import { idNaglowka, opisPorcji, podzielPrzygotowanie, porcjeZMetryczki } from "./przepisy.js";

// Drugie z szybkich dotknięć „dalej” trafia już w „Gotowe, smacznego!”, które kasuje gotowanie.
const PRZERWA_PRZED_KONCEM_MS = 500;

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

function zbudujZwiniete(tytul, tresc) {
  const wiersz = element("details", "gotowanie__wiersz");
  wiersz.append(element("summary", "roznice__naglowek", tytul), tresc);
  return wiersz;
}

// „wariant poniżej” w kroku otwiera zwinięty wiersz z tą częścią. Adres się nie zmienia, bo „#” należy
// do przechodzenia między ekranami; odnośniki „#/…” działają zwyczajnie.
function otwierajCzesciZOdnosnikow(sekcja) {
  sekcja.addEventListener("click", (zdarzenie) => {
    const adres = zdarzenie.target.closest("a[href^='#']")?.getAttribute("href");
    if (!adres || adres.startsWith("#/")) return;
    zdarzenie.preventDefault();
    const wiersz = [...sekcja.querySelectorAll(".gotowanie__wiersz")].find(
      ({ dataset }) => dataset.id && [adres, decodeURI(adres)].includes(`#${dataset.id}`),
    );
    if (!wiersz) return;
    wiersz.open = true;
    const bezRuchu = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wiersz.scrollIntoView({ behavior: bezRuchu ? "auto" : "smooth", block: "center" });
  });
}

export function pokazGotowanie(kontener, przepis, ekran) {
  const { kroki, czesci } = podzielPrzygotowanie(przepis);
  const porcje = porcjeZMetryczki(przepis.metryczka);
  const wybranePorcje = ekran.porcje ?? porcje?.liczba;
  const mnoznik = porcje ? wybranePorcje / porcje.liczba : 1;
  // Przepis mógł się skrócić od zapisu.
  let krok = Math.min(ekran.krok, kroki.length);
  let zmianaKroku = 0;

  const naglowek = element("header", "naglowek-przepisu naglowek-przepisu--przyklejony");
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
      const { nazwa: nazwaKroku, md } = kroki[krok - 1];
      const zdania = zMarkdownu("div", "gotowanie__zdania", md);
      ekran.minutnik.oznaczCzasy(zdania, nazwaKroku);
      tresc.append(zdania);
      if (mnoznik !== 1) {
        const ile = opisPorcji(porcje.liczba, porcje.slowa);
        tresc.append(element("p", "przepis__uwaga", `Ilości w krokach są na ${ile}.`));
      }
    }
    tresc.append(
      zbudujWiersze(),
      przycisk("zakupy__nowa", "Zrezygnuj z gotowania", ekran.zrezygnuj),
    );
    return tresc;
  }

  function zbudujWiersze() {
    const wiersze = element("div", "gotowanie__wiersze");
    if (krok > 0) {
      const naIle = mnoznik === 1 ? "" : ` na ${opisPorcji(wybranePorcje, porcje.slowa)}`;
      wiersze.append(zbudujZwiniete(`Składniki${naIle}`, zbudujSpisSkladnikow(przepis, mnoznik)));
    }
    for (const { tytul, md } of czesci) {
      const wiersz = zbudujZwiniete(tytul, zMarkdownu("div", "gotowanie__czesc", md));
      wiersz.dataset.id = idNaglowka(tytul);
      wiersze.append(wiersz);
    }
    return wiersze;
  }

  function zbudujDol() {
    const wstecz = przycisk("gotowanie__wstecz", "←", () => pokaz(krok - 1));
    wstecz.setAttribute("aria-label", "Poprzedni krok");
    wstecz.disabled = krok === 0;
    const ostatni = krok === kroki.length;
    const dalej = przycisk("gotowanie__dalej", null, () => {
      if (!ostatni) pokaz(krok + 1);
      else if (Date.now() - zmianaKroku > PRZERWA_PRZED_KONCEM_MS) ekran.zakoncz();
    });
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
    zmianaKroku = Date.now();
    ekran.zmienKrok(krok);
    rysuj();
    sekcja.querySelector(".gotowanie__nazwa").focus({ preventScroll: true });
  }

  otwierajCzesciZOdnosnikow(sekcja);
  kontener.replaceChildren(naglowek, sekcja);
  rysuj();
}
