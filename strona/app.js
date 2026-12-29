import { czytajSpis, czytajPrzepis, krotkaMetryczka, ulozAlfabetycznie } from "./przepisy.js";
import { pokazPrzepis } from "./ekran-przepisu.js";
import { pokazGotowanie } from "./ekran-gotowania.js";
import { utworzGotowania } from "./gotowanie.js";
import { zbudujGotujeszTeraz } from "./gotujesz-teraz.js";
import { pokazListeZakupow } from "./ekran-zakupow.js";
import { ADRES_ZAKUPOW, adresPowrotuZListy, odswiezKoszyk, zbudujKoszyk } from "./koszyk.js";
import { czytajSlownik, dopasujSkladnik } from "./slownik.js";
import { wczytajListe } from "./lista.js";
import { policzRoznice } from "./roznice.js";
import {
  DYMEK_GOTOWANIA,
  odswiezPrzyciskBlokady,
  utworzBlokadeEkranu,
  zbudujPrzyciskBlokady,
} from "./blokada-ekranu.js";
import { pokazCofnij, pokazDymek, schowajCofnij, zbudujPowrot } from "./pasek.js";
import { element } from "./element.js";
import { zCzyszczeniem } from "./pole.js";
import { pasuje, tekstDoSzukania } from "./szukanie.js";
import { utworzMinutniki } from "./minutnik.js";
import { utworzMinutnikEkran } from "./minutnik-ekran.js";
import { odswiezPrzelacznikMotywu, ustawMotywNaStart, zbudujPrzelacznikMotywu } from "./motyw.js";

const WSZYSTKIE = "Wszystkie";
const KLUCZ_KATEGORII = "przepisy.kategoria";

const kontener = document.getElementById("aplikacja");
let kolekcja = null;
let ekranStartowy = null;
const blokadaEkranu = utworzBlokadeEkranu(navigator.wakeLock);
const minutnik = utworzMinutnikEkran({
  minutniki: utworzMinutniki({ magazyn: localStorage }),
  blokadaEkranu,
});
const gotowania = utworzGotowania({ magazyn: localStorage });
let przewiniecieStartu = 0;
// Ekran sprzed wejścia na listę zakupów – tam wraca ✕.
let poprzedniAdres = null;
let obecnyAdres = location.hash;

async function pobierzTekst(adres) {
  const odpowiedz = await fetch(adres);
  if (!odpowiedz.ok) {
    throw new Error(`Nie udało się pobrać „${adres}” (kod ${odpowiedz.status}).`);
  }
  return odpowiedz.text();
}

async function wczytajKolekcje() {
  const spis = czytajSpis(await pobierzTekst("README.md"));
  const wyniki = await Promise.allSettled(
    spis.map(async (wpis) => czytajPrzepis(await pobierzTekst(wpis.plik), wpis.plik)),
  );
  return spis.map((wpis, numer) => ({
    wpis,
    przepis: wyniki[numer].status === "fulfilled" ? wyniki[numer].value : null,
    blad: wyniki[numer].status === "rejected" ? wyniki[numer].reason : null,
  }));
}

function adresPrzepisu(plik) {
  return `#/przepis/${plik.replace(/\.md$/, "")}`;
}

function adresGotowania(plik) {
  return `#/gotuj/${plik.replace(/\.md$/, "")}`;
}

function zbudujKarte({ wpis, przepis }, numer) {
  const pozycja = element("li", "pozycja");
  pozycja.dataset.kategoria = wpis.kategoria;
  pozycja.dataset.plik = wpis.plik;
  pozycja.dataset.szukanie = tekstDoSzukania(wpis.tytul, przepis);

  const karta = element("a", "karta");

  if (przepis?.obraz) {
    const obraz = element("img", "karta__obraz");
    obraz.src = przepis.obraz;
    obraz.alt = "";
    obraz.decoding = "async";
    if (numer > 1) obraz.loading = "lazy";
    karta.append(obraz);
  } else {
    karta.classList.add("karta--bez-obrazu");
  }

  const podpis = element("div", "karta__podpis");
  podpis.append(element("h2", "karta__tytul", wpis.tytul), element("p", "karta__metryczka"));
  karta.append(podpis);

  pozycja.append(karta);
  ustawWersjeKarty(pozycja, wpis.plik, przepis);
  return pozycja;
}

function ustawWersjeKarty(karta, plik, przepis, dopisek) {
  karta.querySelector(".karta").href = adresPrzepisu(plik);
  const opis = przepis ? krotkaMetryczka(przepis.metryczka) : "Nie udało się wczytać przepisu";
  const metryczka = karta.querySelector(".karta__metryczka");
  metryczka.textContent = [opis, dopisek].filter(Boolean).join(" · ");
  metryczka.hidden = !metryczka.textContent;
}

function wybranaKategoria(kategorie) {
  const zapisana = sessionStorage.getItem(KLUCZ_KATEGORII);
  return kategorie.includes(zapisana) ? zapisana : WSZYSTKIE;
}

// Zdrowsze wersje do szukania: wczytują się dopiero, gdy ktoś szuka.
let wczytywanieZdrowszych = false;
let brakujeZdrowszych = false;

async function wczytajZdrowszeDoSzukania(poWczytaniu) {
  const brakujace = kolekcja.filter(
    ({ wpis, przepisZdrowszy }) => wpis.plikZdrowszy && !przepisZdrowszy,
  );
  if (wczytywanieZdrowszych || !brakujace.length) return;
  wczytywanieZdrowszych = true;
  const wyniki = await Promise.all(brakujace.map(wczytajZdrowsza));
  wczytywanieZdrowszych = false;
  brakujeZdrowszych = wyniki.some(({ blad }) => blad);
  poWczytaniu();
}

function wyczyscSzukanie() {
  const pole = ekranStartowy?.querySelector(".szukaj");
  if (!pole?.value) return;
  pole.value = "";
  pole.dispatchEvent(new Event("input", { bubbles: true }));
  // Zapamiętane przewinięcie dotyczyło krótszej listy wyników.
  przewiniecieStartu = 0;
}

function opisBrakuWynikow(zapytanie) {
  if (wczytywanieZdrowszych) return "Szukam też w zdrowszych wersjach…";
  const brak = `Nic nie pasuje do „${zapytanie.trim()}”.`;
  if (!brakujeZdrowszych) return brak;
  return `${brak} Nie udało się sprawdzić zdrowszych wersji – sprawdź połączenie z internetem.`;
}

function zastosujFiltr(ekran, kategoria, zapytanie) {
  for (const przycisk of ekran.querySelectorAll(".filtr__pastylka")) {
    przycisk.setAttribute("aria-pressed", String(przycisk.dataset.kategoria === kategoria));
  }
  let widoczne = 0;
  for (const pozycja of ekran.querySelectorAll(".pozycja")) {
    const wKategorii = kategoria === WSZYSTKIE || pozycja.dataset.kategoria === kategoria;
    const { wpis, przepis, przepisZdrowszy } = kolekcja.find(
      (jedna) => jedna.wpis.plik === pozycja.dataset.plik,
    );
    const zwykla = pasuje(pozycja.dataset.szukanie, zapytanie);
    const zdrowsza =
      !zwykla &&
      Boolean(przepisZdrowszy) &&
      pasuje(tekstDoSzukania(wpis.tytul, przepisZdrowszy), zapytanie);
    if (zdrowsza) {
      ustawWersjeKarty(pozycja, wpis.plikZdrowszy, przepisZdrowszy, "w zdrowszej wersji");
    } else {
      ustawWersjeKarty(pozycja, wpis.plik, przepis);
    }
    pozycja.hidden = !wKategorii || !(zwykla || zdrowsza);
    if (!pozycja.hidden) widoczne++;
  }
  const brak = ekran.querySelector(".szukaj__brak");
  brak.hidden = widoczne > 0 || !zapytanie.trim();
  brak.textContent = opisBrakuWynikow(zapytanie);
}

function zbudujEkranStartowy(pozycje) {
  const ekran = element("div", "ekran-startowy");
  const naglowek = element("header", "naglowek");
  const przyciski = element("div", "naglowek__przyciski");
  przyciski.append(minutnik.miejsceWPasku());
  const nieWygaszaj = zbudujPrzyciskBlokady(blokadaEkranu);
  if (nieWygaszaj) przyciski.append(nieWygaszaj);
  przyciski.append(zbudujKoszyk(0));
  naglowek.append(element("h1", "naglowek__tytul", "Przepisy"), przyciski);

  const szukaj = element("input", "szukaj");
  szukaj.type = "search";
  szukaj.placeholder = "Szukaj przepisu albo składnika…";
  szukaj.setAttribute("aria-label", "Szukaj przepisu albo składnika");
  szukaj.enterKeyHint = "search";
  szukaj.autocomplete = "off";
  const brak = element("p", "szukaj__brak");
  brak.setAttribute("role", "status");

  const kategorie = [WSZYSTKIE, ...new Set(pozycje.map(({ wpis }) => wpis.kategoria))];
  let wybrana = wybranaKategoria(kategorie);
  const odswiezWyniki = () => zastosujFiltr(ekran, wybrana, szukaj.value);
  szukaj.addEventListener("focus", () => wczytajZdrowszeDoSzukania(odswiezWyniki));
  szukaj.addEventListener("input", () => {
    if (szukaj.value.trim()) wczytajZdrowszeDoSzukania(odswiezWyniki);
    odswiezWyniki();
  });
  const filtr = element("nav", "filtr");
  filtr.setAttribute("aria-label", "Kategorie");
  for (const kategoria of kategorie) {
    const przycisk = element("button", "filtr__pastylka", kategoria);
    przycisk.type = "button";
    przycisk.dataset.kategoria = kategoria;
    przycisk.addEventListener("click", () => {
      sessionStorage.setItem(KLUCZ_KATEGORII, kategoria);
      wybrana = kategoria;
      odswiezWyniki();
    });
    filtr.append(przycisk);
  }

  const lista = element("ul", "karty");
  lista.setAttribute("aria-label", "Przepisy");
  lista.append(...ulozAlfabetycznie(pozycje).map(zbudujKarte));

  const stopka = element("div", "stopka");
  const repozytorium = element("a", "stopka__repozytorium", "Zobacz przepisy w repozytorium");
  repozytorium.href = "https://github.com/piotrszostak/przepisy";
  const autor = element("p", "stopka__autor", "© 2026 Piotr Szostak");
  const opis = element("div", "stopka__opis");
  opis.append(autor, repozytorium);
  stopka.append(opis, zbudujPrzelacznikMotywu());

  const poleSzukania = zCzyszczeniem(szukaj, "Wyczyść szukanie");
  ekran.append(naglowek, zbudujGotujeszTeraz([]), poleSzukania, filtr, brak, lista, stopka);
  odswiezWyniki();
  return ekran;
}

// zPobierania: błąd sieci albo serwera – wtedy podpowiedź o połączeniu.
function pokazBlad(tresc, { zPobierania = true } = {}) {
  const blad = element("div", "blad");
  blad.setAttribute("role", "alert");
  blad.append(element("h1", "blad__tytul", "Coś poszło nie tak"), element("p", null, tresc));
  if (zPobierania) {
    blad.append(element("p", null, "Sprawdź połączenie z internetem i odśwież stronę."));
  }
  blad.append(zbudujPowrot());
  kontener.replaceChildren(blad);
}

function odswiezGotujeszTeraz() {
  const gotowane = [];
  for (const pozycja of kolekcja) {
    const { plik: danie, plikZdrowszy, tytul } = pozycja.wpis;
    const zapis = gotowania.wczytaj(danie);
    if (!zapis || ![danie, plikZdrowszy].includes(zapis.plik)) continue;
    const zdrowsza = zapis.plik === plikZdrowszy;
    if (zdrowsza && !pozycja.przepisZdrowszy) {
      wczytajZdrowsza(pozycja).then(({ przepis }) => przepis && odswiezGotujeszTeraz());
    }
    gotowane.push({
      tytul,
      obraz: pozycja.przepis?.obraz,
      krok: zapis.krok,
      zmienione: zapis.zmienione,
      przepis: zdrowsza ? pozycja.przepisZdrowszy : pozycja.przepis,
      adres: adresGotowania(zapis.plik),
      otworz() {
        history.pushState(null, "", adresPrzepisu(zapis.plik));
        otworzGotowanie(zapis.plik);
      },
      zrezygnuj() {
        przerwijGotowanie(danie, pokazEkran);
        odswiezGotujeszTeraz();
      },
    });
  }
  gotowane.sort((a, b) => b.zmienione - a.zmienione);
  ekranStartowy.querySelector(".gotujesz-teraz").replaceWith(zbudujGotujeszTeraz(gotowane));
}

function odswiezZnaczkiListy(naLiscie) {
  for (const pozycja of ekranStartowy.querySelectorAll(".pozycja")) {
    pozycja.querySelector(".karta__na-liscie")?.remove();
    if (!naLiscie.some(({ plik }) => plik === pozycja.dataset.plik)) continue;
    const znaczek = element("span", "karta__na-liscie", "🛒");
    znaczek.setAttribute("role", "img");
    znaczek.setAttribute("aria-label", "Na liście zakupów");
    pozycja.querySelector(".karta").append(znaczek);
  }
}

function przerwijGotowanie(danie, poCofnieciu) {
  const zapis = gotowania.wczytaj(danie);
  gotowania.usun(danie);
  if (!zapis) return;
  pokazCofnij("Gotowanie zakończone.", () => {
    gotowania.przywroc(danie, zapis);
    poCofnieciu();
  });
}

function pokazStart() {
  ekranStartowy ??= zbudujEkranStartowy(kolekcja);
  const naLiscie = wczytajListe(localStorage).przepisy;
  odswiezKoszyk(ekranStartowy.querySelector(".koszyk"), naLiscie.length);
  odswiezZnaczkiListy(naLiscie);
  odswiezGotujeszTeraz();
  odswiezPrzelacznikMotywu(ekranStartowy.querySelector(".motyw"));
  const nieWygaszaj = ekranStartowy.querySelector(".przycisk-blokady");
  if (nieWygaszaj) odswiezPrzyciskBlokady(nieWygaszaj, blokadaEkranu);
  kontener.replaceChildren(ekranStartowy);
  minutnik.odswiez();
  document.title = "Przepisy";
  window.scrollTo(0, przewiniecieStartu);
}

async function wczytajZdrowsza(pozycja) {
  pozycja.zdrowsza ??= pobierzTekst(pozycja.wpis.plikZdrowszy).then((md) =>
    czytajPrzepis(md, pozycja.wpis.plikZdrowszy),
  );
  try {
    pozycja.przepisZdrowszy = await pozycja.zdrowsza;
    return { przepis: pozycja.przepisZdrowszy, blad: null };
  } catch (blad) {
    pozycja.zdrowsza = null;
    return { przepis: null, blad };
  }
}

function wersjePrzepisu(wpis, plik) {
  if (!wpis.plikZdrowszy) return [];
  return [
    { etykieta: "Zwykła", adres: adresPrzepisu(wpis.plik), wybrana: plik === wpis.plik },
    {
      etykieta: "Zdrowsza",
      adres: adresPrzepisu(wpis.plikZdrowszy),
      wybrana: plik === wpis.plikZdrowszy,
    },
  ];
}

// Zwraca funkcję: mnożnik porcji → lista różnic; null, gdy zdrowszej wersji albo słownika nie da się wczytać.
async function wczytajRoznice(pozycja) {
  const [{ przepis: zdrowszy }, slownikNazw] = await Promise.all([
    wczytajZdrowsza(pozycja),
    wczytajSlownik(),
  ]);
  if (!pozycja.przepis || !zdrowszy || !slownikNazw.wpisy.length) return null;
  const dopasuj = (nazwa) => dopasujSkladnik(slownikNazw, nazwa);
  return (mnoznik) => policzRoznice(pozycja.przepis, zdrowszy, dopasuj, mnoznik);
}

// Zwraca { pozycja, przepis } albo null, gdy pokazany jest błąd albo użytkownik przeszedł dalej.
async function przepisDoEkranu(plik, adres) {
  const pozycja = kolekcja.find(({ wpis }) => wpis.plik === plik || wpis.plikZdrowszy === plik);
  if (!pozycja) {
    pokazBlad("Nie ma takiego przepisu w spisie.", { zPobierania: false });
    return null;
  }
  const { przepis, blad } = plik === pozycja.wpis.plik ? pozycja : await wczytajZdrowsza(pozycja);
  if (location.hash !== adres) return null;
  if (!przepis) {
    pokazBlad(blad?.message ?? "Nie udało się wczytać przepisu.");
    return null;
  }
  return { pozycja, przepis };
}

// Zapis gotowania tej wersji; druga wersja dania ma własny ekran i start od nowa.
function gotowanieWersji(danie, plik) {
  const zapis = gotowania.wczytaj(danie);
  return zapis?.plik === plik ? zapis : null;
}

async function pokazEkranPrzepisu(sciezka) {
  const plik = `${sciezka}.md`;
  const wczytane = await przepisDoEkranu(plik, adresPrzepisu(plik));
  if (!wczytane) return;
  const { pozycja, przepis } = wczytane;
  const danie = pozycja.wpis.plik;
  const przewiniecie = kontener.querySelector(".przepis") ? window.scrollY : 0;
  pokazPrzepis(kontener, przepis, {
    plik,
    plikGlowny: danie,
    tytul: pozycja.wpis.tytul,
    wersje: wersjePrzepisu(pozycja.wpis, plik),
    roznice: pozycja.wpis.plikZdrowszy ? wczytajRoznice(pozycja) : null,
    blokadaEkranu,
    minutnik,
    poDodaniuDoZakupow: wyczyscSzukanie,
    gotowanie: {
      wczytaj: () => gotowanieWersji(danie, plik),
      zmienPorcje(porcje) {
        if (gotowanieWersji(danie, plik)) gotowania.zmienPorcje(danie, porcje);
      },
      otworz(porcje) {
        const nowe = !gotowanieWersji(danie, plik);
        if (nowe) {
          gotowania.ustaw(danie, { plik, krok: 0, porcje });
          wyczyscSzukanie();
        }
        otworzGotowanie(plik);
        if (nowe) zapowiedzNiegasnacyEkran();
      },
    },
  });
  document.title = `${pozycja.wpis.tytul} – Przepisy`;
  window.scrollTo(0, przewiniecie);
}

// Bez zgody telefonu na blokadę nie ma dymka, żeby nie obiecywał na wyrost.
async function zapowiedzNiegasnacyEkran() {
  if (!blokadaEkranu.dostepna) return;
  if (await blokadaEkranu.ustawWymuszenie("gotowanie", true)) pokazDymek(DYMEK_GOTOWANIA);
}

// Pod gotowaniem w historii zawsze leży cały przepis, żeby „wstecz” telefonu do niego wracało.
function otworzGotowanie(plik) {
  // „Cofnij” po rezygnacji nadpisałoby gotowanie zaczęte od nowa.
  schowajCofnij();
  history.pushState({ poPrzepisie: true }, "", adresGotowania(plik));
  pokazEkran();
}

// Cofanie działa z opóźnieniem: podwójne dotknięcie nie może cofnąć o dwa ekrany.
let wraca = false;

function wrocDoPrzepisu() {
  if (wraca) return;
  wraca = true;
  history.back();
}

async function pokazEkranGotowania(sciezka) {
  const plik = `${sciezka}.md`;
  const wczytane = await przepisDoEkranu(plik, adresGotowania(plik));
  if (!wczytane) return;
  const { pozycja, przepis } = wczytane;
  const danie = pozycja.wpis.plik;
  const zapis = gotowanieWersji(danie, plik);
  // Zakończone albo wygasłe, np. „do przodu” w przeglądarce: nie zaczynamy od nowa bez pytania.
  if (!zapis) {
    location.replace(adresPrzepisu(plik));
    return;
  }
  // Wejście samym adresem, np. ✕ na liście zakupów: przepis trafia do historii pod gotowanie.
  if (!history.state?.poPrzepisie) {
    history.replaceState(null, "", adresPrzepisu(plik));
    history.pushState({ poPrzepisie: true }, "", adresGotowania(plik));
  }
  blokadaEkranu.ustawWymuszenie("gotowanie", true);
  pokazGotowanie(kontener, przepis, {
    plik,
    tytul: pozycja.wpis.tytul,
    krok: zapis.krok,
    porcje: zapis.porcje,
    blokadaEkranu,
    minutnik,
    zmienKrok: (krok) => gotowania.ustaw(danie, { plik, krok, porcje: zapis.porcje }),
    calyPrzepis: wrocDoPrzepisu,
    zrezygnuj() {
      przerwijGotowanie(danie, () => {
        if (location.hash === adresPrzepisu(plik)) otworzGotowanie(plik);
        else pokazEkran();
      });
      wrocDoPrzepisu();
    },
    zakoncz() {
      gotowania.usun(danie);
      wrocDoPrzepisu();
    },
  });
  document.title = `Gotujesz: ${pozycja.wpis.tytul} – Przepisy`;
}

let slownik = null;

async function wczytajSlownik() {
  slownik ??= pobierzTekst("SKLADNIKI.md")
    .then(czytajSlownik)
    .catch(() => ({ dzialy: [], wpisy: [] }));
  return slownik;
}

async function przepisyDoListy(lista) {
  const przepisy = new Map();
  for (const pozycja of kolekcja.filter(({ przepis }) => przepis)) {
    const naLiscie = lista.przepisy.find(({ plik }) => plik === pozycja.wpis.plik);
    const zdrowszy = naLiscie?.zdrowsza ? (await wczytajZdrowsza(pozycja)).przepis : null;
    przepisy.set(pozycja.wpis.plik, {
      przepis: pozycja.przepis,
      zdrowszy,
      tytul: pozycja.wpis.tytul,
      plikZdrowszy: pozycja.wpis.plikZdrowszy,
    });
  }
  return przepisy;
}

async function pokazZakupy() {
  const slownikZakupow = await wczytajSlownik();
  const przepisy = await przepisyDoListy(wczytajListe(localStorage));
  if (location.hash !== ADRES_ZAKUPOW) return;
  pokazListeZakupow(kontener, {
    przepisy,
    slownik: slownikZakupow,
    dopasuj: (nazwa) => dopasujSkladnik(slownikZakupow, nazwa),
    blokadaEkranu,
    minutnik,
    powrot: adresPowrotuZListy(poprzedniAdres),
    async doladuj(lista) {
      for (const [plik, wpis] of await przepisyDoListy(lista)) przepisy.set(plik, wpis);
    },
  });
  document.title = "Lista zakupów – Przepisy";
  window.scrollTo(0, 0);
}

function pokazEkran() {
  wraca = false;
  if (location.hash !== obecnyAdres) {
    poprzedniAdres = obecnyAdres;
    obecnyAdres = location.hash;
  }
  let trasa;
  try {
    trasa = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  } catch {
    // Zepsuty adres („#/%”) jak nieznana trasa: strona główna.
    trasa = "";
  }
  if (kontener.querySelector(".ekran-startowy")) przewiniecieStartu = window.scrollY;
  // Przed budową ekranu, żeby ☕ od razu pokazało wybór użytkownika.
  if (!trasa.startsWith("gotuj/")) blokadaEkranu.ustawWymuszenie("gotowanie", false);
  if (trasa.startsWith("przepis/")) {
    pokazEkranPrzepisu(trasa.slice("przepis/".length));
    return;
  }
  if (trasa.startsWith("gotuj/")) {
    pokazEkranGotowania(trasa.slice("gotuj/".length));
    return;
  }
  if (trasa === "zakupy") {
    pokazZakupy();
  } else {
    pokazStart();
  }
}

async function uruchom() {
  try {
    kolekcja = await wczytajKolekcje();
  } catch (blad) {
    pokazBlad(`Nie udało się wczytać spisu przepisów. ${blad.message}`);
    return;
  }
  window.addEventListener("hashchange", pokazEkran);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") blokadaEkranu.poPowrocie();
  });
  pokazEkran();
  minutnik.odswiez();
}

ustawMotywNaStart();
uruchom();
