// Lista zakupów: wybrane przepisy z porcjami i wersją, odhaczone pozycje i dopisane rzeczy.
// Zapis w przeglądarce: { wersja: 1, przepisy: [{ plik, porcje, zdrowsza, wariant? }], odhaczone: [klucz], dopisane: [tekst] }.
// „wariant” (nazwa grupy „Wariant …”) jest tylko przy przepisach, w których go wybrano.
// „plik” to zawsze plik zwykłej wersji ze spisu; klucz pozycji to jej nazwa na liście.

import { czytajSkladnik, opisIlosci, porcjeZMetryczki, skladnikiWariantu } from "./przepisy.js";

const KLUCZ = "przepisy:lista";
const INNE = "Inne";
const ZNAK_BRAKU = "🥄";
// Gramy i mililitry pierwsze: „olej: 50 ml + 1 łyżka”.
const JEDNOSTKI_WAGI = new Set(["g", "ml"]);
const PRZELICZNIK = { kg: ["g", 1000], l: ["ml", 1000] };

const OPCJONALNIE = /(?<!\p{L})opcjonalnie(?!\p{L})/iu;

export function pustaLista() {
  return { wersja: 1, przepisy: [], odhaczone: [], dopisane: [] };
}

const tylkoTeksty = (wartosc) =>
  Array.isArray(wartosc) ? wartosc.filter((tekst) => typeof tekst === "string") : [];

export function wczytajListe(magazyn) {
  let zapis;
  try {
    zapis = JSON.parse(magazyn.getItem(KLUCZ));
  } catch {
    return pustaLista();
  }
  if (!zapis || !Array.isArray(zapis.przepisy)) return pustaLista();
  return {
    wersja: 1,
    przepisy: zapis.przepisy
      .filter((wpis) => typeof wpis?.plik === "string")
      .map(({ plik, porcje, zdrowsza, wariant }) => ({
        plik,
        porcje: Number.isInteger(porcje) && porcje > 0 ? porcje : 1,
        zdrowsza: zdrowsza === true,
        ...(typeof wariant === "string" ? { wariant } : {}),
      })),
    odhaczone: tylkoTeksty(zapis.odhaczone),
    dopisane: tylkoTeksty(zapis.dopisane),
  };
}

export function zapiszListe(magazyn, lista) {
  try {
    magazyn.setItem(KLUCZ, JSON.stringify(lista));
  } catch {
    // Pełna albo zablokowana pamięć: lista działa do odświeżenia strony.
  }
}

function zmienPrzepis(lista, plik, zmiana) {
  return {
    ...lista,
    przepisy: lista.przepisy.map((wpis) =>
      wpis.plik === plik ? { ...wpis, ...zmiana(wpis) } : wpis,
    ),
  };
}

// Z ekranu przepisu: dodaje albo zastępuje porcje i wersję, przepis zostaje na swoim miejscu.
export function ustawPrzepis(lista, plik, porcje, zdrowsza = false) {
  if (wpisPrzepisu(lista, plik)) return zmienPrzepis(lista, plik, () => ({ porcje, zdrowsza }));
  return { ...lista, przepisy: [...lista.przepisy, { plik, porcje, zdrowsza }] };
}

export function wpisPrzepisu(lista, plik) {
  return lista.przepisy.find((wpis) => wpis.plik === plik) ?? null;
}

export function zmienPorcje(lista, plik, porcje) {
  return zmienPrzepis(lista, plik, () => ({ porcje: Math.max(1, porcje) }));
}

export function zmienWersje(lista, plik, zdrowsza) {
  return zmienPrzepis(lista, plik, () => ({ zdrowsza }));
}

export function zmienWariant(lista, plik, wariant) {
  return zmienPrzepis(lista, plik, () => ({ wariant }));
}

export function usunPrzepis(lista, plik) {
  return { ...lista, przepisy: lista.przepisy.filter((wpis) => wpis.plik !== plik) };
}

export function przelaczOdhaczenie(lista, klucz) {
  const odhaczone = lista.odhaczone.includes(klucz)
    ? lista.odhaczone.filter((inny) => inny !== klucz)
    : [...lista.odhaczone, klucz];
  return { ...lista, odhaczone };
}

export function dopisz(lista, tekst) {
  const czysty = tekst.trim();
  if (!czysty || lista.dopisane.includes(czysty)) return lista;
  return { ...lista, dopisane: [...lista.dopisane, czysty] };
}

// Ilość do kupienia: górny koniec zakresu; z linii z „+” tylko pierwsza część („120 ml mleka”).
function iloscDoKupienia(skladnik) {
  const zrodlo = skladnik.rozpoznana ? skladnik : czytajSkladnik(skladnik.nazwa.split(" + ")[0]);
  const ilosc = zrodlo.iloscDo ?? zrodlo.ilosc;
  if (ilosc === null || ilosc === undefined) return null;
  const [jednostka, mnoznik] = PRZELICZNIK[zrodlo.jednostka] ?? [zrodlo.jednostka, 1];
  return { liczba: ilosc * mnoznik, jednostka };
}

function zbierzPozycje(lista, przepisy, dopasuj) {
  const pozycje = new Map();
  let policzone = 0;
  for (const { plik, porcje, zdrowsza, wariant } of lista.przepisy) {
    const wpis = przepisy.get(plik);
    const przepis = zdrowsza && wpis?.zdrowszy ? wpis.zdrowszy : wpis?.przepis;
    if (!przepis) continue;
    policzone++;
    const mnoznik = porcje / (porcjeZMetryczki(przepis.metryczka)?.liczba ?? 1);
    for (const skladnik of skladnikiWariantu(przepis, wariant)) {
      const zeSlownika = dopasuj(skladnik.nazwa);
      const nazwa = zeSlownika?.naLiscie ?? skladnik.nazwa;
      if (!pozycje.has(nazwa)) {
        pozycje.set(nazwa, {
          nazwa,
          emoji: zeSlownika?.emoji ?? ZNAK_BRAKU,
          dzial: zeSlownika?.dzial ?? INNE,
          wDomu: zeSlownika?.wDomu ?? false,
          opcjonalna: true,
          przepisy: new Set(),
          sumy: new Map(),
        });
      }
      const pozycja = pozycje.get(nazwa);
      pozycja.przepisy.add(wpis.tytul);
      // Wystarczy jeden przepis, w którym składnik jest wymagany.
      if (!OPCJONALNIE.test(skladnik.dopisek ?? "")) pozycja.opcjonalna = false;
      const ilosc = iloscDoKupienia(skladnik);
      if (ilosc) {
        const { sumy } = pozycja;
        sumy.set(ilosc.jednostka, (sumy.get(ilosc.jednostka) ?? 0) + ilosc.liczba * mnoznik);
      }
    }
  }
  // Przy jednym przepisie wiadomo, skąd jest składnik.
  return [...pozycje.values()].map((pozycja) => ({
    ...pozycja,
    zPrzepisow: policzone > 1 ? [...pozycja.przepisy] : [],
  }));
}

function naPozycje({ nazwa, emoji, opcjonalna, zPrzepisow, sumy }, odhaczone) {
  const ilosc = [...sumy]
    .toSorted(([a], [b]) => Number(!JEDNOSTKI_WAGI.has(a)) - Number(!JEDNOSTKI_WAGI.has(b)))
    .map(([jednostka, liczba]) => opisIlosci(liczba, jednostka))
    .join(" + ");
  return {
    klucz: nazwa,
    nazwa,
    emoji,
    ilosc,
    opcjonalna,
    zPrzepisow,
    odhaczona: odhaczone.has(nazwa),
  };
}

const odhaczoneNaDol = (pozycje) =>
  pozycje.toSorted((a, b) => Number(a.odhaczona) - Number(b.odhaczona));

export function zlozListe(lista, przepisy, dopasuj, kolejnoscDzialow = []) {
  const odhaczone = new Set(lista.odhaczone);
  const zebrane = zbierzPozycje(lista, przepisy, dopasuj);
  const dzialy = new Map();
  for (const pozycja of zebrane.filter(({ wDomu }) => !wDomu)) {
    if (!dzialy.has(pozycja.dzial)) dzialy.set(pozycja.dzial, []);
    dzialy.get(pozycja.dzial).push(naPozycje(pozycja, odhaczone));
  }
  if (lista.dopisane.length && !dzialy.has(INNE)) dzialy.set(INNE, []);
  for (const tekst of lista.dopisane) {
    const klucz = `dopisane:${tekst}`;
    dzialy
      .get(INNE)
      .push({ klucz, nazwa: tekst, emoji: ZNAK_BRAKU, ilosc: "", odhaczona: odhaczone.has(klucz) });
  }

  const pozycjaDzialu = (nazwa) => {
    if (nazwa === INNE) return Infinity;
    const miejsce = kolejnoscDzialow.indexOf(nazwa);
    return miejsce < 0 ? kolejnoscDzialow.length : miejsce;
  };
  const nazwyDzialow = [...dzialy.keys()].toSorted((a, b) => pozycjaDzialu(a) - pozycjaDzialu(b));

  return {
    dzialy: nazwyDzialow.map((nazwa) => ({ nazwa, pozycje: odhaczoneNaDol(dzialy.get(nazwa)) })),
    wDomu: odhaczoneNaDol(
      zebrane.filter(({ wDomu }) => wDomu).map((pozycja) => naPozycje(pozycja, odhaczone)),
    ),
  };
}
