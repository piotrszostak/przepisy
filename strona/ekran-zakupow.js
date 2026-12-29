import { ADRES_ZAKUPOW, zbudujZamkniecieListy } from "./koszyk.js";
import { zbudujPrzyciskBlokady } from "./blokada-ekranu.js";
import { zbudujPowrot } from "./pasek.js";
import { element } from "./element.js";
import { zCzyszczeniem } from "./pole.js";
import { opisPorcji, porcjeZMetryczki, warianty } from "./przepisy.js";
import {
  dopisz,
  pustaLista,
  przelaczOdhaczenie,
  usunPrzepis,
  wczytajListe,
  zapiszListe,
  zlozListe,
  zmienPorcje,
  zmienWariant,
  zmienWersje,
} from "./lista.js";

const CZAS_COFNIECIA_MS = 6000;

function przycisk(klasa, tekst, etykieta) {
  const wezel = element("button", klasa, tekst);
  wezel.type = "button";
  if (etykieta) wezel.setAttribute("aria-label", etykieta);
  return wezel;
}

const krotkiWariant = (nazwa) => nazwa.replace(/^Wariant /, "");

// Zwinięty przepis: nazwa, porcje i wersja; dotknięcie pokazuje sterowanie. „rozwiniete” (pliki)
// pamięta otwarte przepisy, bo każda zmiana rysuje listę od nowa.
function zbudujPastylke(wpisListy, pozycja, zmien, rozwiniete) {
  const { plik, porcje, zdrowsza, wariant } = wpisListy;
  const przepis = zdrowsza && pozycja.zdrowszy ? pozycja.zdrowszy : pozycja.przepis;
  const slowa = porcjeZMetryczki(przepis.metryczka)?.slowa ?? ["porcja", "porcje", "porcji"];
  const wariantyPrzepisu = warianty(przepis);
  const wybranyWariant = wariantyPrzepisu.includes(wariant) ? wariant : wariantyPrzepisu[0];
  const karta = element("li", "pastylka-przepisu");

  const gora = element("div", "pastylka-przepisu__gora");
  const tytul = przycisk("pastylka-przepisu__tytul");
  const opis = [
    opisPorcji(porcje, slowa),
    pozycja.plikZdrowszy && (zdrowsza ? "zdrowsza" : "zwykła"),
    wariantyPrzepisu.length > 1 && krotkiWariant(wybranyWariant),
  ];
  tytul.append(
    element("span", "pastylka-przepisu__nazwa", pozycja.tytul),
    element("span", "pastylka-przepisu__opis", opis.filter(Boolean).join(" · ")),
  );
  const usun = przycisk("pastylka-przepisu__usun", "✕", `Usuń z listy: ${pozycja.tytul}`);
  usun.addEventListener("click", () => zmien((lista) => usunPrzepis(lista, plik)));
  gora.append(tytul, usun);

  const dol = element("div", "pastylka-przepisu__dol");
  const pokazStan = () => {
    tytul.setAttribute("aria-expanded", String(rozwiniete.has(plik)));
    dol.hidden = !rozwiniete.has(plik);
  };
  tytul.addEventListener("click", () => {
    if (!rozwiniete.delete(plik)) rozwiniete.add(plik);
    pokazStan();
  });
  pokazStan();
  const ilosc = element("div", "porcje porcje--male");
  const mniej = przycisk("porcje__przycisk", "−", "Mniej porcji");
  const wiecej = przycisk("porcje__przycisk", "+", "Więcej porcji");
  mniej.disabled = porcje <= 1;
  mniej.addEventListener("click", () => zmien((lista) => zmienPorcje(lista, plik, porcje - 1)));
  wiecej.addEventListener("click", () => zmien((lista) => zmienPorcje(lista, plik, porcje + 1)));
  ilosc.append(mniej, element("span", "porcje__opis", opisPorcji(porcje, slowa)), wiecej);
  dol.append(ilosc);

  if (pozycja.plikZdrowszy) {
    const wersje = element("div", "wersje wersje--male");
    wersje.setAttribute("role", "group");
    wersje.setAttribute("aria-label", "Wersja przepisu");
    for (const [etykieta, wartosc] of [
      ["Zwykła", false],
      ["Zdrowsza", true],
    ]) {
      const wybor = przycisk("wersje__pastylka", etykieta);
      wybor.setAttribute("aria-pressed", String(zdrowsza === wartosc));
      wybor.addEventListener("click", () => {
        if (zdrowsza !== wartosc) zmien((lista) => zmienWersje(lista, plik, wartosc));
      });
      wersje.append(wybor);
    }
    dol.append(wersje);
  }

  if (wariantyPrzepisu.length > 1) {
    const wybor = element("div", "wersje wersje--male");
    wybor.setAttribute("role", "group");
    wybor.setAttribute("aria-label", "Wariant przepisu");
    for (const nazwa of wariantyPrzepisu) {
      const krotka = krotkiWariant(nazwa);
      const pigulka = przycisk("wersje__pastylka", krotka[0].toUpperCase() + krotka.slice(1));
      pigulka.setAttribute("aria-pressed", String(nazwa === wybranyWariant));
      pigulka.addEventListener("click", () => {
        if (nazwa !== wybranyWariant) zmien((lista) => zmienWariant(lista, plik, nazwa));
      });
      wybor.append(pigulka);
    }
    dol.append(wybor);
  }

  const otworz = element("a", "pastylka-przepisu__otworz", "Otwórz przepis");
  otworz.href = `#/przepis/${(zdrowsza && pozycja.plikZdrowszy ? pozycja.plikZdrowszy : plik).replace(/\.md$/, "")}`;
  dol.append(otworz);

  karta.append(gora, dol);
  return karta;
}

function zbudujDzial(tytul, pozycje, klasa, zmien) {
  const sekcja = element("section", `dzial ${klasa}`);
  sekcja.append(element("h2", "dzial__tytul", tytul));
  const lista = element("ul", "dzial__lista");
  for (const pozycja of pozycje) {
    const wiersz = element("li", "zakup");
    const etykieta = element("label", "zakup__etykieta");
    const tekst = element("span", "zakup__tekst");
    const ilosc = [pozycja.ilosc, pozycja.opcjonalna && "opcjonalnie"].filter(Boolean).join(" · ");
    if (ilosc) tekst.append(element("span", "zakup__ilosc", ilosc));
    tekst.append(element("span", "zakup__nazwa", pozycja.nazwa));
    // Bez dopisku w nawiasie z tytułu: „Omlet cesarski (Kaiserschmarrn)” → „Omlet cesarski”.
    const zPrzepisow = (pozycja.zPrzepisow ?? [])
      .map((tytul) => tytul.replace(/\s*\([^)]*\)$/, ""))
      .join(", ");
    if (zPrzepisow) tekst.append(element("span", "zakup__przepisy", zPrzepisow));
    const pole = element("input", "skladnik__pole");
    pole.type = "checkbox";
    pole.checked = pozycja.odhaczona;
    pole.setAttribute(
      "aria-label",
      [[ilosc, pozycja.nazwa].filter(Boolean).join(" "), zPrzepisow].filter(Boolean).join(", "),
    );
    pole.addEventListener("change", () =>
      zmien((stara) => przelaczOdhaczenie(stara, pozycja.klucz), { przerysuj: false }),
    );
    etykieta.append(element("span", "zakup__emoji", pozycja.emoji), tekst, pole);
    wiersz.append(etykieta);
    lista.append(wiersz);
  }
  sekcja.append(lista);
  return sekcja;
}

// Przyklejony pasek „W koszyku 7 z 19”: tylko rzeczy do kupienia, bez „Sprawdź w domu”.
function zbudujWKoszyku() {
  const pasek = element("div", "w-koszyku");
  const napis = element("strong");
  napis.setAttribute("role", "status");
  const miara = element("progress");
  miara.setAttribute("aria-label", "Kupione produkty");
  pasek.append(napis, miara);
  return {
    pasek,
    odswiez({ dzialy }) {
      const pozycje = dzialy.flatMap((dzial) => dzial.pozycje);
      const kupione = pozycje.filter(({ odhaczona }) => odhaczona).length;
      miara.max = pozycje.length;
      miara.value = kupione;
      napis.textContent =
        kupione === pozycje.length
          ? "Wszystko kupione 🎉"
          : `W koszyku ${kupione} z ${pozycje.length}`;
    },
  };
}

function zbudujDopisz(zmien) {
  const formularz = element("form", "dopisz");
  const pole = element("input", "dopisz__pole");
  pole.type = "text";
  pole.placeholder = "Dopisz, np. papier do pieczenia";
  pole.setAttribute("aria-label", "Dopisz do listy");
  pole.enterKeyHint = "done";
  const dodaj = element("button", "dopisz__przycisk", "Dodaj");
  dodaj.type = "submit";
  formularz.append(zCzyszczeniem(pole, "Wyczyść pole"), dodaj);
  formularz.addEventListener("submit", (zdarzenie) => {
    zdarzenie.preventDefault();
    if (!pole.value.trim()) return;
    zmien((lista) => dopisz(lista, pole.value), { skupNaDopisz: true });
  });
  return formularz;
}

export function pokazListeZakupow(
  kontener,
  { przepisy, slownik, dopasuj, doladuj, blokadaEkranu, minutnik, powrot },
) {
  let lista = wczytajListe(localStorage);
  let cofnij = null;
  const rozwiniete = new Set();
  const wKoszyku = zbudujWKoszyku();
  const zlozona = () => zlozListe(lista, przepisy, dopasuj, slownik.dzialy);

  async function zmien(zmiana, { skupNaDopisz = false, przerysuj = true } = {}) {
    lista = zmiana(lista);
    zapiszListe(localStorage, lista);
    if (!przerysuj) {
      wKoszyku.odswiez(zlozona());
      return;
    }
    await doladuj(lista);
    rysujNaEkranie();
    if (skupNaDopisz) kontener.querySelector(".dopisz__pole")?.focus();
  }

  function nowaLista() {
    const poprzednia = lista;
    clearTimeout(cofnij?.licznik);
    cofnij = {
      poprzednia,
      licznik: setTimeout(() => {
        cofnij = null;
        rysujNaEkranie();
      }, CZAS_COFNIECIA_MS),
    };
    zmien(() => pustaLista());
  }

  function zbudujCofnij() {
    const pasek = element("div", "cofnij");
    pasek.setAttribute("role", "status");
    pasek.append(element("span", null, "Zaczęto nową listę."));
    const wroc = przycisk("cofnij__przycisk", "Cofnij");
    wroc.addEventListener("click", () => {
      const { poprzednia, licznik } = cofnij;
      clearTimeout(licznik);
      cofnij = null;
      zmien(() => poprzednia);
    });
    pasek.append(wroc);
    return pasek;
  }

  function rysuj() {
    const naglowek = element("header", "naglowek-przepisu");
    const przyciski = element("div", "naglowek__przyciski");
    przyciski.append(minutnik.miejsceWPasku());
    const nieWygaszaj = zbudujPrzyciskBlokady(blokadaEkranu);
    if (nieWygaszaj) przyciski.append(nieWygaszaj);
    przyciski.append(zbudujZamkniecieListy(powrot));
    naglowek.append(zbudujPowrot(), przyciski);

    const ekran = element("div", "zakupy");
    ekran.append(element("h1", "zakupy__tytul", "Lista zakupów"));

    const naLiscie = lista.przepisy.filter(({ plik }) => przepisy.has(plik));
    if (naLiscie.length) {
      const pastylki = element("ul", "pastylki-przepisow");
      pastylki.setAttribute("aria-label", "Przepisy na liście");
      for (const wpis of naLiscie) {
        pastylki.append(zbudujPastylke(wpis, przepisy.get(wpis.plik), zmien, rozwiniete));
      }
      ekran.append(pastylki);
    } else {
      ekran.append(
        element(
          "p",
          "zakupy__pusto",
          `${lista.dopisane.length ? "" : "Lista jest pusta. "}Dodaj przepis przyciskiem „+ do zakupów” na ekranie przepisu.`,
        ),
      );
    }

    const { dzialy, wDomu } = zlozona();
    if (dzialy.length) {
      wKoszyku.odswiez({ dzialy });
      ekran.append(wKoszyku.pasek);
    }
    for (const { nazwa, pozycje } of dzialy) {
      ekran.append(zbudujDzial(nazwa, pozycje, "dzial--sklep", zmien));
    }
    ekran.append(zbudujDopisz(zmien));
    if (wDomu.length) {
      ekran.append(zbudujDzial("Sprawdź w domu", wDomu, "dzial--dom", zmien));
    }

    const nowa = przycisk("zakupy__nowa", "Nowa lista");
    nowa.disabled = !lista.przepisy.length && !lista.dopisane.length;
    nowa.addEventListener("click", nowaLista);
    ekran.append(nowa);
    if (cofnij) ekran.append(zbudujCofnij());

    const przewiniecie = window.scrollY;
    kontener.replaceChildren(naglowek, ekran);
    window.scrollTo(0, przewiniecie);
  }

  // Po zmianie albo końcu odliczania rysujemy tylko, gdy użytkownik dalej jest na liście.
  function rysujNaEkranie() {
    if (location.hash === ADRES_ZAKUPOW) rysuj();
  }

  rysuj();
}
