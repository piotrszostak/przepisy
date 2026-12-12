const NAGLOWEK_DZIALU = /^## (.+)/;
const WIERSZ_TABELI = /^\s*\|(.*)\|\s*$/;
const KRESKI_TABELI = /^[\s|:-]+$/;
const NAGLOWEK_TABELI = "na liście";

function komorki(wiersz) {
  return wiersz.split("|").map((komorka) => komorka.trim());
}

function czytajWpis(wiersz, dzial) {
  const [naLiscie, emoji, frazy, wDomu] = komorki(wiersz);
  return {
    naLiscie,
    emoji,
    dzial,
    wDomu: (wDomu ?? "").toLowerCase() === "tak",
    frazy: (frazy ?? "")
      .split(",")
      .map((fraza) => fraza.trim())
      .filter(Boolean),
  };
}

export function czytajSlownik(md) {
  const dzialy = [];
  const wpisy = [];
  for (const linia of md.replace(/\r\n/g, "\n").split("\n")) {
    const naglowek = linia.match(NAGLOWEK_DZIALU);
    if (naglowek) {
      dzialy.push(naglowek[1].trim());
      continue;
    }
    const wiersz = linia.match(WIERSZ_TABELI);
    if (!wiersz || !dzialy.length || KRESKI_TABELI.test(wiersz[1])) continue;
    if (komorki(wiersz[1])[0].toLowerCase() === NAGLOWEK_TABELI) continue;
    wpisy.push(czytajWpis(wiersz[1], dzialy.at(-1)));
  }
  return { dzialy, wpisy };
}

function zawieraOdPoczatkuSlowa(tekst, fraza) {
  const wzor = fraza.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${wzor}`, "iu").test(tekst);
}

export function dopasujSkladnik(slownik, nazwa) {
  let najlepszy = null;
  let dlugosc = 0;
  for (const wpis of slownik.wpisy) {
    for (const fraza of wpis.frazy) {
      if (fraza.length > dlugosc && zawieraOdPoczatkuSlowa(nazwa, fraza)) {
        najlepszy = wpis;
        dlugosc = fraza.length;
      }
    }
  }
  return najlepszy;
}
