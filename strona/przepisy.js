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

// Grupa składników „### Wariant …” to wybór zamiast innych wariantów; reszta składników to baza.
const jestWariantem = (grupa) => grupa?.startsWith("Wariant ") ?? false;

export function warianty(przepis) {
  return [...new Set(przepis.skladniki.map(({ grupa }) => grupa).filter(jestWariantem))];
}

// Nieznany albo brakujący wybór liczy się jak pierwszy wariant.
export function skladnikiWariantu(przepis, wariant) {
  const wszystkie = warianty(przepis);
  const wybrany = wszystkie.includes(wariant) ? wariant : wszystkie[0];
  return przepis.skladniki.filter(({ grupa }) => !jestWariantem(grupa) || grupa === wybrany);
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

// Na kafelku trudność odnosi się do przepisu („przepis łatwy”), w metryczce – do trudności („trudność łatwa”).
const TRUDNOSC_NA_KAFELKU = { łatwa: "łatwy", średnia: "średni", trudna: "trudny" };

export function krotkaMetryczka(metryczka) {
  if (!metryczka) return null;
  const czesci = metryczka.split("·").map((czesc) => czesc.trim());
  const czas = czesci.find((czesc) => czesc.startsWith("ok. "))?.replace(/\s*\(.*\)$/, "");
  const trudnoscWMetryczce = czesci
    .find((czesc) => czesc.startsWith("trudność "))
    ?.slice("trudność ".length);
  const trudnosc = TRUDNOSC_NA_KAFELKU[trudnoscWMetryczce] ?? trudnoscWMetryczce;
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

const SLOWA_PORCJI = [
  ["sztuka", "sztuki", "sztuk"],
  ["kawałek", "kawałki", "kawałków"],
  ["porcja", "porcje", "porcji"],
];

const ZNAK_ULAMKA = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

const ZAOKRAGLENIE = {
  g: 1,
  ml: 1,
  cm: 1,
  kg: 0.1,
  l: 0.1,
  łyżka: 0.25,
  łyżeczka: 0.25,
  szczypta: 1,
  ząbek: 1,
  plaster: 1,
  gałązka: 1,
  puszka: 1,
  opakowanie: 0.5,
  szklanka: 0.25,
  kostka: 0.5,
  pęczek: 0.5,
  garść: 0.5,
};
const ZAOKRAGLENIE_BEZ_JEDNOSTKI = 1;
// Kupuje się całe puszki, więc dopisek w nawiasie („(400 g)”) liczy się od zaokrąglonej liczby puszek.
const JEDNOSTKI_CALE = new Set(["puszka"]);
const JEDNOSTKI_DZIESIETNE = new Set(["kg", "l"]);

const ILOSC_Z_JEDNOSTKA = String.raw`(${LICZBA})(?:(\s*[–-]\s*)(${LICZBA}))?(?!\d|[.,]\d|[¼½¾⅓⅔]|\s*[°%])(?:(\s+)(\p{L}+))?`;
const ILOSC_NA_POCZATKU = new RegExp(String.raw`^(ok\.\s+)?${ILOSC_Z_JEDNOSTKA}(?=\s|$)`, "u");
const ILOSC_W_DOPISKU = new RegExp(String.raw`(?<![\p{L}\d])${ILOSC_Z_JEDNOSTKA}`, "gu");
const DOPISEK_W_NAWIASIE = /(?<!\])\(([^)]*)\)/g;

function indeksOdmiany(liczba) {
  if (!Number.isInteger(liczba)) return 1;
  if (liczba === 1) return 0;
  const jednosci = liczba % 10;
  const dziesiatki = liczba % 100;
  return jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14) ? 1 : 2;
}

export function porcjeZMetryczki(metryczka) {
  const dopasowanie = metryczka
    ?.split("·")[0]
    .trim()
    .match(/^(\d+)\s+(\p{L}+)/u);
  if (!dopasowanie) return null;
  const slowa = SLOWA_PORCJI.find((odmiany) => odmiany.includes(dopasowanie[2]));
  return slowa ? { liczba: Number(dopasowanie[1]), slowa } : null;
}

export function opisPorcji(liczba, slowa) {
  return `${liczba} ${slowa[indeksOdmiany(liczba)]}`;
}

function zaokraglij(
  wartosc,
  jednostka,
  krok = ZAOKRAGLENIE[jednostka] ?? ZAOKRAGLENIE_BEZ_JEDNOSTKI,
) {
  const zaokraglona = Math.max(krok, Math.round(wartosc / krok) * krok);
  return Number(zaokraglona.toFixed(2));
}

function zapiszLiczbe(liczba, jednostka) {
  if (Number.isInteger(liczba)) return String(liczba);
  const calosc = Math.floor(liczba);
  const znak = ZNAK_ULAMKA[liczba - calosc];
  if (znak && !JEDNOSTKI_DZIESIETNE.has(jednostka)) return `${calosc || ""}${znak}`;
  return String(liczba).replace(".", ",");
}

const WIEKSZA_JEDNOSTKA = { g: "kg", ml: "l" };

// Ilość na liście zakupów: sztuki w górę (kupujemy z zapasem), 1000 g i więcej w kg.
export function opisIlosci(liczba, jednostka) {
  if (!jednostka) return String(Math.max(1, Math.ceil(liczba - 1e-9)));
  const wieksza = WIEKSZA_JEDNOSTKA[jednostka];
  if (wieksza && liczba >= 1000) {
    return `${zapiszLiczbe(Math.round(liczba / 100) / 10, wieksza)} ${wieksza}`;
  }
  const zaokraglona = zaokraglij(liczba, jednostka);
  const odmiany = JEDNOSTKI[jednostka];
  return `${zapiszLiczbe(zaokraglona, jednostka)} ${odmiany[odmiany.length === 1 ? 0 : indeksOdmiany(zaokraglona)]}`;
}

function odmienJednostke(slowo, jednostka, liczba, jestZakres) {
  const odmiany = JEDNOSTKI[jednostka];
  if (odmiany.length === 1) return slowo;
  // „½–1 łyżeczki”: zakres kończący się na 1 odmieniamy jak ułamek.
  return odmiany[jestZakres && liczba === 1 ? 1 : indeksOdmiany(liczba)];
}

// Słowa w nazwach składników liczonych w sztukach: [1, 2–4, 5+, ułamek].
// Nowy składnik w sztukach wymaga wpisu – pilnuje tego test na przepisach z repozytorium.
const ODMIANY_NAZW = [
  ["jajko", "jajka", "jajek", "jajka"],
  ["cebula", "cebule", "cebul", "cebuli"],
  ["średnia", "średnie", "średnich", "średniej"],
  ["cytryna", "cytryny", "cytryn", "cytryny"],
  ["limonka", "limonki", "limonek", "limonki"],
];

const ODMIANA_SLOWA = new Map(
  ODMIANY_NAZW.flatMap((odmiany) => odmiany.map((forma) => [forma, odmiany])),
);

export function maOdmiane(slowo) {
  return ODMIANA_SLOWA.has(slowo);
}

function odmienNazwe(nazwa, liczba, jestZakres) {
  const indeks = !Number.isInteger(liczba)
    ? 3
    : jestZakres && liczba === 1
      ? 1
      : indeksOdmiany(liczba);
  const slowa = nazwa.split(" ");
  for (let i = 0; i < slowa.length; i++) {
    if (slowa[i] === "") continue;
    const odmiany = ODMIANA_SLOWA.get(slowa[i]);
    if (!odmiany) break;
    slowa[i] = odmiany[indeks];
  }
  return slowa.join(" ");
}

function przeliczIlosc(mnoznik, jednostkaDomyslna, [, od, separator, do_, odstep, slowo]) {
  const jednostkaSlowa = slowo ? (FORMA_PODSTAWOWA.get(slowo) ?? null) : null;
  const jednostka = jednostkaSlowa ?? jednostkaDomyslna;
  // Bez jednostki do całych, chyba że przepis podaje ułamek („½ limonki”) – wtedy do ½.
  const krok = jednostka || Number.isInteger(naLiczbe(od)) ? undefined : 0.5;
  const nowaOd = zaokraglij(naLiczbe(od) * mnoznik, jednostka, krok);
  const nowaDo = do_ ? zaokraglij(naLiczbe(do_) * mnoznik, jednostka, krok) : null;
  const jestZakres = nowaDo !== null && nowaDo !== nowaOd;
  const liczby = jestZakres
    ? `${zapiszLiczbe(nowaOd, jednostka)}${separator}${zapiszLiczbe(nowaDo, jednostka)}`
    : zapiszLiczbe(nowaOd, jednostka);
  const liczba = nowaDo ?? nowaOd;
  const odmienionaNazwa = Boolean(slowo && !jednostkaSlowa && maOdmiane(slowo));
  let poLiczbie = "";
  if (jednostkaSlowa)
    poLiczbie = odstep + odmienJednostke(slowo, jednostkaSlowa, liczba, jestZakres);
  else if (odmienionaNazwa) poLiczbie = odstep + odmienNazwe(slowo, liczba, jestZakres);
  else if (slowo) poLiczbie = odstep + slowo;
  return {
    tekst: liczby + poLiczbie,
    jednostka: jednostkaSlowa,
    liczba,
    jestZakres,
    odmienionaNazwa,
  };
}

function przeliczDopisek(dopisek, mnoznik, jednostkaLinii) {
  return dopisek.replace(
    ILOSC_W_DOPISKU,
    (...dopasowanie) => przeliczIlosc(mnoznik, jednostkaLinii, dopasowanie).tekst,
  );
}

export function przeliczSkladnik(tekstLinii, mnoznik) {
  if (mnoznik === 1) return tekstLinii;
  // „600 g mąki + trochę do podsypania”: przeliczana część przed „+”, jak na liście zakupów.
  const plus = tekstLinii.indexOf(" + ");
  const nawias = tekstLinii.search(/\(/);
  if (plus > 0 && (nawias < 0 || plus < nawias)) {
    return przeliczSkladnik(tekstLinii.slice(0, plus), mnoznik) + tekstLinii.slice(plus);
  }
  const skladnik = czytajSkladnik(tekstLinii);
  if (!skladnik.rozpoznana || skladnik.ilosc === null) return tekstLinii;
  const dopasowanie = skladnik.tekst.match(ILOSC_NA_POCZATKU);
  if (!dopasowanie) return tekstLinii;
  const [poczatek, ok = ""] = dopasowanie;
  const ilosc = przeliczIlosc(mnoznik, null, [poczatek, ...dopasowanie.slice(2)]);
  const nazwa = skladnik.tekst.slice(poczatek.length);
  const mnoznikDopiskow = JEDNOSTKI_CALE.has(ilosc.jednostka)
    ? ilosc.liczba / naLiczbe(dopasowanie[2])
    : mnoznik;
  const reszta = (
    ilosc.odmienionaNazwa ? odmienNazwe(nazwa, ilosc.liczba, ilosc.jestZakres) : nazwa
  ).replace(
    DOPISEK_W_NAWIASIE,
    (_, dopisek) => `(${przeliczDopisek(dopisek, mnoznikDopiskow, ilosc.jednostka)})`,
  );
  return ok + ilosc.tekst + reszta;
}

// Id nagłówka jak na GitHubie (github-slugger): odnośniki „#…” w plikach .md działają tak samo na stronie.
export function idNaglowka(tekst) {
  return tekst
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");
}

export function idNaglowkow(teksty, zajete = []) {
  const uzyte = new Set(zajete);
  return teksty.map((tekst) => {
    const podstawa = idNaglowka(tekst);
    let id = podstawa;
    for (let numer = 1; uzyte.has(id); numer++) id = `${podstawa}-${numer}`;
    uzyte.add(id);
    return id;
  });
}
