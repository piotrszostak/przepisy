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

function szukajOdPoczatkuSlowa(tekst, fraza) {
  const wzor = fraza.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return tekst.match(new RegExp(`(?<![\\p{L}\\p{N}])${wzor}`, "iu"))?.[0] ?? null;
}

// „kakao bez cukru” to nie cukier: to, co po „bez” (do przecinka albo „+”), nie wskazuje składnika.
const PO_BEZ = /(?<!\p{L})bez\s[^,+]*/giu;

// Najdłuższa pasująca fraza: wpis słownika i tekst, który w nazwie do niej pasuje.
export function znajdzFraze(slownik, nazwa) {
  const szukana = nazwa.replace(PO_BEZ, " ");
  let najlepsza = null;
  for (const wpis of slownik.wpisy) {
    for (const fraza of wpis.frazy) {
      if (fraza.length <= (najlepsza?.tekst.length ?? 0)) continue;
      const tekst = szukajOdPoczatkuSlowa(szukana, fraza);
      if (tekst) najlepsza = { wpis, tekst };
    }
  }
  return najlepsza;
}

export function dopasujSkladnik(slownik, nazwa) {
  return znajdzFraze(slownik, nazwa)?.wpis ?? null;
}
