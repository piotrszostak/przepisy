const ULAMKI = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

const JEDNOSTKI = {
  g: ["g"],
  kg: ["kg"],
  ml: ["ml"],
  l: ["l"],
  cm: ["cm"],
  łyżka: ["łyżka", "łyżki", "łyżek", "łyżkę"],
  łyżeczka: ["łyżeczka", "łyżeczki", "łyżeczek", "łyżeczkę"],
  szczypta: ["szczypta", "szczypty", "szczypt", "szczyptę"],
  ząbek: ["ząbek", "ząbki", "ząbków"],
  puszka: ["puszka", "puszki", "puszek", "puszkę"],
  opakowanie: ["opakowanie", "opakowania", "opakowań"],
  garść: ["garść", "garście", "garści"],
  szklanka: ["szklanka", "szklanki", "szklanek", "szklankę"],
  plaster: ["plaster", "plastry", "plastrów"],
  pęczek: ["pęczek", "pęczki", "pęczków"],
  gałązka: ["gałązka", "gałązki", "gałązek"],
  kostka: ["kostka", "kostki", "kostek", "kostkę"],
};

const FORMA_PODSTAWOWA = new Map(
  Object.entries(JEDNOSTKI).flatMap(([podstawowa, odmiany]) =>
    odmiany.map((odmiana) => [odmiana, podstawowa]),
  ),
);

const LICZBA = String.raw`(?:\d+(?:[.,]\d+)?[¼½¾⅓⅔]?|[¼½¾⅓⅔])`;
const ILOSC = new RegExp(String.raw`^(?:ok\.\s+)?(${LICZBA})(?:\s*[–-]\s*(${LICZBA}))?(?=\s|$)\s*`);
const KURSYWA_Z_NAWIASEM = /\*\(([^)]*)\)\*/g;
const NAWIAS = /\(([^)]*)\)/g;
const LINK = /\[([^\]]*)\]\(([^)]*)\)/g;

function naLiczbe(zapis) {
  const ulamek = ULAMKI[zapis.at(-1)] ?? 0;
  const calosc = ulamek ? zapis.slice(0, -1) : zapis;
  return (calosc ? Number(calosc.replace(",", ".")) : 0) + ulamek;
}

function wydzielDopiski(linia) {
  const kursywy = [...linia.matchAll(KURSYWA_Z_NAWIASEM)].map((dopasowanie) => dopasowanie[1]);
  const bezKursyw = linia.replace(KURSYWA_Z_NAWIASEM, " ");
  const nawiasy = [...bezKursyw.matchAll(NAWIAS)].map((dopasowanie) => dopasowanie[1]);
  const reszta = bezKursyw.replace(NAWIAS, " ").replace(/\s+/g, " ").trim();
  const dopiski = [...nawiasy, ...kursywy].map((dopisek) => dopisek.trim());
  return { reszta, dopisek: dopiski.length ? dopiski.join(" · ") : null };
}

function rozlozIlosc(reszta) {
  const dopasowanie = reszta.match(ILOSC);
  if (!dopasowanie) return { ilosc: null, iloscDo: null, jednostka: null, nazwa: reszta };
  const poIlosci = reszta.slice(dopasowanie[0].length);
  const [pierwszeSlowo, ...dalej] = poIlosci.split(" ");
  const jednostka = FORMA_PODSTAWOWA.get(pierwszeSlowo) ?? null;
  return {
    ilosc: naLiczbe(dopasowanie[1]),
    iloscDo: dopasowanie[2] ? naLiczbe(dopasowanie[2]) : null,
    jednostka,
    nazwa: jednostka ? dalej.join(" ") : poIlosci,
  };
}

export function czytajSkladnik(linia) {
  const tekst = linia.trim();
  const { reszta, dopisek } = wydzielDopiski(tekst);
  if (reszta.includes("+")) {
    return {
      tekst,
      ilosc: null,
      iloscDo: null,
      jednostka: null,
      nazwa: reszta,
      dopisek,
      rozpoznana: false,
    };
  }
  const czesci = rozlozIlosc(reszta);
  return { tekst, ...czesci, dopisek, rozpoznana: czesci.nazwa !== "" };
}

function sciezkaOdGlownegoFolderu(sciezka, plik) {
  if (/^[a-z]+:|^\//i.test(sciezka)) return sciezka;
  const wynik = plik.split("/").slice(0, -1);
  for (const czesc of sciezka.split("/")) {
    if (czesc === "..") wynik.pop();
    else if (czesc !== ".") wynik.push(czesc);
  }
  return wynik.join("/");
}

function podzielNaSekcje(linie) {
  const sekcje = [];
  for (const linia of linie) {
    const naglowek = linia.match(/^## (.+)/);
    if (naglowek) sekcje.push({ tytul: naglowek[1].trim(), linie: [] });
    else sekcje.at(-1).linie.push(linia);
  }
  const ostatnia = sekcje.at(-1);
  const kreska = ostatnia ? ostatnia.linie.findLastIndex((linia) => linia.trim() === "---") : -1;
  if (kreska >= 0) {
    sekcje.push({ tytul: "Źródło", linie: ostatnia.linie.slice(kreska + 1) });
    ostatnia.linie = ostatnia.linie.slice(0, kreska);
  }
  return sekcje.map(({ tytul, linie: tresc }) => ({ tytul, md: tresc.join("\n").trim() }));
}

function akapity(linie) {
  return linie
    .join("\n")
    .split(/\n\s*\n/)
    .map((akapit) => akapit.trim())
    .filter(Boolean);
}

function czytajNaglowek(linie, plik) {
  const naglowek = { tytul: null, obraz: null, obrazAlt: null, podpisMd: null, metryczka: null };
  const opis = [];
  for (const akapit of akapity(linie)) {
    const tytul = akapit.match(/^# (.+)/);
    const obraz = akapit.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*(?:\n(.*))?$/);
    const metryczka = akapit.match(/^\*\*(.+)\*\*$/);
    if (tytul) naglowek.tytul = tytul[1].trim();
    else if (obraz) {
      naglowek.obrazAlt = obraz[1];
      naglowek.obraz = sciezkaOdGlownegoFolderu(obraz[2], plik);
      naglowek.podpisMd = /^\*[^*].*\*$/.test(obraz[3]?.trim() ?? "") ? obraz[3].trim() : null;
    } else if (metryczka) naglowek.metryczka = metryczka[1].trim();
    else if (!/\]\([^)]*\.md\)/.test(akapit)) opis.push(akapit);
  }
  return { ...naglowek, opisMd: opis.length ? opis.join("\n\n") : null };
}

function czytajSkladniki(md) {
  const skladniki = [];
  let grupa = null;
  for (const linia of md.split("\n")) {
    const podnaglowek = linia.match(/^### (.+)/);
    const pozycja = linia.match(/^\s*- \[[ xX]\] (.+)/);
    if (podnaglowek) grupa = podnaglowek[1].trim();
    else if (pozycja) skladniki.push({ ...czytajSkladnik(pozycja[1]), grupa });
  }
  return skladniki;
}

export function czytajPrzepis(md, plik) {
  const linie = md.replace(/\r\n/g, "\n").split("\n");
  const pierwszaSekcja = linie.findIndex((linia) => linia.startsWith("## "));
  const koniecNaglowka = pierwszaSekcja < 0 ? linie.length : pierwszaSekcja;
  const sekcje = podzielNaSekcje(linie.slice(koniecNaglowka));
  const skladnikiMd = sekcje.find((sekcja) => sekcja.tytul === "Składniki")?.md ?? "";
  return {
    ...czytajNaglowek(linie.slice(0, koniecNaglowka), plik),
    sekcje,
    skladniki: czytajSkladniki(skladnikiMd),
  };
}

export function krotkaMetryczka(metryczka) {
  if (!metryczka) return null;
  const czesci = metryczka.split("·").map((czesc) => czesc.trim());
  const czas = czesci.find((czesc) => czesc.startsWith("ok. "))?.replace(/\s*\(.*\)$/, "");
  const trudnosc = czesci.find((czesc) => czesc.startsWith("trudność "))?.slice("trudność ".length);
  const krotka = [czas, trudnosc].filter(Boolean);
  return krotka.length ? krotka.join(" · ") : null;
}

export function nierozpoznaneSkladniki(md) {
  return czytajPrzepis(md, "")
    .skladniki.filter((skladnik) => !skladnik.rozpoznana)
    .map((skladnik) => skladnik.tekst);
}

export function czytajSpis(readmeMd) {
  const linie = readmeMd.replace(/\r\n/g, "\n").split("\n");
  const start = linie.findIndex((linia) => /^## Spis przepisów\s*$/.test(linia));
  if (start < 0) return [];
  const spis = [];
  let kategoria = null;
  for (const linia of linie.slice(start + 1)) {
    if (linia.startsWith("## ")) break;
    const podnaglowek = linia.match(/^### (.+)/);
    if (podnaglowek) kategoria = podnaglowek[1].trim();
    else if (linia.startsWith("- ")) {
      const [glowny, zdrowszy] = [...linia.matchAll(LINK)];
      if (glowny) {
        spis.push({
          kategoria,
          tytul: glowny[1],
          plik: glowny[2],
          plikZdrowszy: zdrowszy?.[2] ?? null,
        });
      }
    }
  }
  return spis;
}
