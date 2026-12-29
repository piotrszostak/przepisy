import { idNaglowkow, opisPorcji, podzielPrzygotowanie, porcjeZMetryczki } from "./przepisy.js";
import { ADRES_ZAKUPOW, odswiezKoszyk, zbudujKoszyk } from "./koszyk.js";
import { ustawPrzepis, wczytajListe, wpisPrzepisu, zapiszListe } from "./lista.js";
import { zbudujListeSkladnikow } from "./lista-skladnikow.js";
import { zMarkdownu } from "./markdown.js";
import { zbudujPrzyciskiNaglowka } from "./naglowek.js";
import { zbudujPowrot } from "./pasek.js";
import { element } from "./element.js";

function maWidocznaTresc(md) {
  return md.replace(/<!--[\s\S]*?-->/g, "").trim() !== "";
}

function zbudujObraz(przepis) {
  if (!przepis.obraz) return null;
  const figura = element("figure", "przepis__obraz");
  const obraz = element("img");
  obraz.src = przepis.obraz;
  obraz.alt = przepis.obrazAlt || "";
  figura.append(obraz);
  if (przepis.podpisMd) {
    const podpis = przepis.podpisMd.replace(/^\*(.*)\*$/, "$1");
    figura.append(zMarkdownu("figcaption", "przepis__podpis", podpis, true));
  }
  return figura;
}

const NAJWIECEJ_PORCJI = 99;
const wybranePorcje = new Map();

function zbudujPorcje(porcje, poZmianie) {
  const pasek = element("div", "porcje");
  const mniej = element("button", "porcje__przycisk", "−");
  const wiecej = element("button", "porcje__przycisk", "+");
  const opis = element("output", "porcje__opis");
  mniej.type = wiecej.type = "button";
  mniej.setAttribute("aria-label", "Mniej porcji");
  wiecej.setAttribute("aria-label", "Więcej porcji");
  opis.setAttribute("aria-live", "polite");

  let liczba = porcje.wybrana;
  function ustaw(nowa) {
    liczba = Math.min(NAJWIECEJ_PORCJI, Math.max(1, nowa));
    opis.textContent = opisPorcji(liczba, porcje.slowa);
    mniej.disabled = liczba === 1;
    wiecej.disabled = liczba === NAJWIECEJ_PORCJI;
    poZmianie(liczba);
  }
  mniej.addEventListener("click", () => ustaw(liczba - 1));
  wiecej.addEventListener("click", () => ustaw(liczba + 1));

  pasek.append(mniej, opis, wiecej);
  return { pasek, ustaw: () => ustaw(liczba) };
}

function zbudujDoZakupow(ekran, koszyki) {
  const przycisk = element("button", "do-zakupow");
  przycisk.type = "button";
  const zdrowsza = ekran.plik !== ekran.plikGlowny;
  let porcje = 1;

  function stan() {
    const wpis = wpisPrzepisu(wczytajListe(localStorage), ekran.plikGlowny);
    if (!wpis) return "nowy";
    return wpis.porcje === porcje && wpis.zdrowsza === zdrowsza ? "na-liscie" : "inny";
  }

  function odswiez() {
    const obecny = stan();
    przycisk.dataset.stan = obecny;
    przycisk.textContent = {
      nowy: "+ Do zakupów",
      "na-liscie": "✓ Na liście · otwórz →",
      inny: "Zmień na liście zakupów",
    }[obecny];
  }

  przycisk.addEventListener("click", () => {
    if (stan() === "na-liscie") {
      location.hash = ADRES_ZAKUPOW;
      return;
    }
    const lista = ustawPrzepis(wczytajListe(localStorage), ekran.plikGlowny, porcje, zdrowsza);
    zapiszListe(localStorage, lista);
    for (const koszyk of koszyki) odswiezKoszyk(koszyk, lista.przepisy.length);
    ekran.poDodaniuDoZakupow();
    odswiez();
  });

  return {
    przycisk,
    ustawPorcje(liczba) {
      porcje = liczba;
      odswiez();
    },
  };
}

function zbudujSkladniki(przepis, plik, porcje, doZakupow) {
  const sekcja = element("section", "skladniki");
  const naglowek = element("div", "skladniki__naglowek");
  naglowek.append(element("h2", "", "Składniki"));
  const { lista, podLista, przelicz } = zbudujListeSkladnikow(przepis, plik);
  const narzedzia = element("div", "skladniki__narzedzia");
  sekcja.append(naglowek, narzedzia, lista, podLista);
  if (porcje) {
    const { pasek, ustaw } = zbudujPorcje(porcje, (liczba) => {
      porcje.poZmianie(liczba);
      doZakupow.ustawPorcje(liczba);
      przelicz(liczba / porcje.liczba);
    });
    narzedzia.append(pasek);
    ustaw();
  } else {
    doZakupow.ustawPorcje(1);
    przelicz(1);
  }
  narzedzia.append(doZakupow.przycisk);
  return sekcja;
}

function zbudujSekcje({ tytul, md }, uwaga) {
  const sekcja = element("section", tytul === "Źródło" ? "przepis__zrodlo" : "przepis__sekcja");
  if (tytul !== "Źródło") sekcja.append(element("h2", "", tytul));
  if (uwaga) sekcja.append(uwaga);
  sekcja.append(zMarkdownu("div", "przepis__tresc", md));
  return sekcja;
}

function zbudujWersje(wersje) {
  const nawigacja = element("nav", "wersje");
  nawigacja.setAttribute("aria-label", "Wersja przepisu");
  for (const wersja of wersje) {
    const link = element("a", "wersje__pastylka", wersja.etykieta);
    link.href = wersja.adres;
    if (wersja.wybrana) link.setAttribute("aria-current", "page");
    link.addEventListener("click", (zdarzenie) => {
      zdarzenie.preventDefault();
      if (!wersja.wybrana) location.replace(wersja.adres);
    });
    nawigacja.append(link);
  }
  return nawigacja;
}

const SLOWA_SKLADNIKOW = ["składnik", "składniki", "składników"];
const ZNAK_ROZNICY = { nowy: ["+", "dochodzi"], znika: ["−", "odpada"] };
// Twarde spacje: „150 g” i „→ light” nie rozdzielają się na dwie linie.
const PRZY_SOBIE = /(?<=[\d¼½¾⅓⅔→]) /g;
// Otwarta lista zostaje otwarta przy przełączaniu „Zwykła / Zdrowsza”.
const otwarteRoznice = new Set();

function zbudujRoznice(ekran) {
  const sekcja = element("details", "roznice");
  const naglowek = element("summary", "roznice__naglowek", "Co się zmienia");
  const lista = element("ul", "skladniki__lista");
  sekcja.open = otwarteRoznice.has(ekran.plikGlowny);
  sekcja.addEventListener("toggle", () => {
    if (sekcja.open) otwarteRoznice.add(ekran.plikGlowny);
    else otwarteRoznice.delete(ekran.plikGlowny);
  });
  sekcja.append(naglowek, lista);

  let policz = null;
  let mnoznik = 1;
  function odswiez() {
    if (!policz) return;
    const roznice = policz(mnoznik);
    naglowek.textContent = `Co się zmienia: ${opisPorcji(roznice.length, SLOWA_SKLADNIKOW)}`;
    lista.replaceChildren(
      ...roznice.map(({ rodzaj, nazwa, opis }) => {
        const pozycja = element("li", "roznice__pozycja");
        const opisNazwy = element("span", "roznice__nazwa");
        if (ZNAK_ROZNICY[rodzaj]) {
          const [znak, slownie] = ZNAK_ROZNICY[rodzaj];
          const oznaczenie = element("span", "", znak);
          oznaczenie.setAttribute("role", "img");
          oznaczenie.setAttribute("aria-label", slownie);
          opisNazwy.append(oznaczenie, " ");
        }
        opisNazwy.append(nazwa);
        pozycja.append(
          opisNazwy,
          element("span", "roznice__opis", opis.replace(PRZY_SOBIE, "\u00a0")),
        );
        return pozycja;
      }),
    );
  }
  ekran.roznice.then((wczytane) => {
    policz = wczytane;
    if (policz) odswiez();
    else lista.replaceWith(element("p", "komunikat", "Nie udało się wczytać porównania wersji."));
  });
  return {
    sekcja,
    ustawMnoznik(nowy) {
      mnoznik = nowy;
      odswiez();
    },
  };
}

function nadajIdNaglowkom(artykul) {
  const naglowki = [...artykul.querySelectorAll("h2, h3, h4")];
  const zajete = [...document.querySelectorAll("[id]")].map((wezel) => wezel.id);
  const id = idNaglowkow(
    naglowki.map((naglowek) => naglowek.textContent.trim()),
    zajete,
  );
  naglowki.forEach((naglowek, numer) => (naglowek.id = id[numer]));
}

// Odnośnik „#nagłówek” przewija do nagłówka bez zmiany adresu – hash należy do routingu („#/…”).
function przewijajDoKotwic(artykul) {
  artykul.addEventListener("click", (zdarzenie) => {
    const link = zdarzenie.target.closest("a[href^='#']");
    const adres = link?.getAttribute("href");
    if (!adres || adres.startsWith("#/")) return;
    zdarzenie.preventDefault();
    let id;
    try {
      id = decodeURIComponent(adres.slice(1));
    } catch {
      return;
    }
    const cel = document.getElementById(id);
    if (!cel) return;
    const bezRuchu = matchMedia("(prefers-reduced-motion: reduce)").matches;
    cel.scrollIntoView({ behavior: bezRuchu ? "auto" : "smooth", block: "start" });
  });
}

const SKOKI = ["Plan", "Składniki", "Przygotowanie"];

// Po przewinięciu: strzałka, skrócona nazwa, ⏲️ ☕ 🛒 i skoki do najważniejszych sekcji.
function zbudujPasekPrzyklejony(tytul, ekran, koszyk) {
  const pasek = element("div", "pasek-przyklejony");
  pasek.hidden = true;
  const gora = element("div", "pasek-przyklejony__gora");
  const nazwa = element("span", "pasek-przyklejony__tytul", tytul);
  gora.append(zbudujPowrot(), nazwa, zbudujPrzyciskiNaglowka(ekran, koszyk));
  const skoki = element("nav", "pasek-przyklejony__skoki");
  skoki.setAttribute("aria-label", "Sekcje przepisu");
  pasek.append(gora, skoki);
  return {
    pasek,
    dodajSkoki(artykul) {
      for (const naglowek of artykul.querySelectorAll("h2")) {
        const nazwa = naglowek.textContent.trim();
        if (!SKOKI.includes(nazwa)) continue;
        const skok = element("button", "filtr__pastylka", nazwa);
        skok.type = "button";
        skok.addEventListener("click", () => {
          const bezRuchu = matchMedia("(prefers-reduced-motion: reduce)").matches;
          naglowek.scrollIntoView({ behavior: bezRuchu ? "auto" : "smooth", block: "start" });
        });
        skoki.append(skok);
      }
    },
  };
}

function zbudujGotuj({ gotowanie }, porcje) {
  const zapis = gotowanie.wczytaj();
  let napis = "▶ Zacznij gotować";
  if (zapis) napis = zapis.krok ? `Wróć do kroku ${zapis.krok}` : "Wróć do gotowania";
  const przycisk = element("button", "do-zakupow gotuj", napis);
  przycisk.type = "button";
  przycisk.addEventListener("click", () => gotowanie.otworz(porcje()));
  return przycisk;
}

export function pokazPrzepis(kontener, przepis, ekran) {
  const naglowek = element("header", "naglowek-przepisu");
  const naLiscie = wczytajListe(localStorage).przepisy.length;
  const koszyk = zbudujKoszyk(naLiscie);
  const koszykPaska = zbudujKoszyk(naLiscie);
  naglowek.append(zbudujPowrot(), zbudujPrzyciskiNaglowka(ekran, koszyk));

  const artykul = element("article", "przepis");
  const obraz = zbudujObraz(przepis);
  if (obraz) artykul.append(obraz);
  artykul.append(element("h1", "przepis__tytul", przepis.tytul || ekran.tytul));
  if (przepis.metryczka) artykul.append(element("p", "przepis__metryczka", przepis.metryczka));
  if (podzielPrzygotowanie(przepis).kroki.length) {
    artykul.append(zbudujGotuj(ekran, () => wybranePorcje.get(ekran.plikGlowny) ?? null));
  }
  if (ekran.wersje.length) artykul.append(zbudujWersje(ekran.wersje));
  const roznice = ekran.roznice && zbudujRoznice(ekran);
  if (roznice) artykul.append(roznice.sekcja);
  if (przepis.opisMd) artykul.append(zMarkdownu("div", "przepis__opis", przepis.opisMd));

  const zMetryczki = porcjeZMetryczki(przepis.metryczka);
  const uwaga = element("p", "przepis__uwaga");
  uwaga.hidden = true;
  const porcje = zMetryczki && {
    ...zMetryczki,
    wybrana:
      ekran.gotowanie.wczytaj()?.porcje ?? wybranePorcje.get(ekran.plikGlowny) ?? zMetryczki.liczba,
    poZmianie(liczba) {
      wybranePorcje.set(ekran.plikGlowny, liczba);
      ekran.gotowanie.zmienPorcje(liczba);
      roznice?.ustawMnoznik(liczba / zMetryczki.liczba);
      uwaga.hidden = liczba === zMetryczki.liczba;
      uwaga.textContent = `Ilości w krokach są na ${opisPorcji(zMetryczki.liczba, zMetryczki.slowa)}.`;
    },
  };

  for (const sekcja of przepis.sekcje) {
    if (sekcja.tytul === "Składniki") {
      const doZakupow = zbudujDoZakupow(ekran, [koszyk, koszykPaska]);
      artykul.append(zbudujSkladniki(przepis, ekran.plik, porcje, doZakupow));
    } else if (maWidocznaTresc(sekcja.md)) {
      const przygotowanie = sekcja.tytul === "Przygotowanie";
      const zbudowana = zbudujSekcje(sekcja, przygotowanie ? uwaga : null);
      if (przygotowanie) ekran.minutnik.oznaczCzasyWKrokach(zbudowana);
      artykul.append(zbudowana);
    }
  }

  const przyklejony = zbudujPasekPrzyklejony(przepis.tytul || ekran.tytul, ekran, koszykPaska);
  kontener.replaceChildren(naglowek, przyklejony.pasek, artykul);
  nadajIdNaglowkom(artykul);
  przyklejony.dodajSkoki(artykul);
  // Pasek pokazuje się, gdy zwykły nagłówek zniknie za górną krawędzią.
  new IntersectionObserver(([wpis]) => (przyklejony.pasek.hidden = wpis.isIntersecting)).observe(
    naglowek,
  );
  przewijajDoKotwic(artykul);
}
