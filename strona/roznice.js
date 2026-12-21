// Różnice w składnikach między zwykłą a zdrowszą wersją przepisu, zawsze w stronę „zwykła → zdrowsza”.

import { czytajIlosci, czytajSkladnik, przeliczSkladnik, zapiszIlosc } from "./przepisy.js";

function czytajPozycje(przepis, dopasuj, mnoznik) {
  return przepis.skladniki.map(({ tekst, nazwa }) => {
    // Z przeliczonej linii, żeby ilości były te same co na liście składników.
    const przeliczona = przeliczSkladnik(tekst, mnoznik);
    return {
      nazwa: dopasuj(nazwa)?.naLiscie ?? nazwa,
      ilosci: czytajIlosci(przeliczona),
      bezLiczby: czytajSkladnik(przeliczona).nazwa.match(/^szczypta(?=\s)/)?.[0] ?? "",
    };
  });
}

const zapiszGlowna = ({ ilosci, bezLiczby }) =>
  ilosci.length ? zapiszIlosc(ilosci[0]) : bezLiczby;

// „1 łyżka (ok. 12 g)” i „1 łyżeczka (ok. 5 g)” porównujemy w gramach, bo tę miarę mają obie.
function wspolnaMiara(zwykla, zdrowsza) {
  for (const a of zwykla.ilosci) {
    const b = zdrowsza.ilosci.find(({ jednostka }) => jednostka === a.jednostka);
    if (b) return { a, b };
  }
  return null;
}

function porownajIlosci(zwykla, zdrowsza) {
  const miara = wspolnaMiara(zwykla, zdrowsza);
  if (!miara) {
    const [przed, po] = [zapiszGlowna(zwykla), zapiszGlowna(zdrowsza)];
    return { rowne: przed === po, przed, przedKrotko: przed, po };
  }
  const { a, b } = miara;
  return {
    rowne: a.ilosc === b.ilosc && a.iloscDo === b.iloscDo,
    przed: zapiszIlosc(a),
    przedKrotko: zapiszIlosc(a, { zJednostka: false }),
    po: zapiszIlosc(b),
  };
}

// „Mleko kokosowe” → „Mleko kokosowe light”: zostaje samo „light”.
function bezWspolnegoPoczatku(nazwa, poprzednia) {
  const slowa = nazwa.split(" ");
  const poprzednie = poprzednia.split(" ");
  const inne = slowa.findIndex((slowo, i) => slowo !== poprzednie[i]);
  return inne < 0 ? nazwa : slowa.slice(inne).join(" ");
}

function opiszZmiane(zwykla, zdrowsza) {
  const { rowne, przed, przedKrotko, po } = porownajIlosci(zwykla, zdrowsza);
  if (zwykla.nazwa === zdrowsza.nazwa) {
    return rowne ? null : `${przedKrotko || "bez miary"} → ${po || "bez miary"}`;
  }
  const rodzaj = bezWspolnegoPoczatku(zdrowsza.nazwa, zwykla.nazwa);
  return rowne ? `→ ${rodzaj}` : `${przed} → ${rodzaj} ${po}`.trim();
}

const pierwszeSlowo = ({ nazwa }) => nazwa.split(" ")[0];

// Lista { rodzaj: "nowy" | "zmiana" | "znika", nazwa, opis }: najpierw nowe, na końcu usunięte.
export function policzRoznice(zwykly, zdrowszy, dopasuj, mnoznik = 1) {
  const zwykle = czytajPozycje(zwykly, dopasuj, mnoznik);
  const zdrowsze = czytajPozycje(zdrowszy, dopasuj, mnoznik);
  const pary = new Map();
  // Najpierw te same składniki, dopiero z reszty zamiany rodzaju („Ryż” → „Ryż brązowy”).
  for (const cecha of [({ nazwa }) => nazwa, pierwszeSlowo]) {
    for (const zdrowsza of zdrowsze.filter((pozycja) => !pary.has(pozycja))) {
      const miejsce = zwykle.findIndex((zwykla) => cecha(zwykla) === cecha(zdrowsza));
      if (miejsce >= 0) pary.set(zdrowsza, ...zwykle.splice(miejsce, 1));
    }
  }
  const nowe = zdrowsze
    .filter((pozycja) => !pary.has(pozycja))
    .map((pozycja) => ({ rodzaj: "nowy", nazwa: pozycja.nazwa, opis: zapiszGlowna(pozycja) }));
  const zmiany = zdrowsze
    .filter((pozycja) => pary.has(pozycja))
    .map((pozycja) => ({
      rodzaj: "zmiana",
      nazwa: pary.get(pozycja).nazwa,
      opis: opiszZmiane(pary.get(pozycja), pozycja),
    }))
    .filter(({ opis }) => opis !== null);
  const usuniete = zwykle.map((pozycja) => ({
    rodzaj: "znika",
    nazwa: pozycja.nazwa,
    opis: zapiszGlowna(pozycja),
  }));
  return [...nowe, ...zmiany, ...usuniete];
}
