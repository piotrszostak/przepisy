import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  czytajSpis,
  czytajPrzepis,
  czytajSkladnik,
  krotkaMetryczka,
  nierozpoznaneSkladniki,
  ulozAlfabetycznie,
} from "../strona/przepisy.js";
import { plikiPrzepisow } from "./pliki-przepisow.js";

const czytajPlik = (sciezka) => readFileSync(sciezka, "utf8");

test("czytajSkladnik: gramy i nazwa", () => {
  assert.deepEqual(czytajSkladnik("40 g świeżych drożdży"), {
    tekst: "40 g świeżych drożdży",
    ilosc: 40,
    iloscDo: null,
    jednostka: "g",
    nazwa: "świeżych drożdży",
    dopisek: null,
    rozpoznana: true,
  });
});

test("czytajSkladnik: ułamki i liczby mieszane", () => {
  assert.equal(czytajSkladnik("½ łyżeczki cukru").ilosc, 0.5);
  assert.equal(czytajSkladnik("¼ łyżeczki garam masali").ilosc, 0.25);
  assert.equal(czytajSkladnik("1¼ łyżeczki soli").ilosc, 1.25);
  assert.equal(czytajSkladnik("1,5 kg mąki").ilosc, 1.5);
});

test("czytajSkladnik: zakres z przecinkiem dziesiętnym i kursywą z plusem w środku", () => {
  const skladnik = czytajSkladnik("2–2,5 łyżeczki soli *(1½–2 do ciasta + ½–1 do masła)*");
  assert.equal(skladnik.ilosc, 2);
  assert.equal(skladnik.iloscDo, 2.5);
  assert.equal(skladnik.jednostka, "łyżeczka");
  assert.equal(skladnik.nazwa, "soli");
  assert.equal(skladnik.dopisek, "1½–2 do ciasta + ½–1 do masła");
  assert.equal(skladnik.rozpoznana, true);
});

test("czytajSkladnik: zakresy w gramach i ząbkach", () => {
  const ryz = czytajSkladnik("250–300 g brązowego ryżu");
  assert.deepEqual(
    [ryz.ilosc, ryz.iloscDo, ryz.jednostka, ryz.nazwa],
    [250, 300, "g", "brązowego ryżu"],
  );
  const czosnek = czytajSkladnik("2–3 ząbki czosnku");
  assert.deepEqual(
    [czosnek.ilosc, czosnek.iloscDo, czosnek.jednostka, czosnek.nazwa],
    [2, 3, "ząbek", "czosnku"],
  );
});

test("czytajSkladnik: odmiany jednostek sprowadzone do formy podstawowej", () => {
  const przyklady = {
    "1 łyżka oleju roślinnego": "łyżka",
    "2 łyżki miodu": "łyżka",
    "5 łyżek mleka": "łyżka",
    "1 łyżeczka ostrej papryki": "łyżeczka",
    "2 łyżeczki kurkumy": "łyżeczka",
    "2 ząbki czosnku": "ząbek",
    "1 ząbek czosnku": "ząbek",
    "1 puszka krojonych pomidorów": "puszka",
    "2 puszki ciecierzycy": "puszka",
    "1 opakowanie proszku": "opakowanie",
    "3 cm imbiru": "cm",
    "2 garście szpinaku": "garść",
    "1 szklanka mąki": "szklanka",
    "2 szklanki wody": "szklanka",
    "1 szczypta soli": "szczypta",
    "3 plastry cytryny": "plaster",
    "250 ml wody": "ml",
    "1 l bulionu": "l",
    "1 kg ziemniaków": "kg",
  };
  for (const [linia, jednostka] of Object.entries(przyklady)) {
    assert.equal(czytajSkladnik(linia).jednostka, jednostka, linia);
  }
});

test("czytajSkladnik: sztuki bez jednostki", () => {
  const jajka = czytajSkladnik(
    "3 jajka w temperaturze pokojowej *(2 do ciasta + 1 do smarowania)*",
  );
  assert.equal(jajka.ilosc, 3);
  assert.equal(jajka.jednostka, null);
  assert.equal(jajka.nazwa, "jajka w temperaturze pokojowej");
  assert.equal(jajka.dopisek, "2 do ciasta + 1 do smarowania");
  assert.equal(jajka.rozpoznana, true);

  const cebula = czytajSkladnik("1 średnia cebula");
  assert.deepEqual([cebula.ilosc, cebula.jednostka, cebula.nazwa], [1, null, "średnia cebula"]);

  const cytryna = czytajSkladnik("½ cytryny (skórka)");
  assert.deepEqual(
    [cytryna.ilosc, cytryna.jednostka, cytryna.nazwa, cytryna.dopisek],
    [0.5, null, "cytryny", "skórka"],
  );
});

test("czytajSkladnik: nawias jako dopisek", () => {
  const woda = czytajSkladnik("300 g letniej wody (ok. 37°C)");
  assert.equal(woda.nazwa, "letniej wody");
  assert.equal(woda.dopisek, "ok. 37°C");
  const pomidory = czytajSkladnik("1 puszka krojonych pomidorów (400 g)");
  assert.equal(pomidory.nazwa, "krojonych pomidorów");
  assert.equal(pomidory.dopisek, "400 g");
});

test("czytajSkladnik: nawias i kursywa łączone kropką", () => {
  const skladnik = czytajSkladnik("16 g cukru z wanilią (1 opakowanie) *(do ciasta)*");
  assert.equal(skladnik.nazwa, "cukru z wanilią");
  assert.equal(skladnik.dopisek, "1 opakowanie · do ciasta");
});

test("czytajSkladnik: „ok.” na początku pomijane, nawias w środku nazwy usunięty", () => {
  const sol = czytajSkladnik("ok. 1 łyżeczka soli (6 g) i pieprz");
  assert.equal(sol.tekst, "ok. 1 łyżeczka soli (6 g) i pieprz");
  assert.equal(sol.ilosc, 1);
  assert.equal(sol.jednostka, "łyżeczka");
  assert.equal(sol.nazwa, "soli i pieprz");
  assert.equal(sol.dopisek, "6 g");
  assert.equal(sol.rozpoznana, true);
});

test("czytajSkladnik: bez ilości jest rozpoznana", () => {
  assert.deepEqual(czytajSkladnik("świeża kolendra"), {
    tekst: "świeża kolendra",
    ilosc: null,
    iloscDo: null,
    jednostka: null,
    nazwa: "świeża kolendra",
    dopisek: null,
    rozpoznana: true,
  });
});

test("czytajSkladnik: kilka ilości połączonych plusem – nierozpoznana", () => {
  for (const linia of [
    "120 ml mleka + 1 łyżka *(letnie, ok. 37°C, do ciasta + łyżka do smarowania)*",
    "60 g miękkiego masła + trochę do natłuszczenia formy",
    "1¼ łyżeczki soli + szczypta *(1¼ do ciasta + szczypta do masła)*",
  ]) {
    const skladnik = czytajSkladnik(linia);
    assert.equal(skladnik.rozpoznana, false, linia);
    assert.equal(skladnik.tekst, linia);
  }
});

test("czytajSkladnik: sama liczba albo jednostka bez nazwy – nierozpoznana", () => {
  assert.equal(czytajSkladnik("200").rozpoznana, false);
  assert.equal(czytajSkladnik("200 g").rozpoznana, false);
});

test("czytajSkladnik: podobne słowo nie jest jednostką", () => {
  const skladnik = czytajSkladnik("2 gruszki");
  assert.equal(skladnik.jednostka, null);
  assert.equal(skladnik.nazwa, "gruszki");
});

const przykladowyPrzepis = `# Placek próbny

![Placek próbny](../zdjecia/placek.jpg)
*Obraz: ktoś, [domena publiczna](https://example.org).*

Pierwszy akapit opisu.

Drugi akapit opisu.

**8 kawałków · trudność łatwa · ok. 1 h · 200 kcal/kawałek**

Zdrowsza wersja (150 kcal/kawałek): [Placek – zdrowsza wersja](placek-zdrowsze.md).

## Plan

| Od startu | Co robisz |
|---|---|
| 0:00 | Ciasto |

## Składniki

- [ ] 1 jajko

### Ciasto

- [ ] 200 g mąki
- [ ] 100 ml mleka + 1 łyżka

### Kruszonka

- [ ] 30 g masła

## Przygotowanie

1. Wymieszaj.

## Moje notatki

*Puste.*

---

Na podstawie [innego przepisu](https://example.org).
`;

test("czytajPrzepis: tytuł, obraz względem głównego folderu, podpis", () => {
  const przepis = czytajPrzepis(przykladowyPrzepis, "wypieki/placek.md");
  assert.equal(przepis.tytul, "Placek próbny");
  assert.equal(przepis.obraz, "zdjecia/placek.jpg");
  assert.equal(przepis.obrazAlt, "Placek próbny");
  assert.equal(przepis.podpisMd, "*Obraz: ktoś, [domena publiczna](https://example.org).*");
});

test("czytajPrzepis: opis bez linku do drugiej wersji, metryczka bez gwiazdek", () => {
  const przepis = czytajPrzepis(przykladowyPrzepis, "wypieki/placek.md");
  assert.equal(przepis.opisMd, "Pierwszy akapit opisu.\n\nDrugi akapit opisu.");
  assert.equal(przepis.metryczka, "8 kawałków · trudność łatwa · ok. 1 h · 200 kcal/kawałek");
});

test("krotkaMetryczka: sam czas i trudność (rodzaj męski – „przepis łatwy”), bez dopisków w nawiasach", () => {
  assert.equal(
    krotkaMetryczka(
      "20 kawałków · trudność łatwa · ok. 2 h (w tym 30–40 min wyrastania i 15 min studzenia) · 170 kcal/kawałek",
    ),
    "ok. 2 h · łatwy",
  );
  assert.equal(
    krotkaMetryczka("4 porcje · trudność łatwa · ok. 50 min · 420 kcal/porcję (bez ryżu)"),
    "ok. 50 min · łatwy",
  );
  assert.equal(
    krotkaMetryczka("16 sztuk · trudność średnia · ok. 4 h (w tym 3 h wyrastania) · 290 kcal/szt."),
    "ok. 4 h · średni",
  );
  assert.equal(krotkaMetryczka("4 porcje · trudność trudna · ok. 1 h"), "ok. 1 h · trudny");
});

test("krotkaMetryczka: brakujące części pomija, bez niczego daje null", () => {
  assert.equal(krotkaMetryczka("8 kawałków · ok. 1 h"), "ok. 1 h");
  assert.equal(krotkaMetryczka("trudność łatwa · 200 kcal"), "łatwy");
  assert.equal(krotkaMetryczka("ok. 1 h · trudność dla cierpliwych"), "ok. 1 h · dla cierpliwych");
  assert.equal(krotkaMetryczka("8 kawałków · 200 kcal/kawałek"), null);
  assert.equal(krotkaMetryczka(null), null);
});

test("krotkaMetryczka: każdy przepis kolekcji ma czas i trudność", () => {
  for (const plik of plikiPrzepisow) {
    const { metryczka } = czytajPrzepis(czytajPlik(plik), plik);
    assert.match(krotkaMetryczka(metryczka), /^ok\. .+ · \S+$/, plik);
  }
});

test("czytajPrzepis: sekcje w kolejności, źródło po kresce", () => {
  const przepis = czytajPrzepis(przykladowyPrzepis, "wypieki/placek.md");
  assert.deepEqual(
    przepis.sekcje.map((sekcja) => sekcja.tytul),
    ["Plan", "Składniki", "Przygotowanie", "Moje notatki", "Źródło"],
  );
  assert.equal(przepis.sekcje[2].md, "1. Wymieszaj.");
  assert.equal(przepis.sekcje[3].md, "*Puste.*");
  assert.equal(przepis.sekcje[4].md, "Na podstawie [innego przepisu](https://example.org).");
  assert.ok(przepis.sekcje[0].md.startsWith("| Od startu"));
});

test("czytajPrzepis: składniki z grupami z podnagłówków", () => {
  const przepis = czytajPrzepis(przykladowyPrzepis, "wypieki/placek.md");
  assert.deepEqual(
    przepis.skladniki.map((skladnik) => [skladnik.tekst, skladnik.grupa]),
    [
      ["1 jajko", null],
      ["200 g mąki", "Ciasto"],
      ["100 ml mleka + 1 łyżka", "Ciasto"],
      ["30 g masła", "Kruszonka"],
    ],
  );
  assert.equal(przepis.skladniki[1].ilosc, 200);
});

test("czytajPrzepis: przepis bez obrazu i podpisu", () => {
  const przepis = czytajPrzepis(
    "# Zupa\n\nOpis zupy.\n\n## Składniki\n\n- [ ] 1 l wody\n",
    "zupy/zupa.md",
  );
  assert.equal(przepis.obraz, null);
  assert.equal(przepis.obrazAlt, null);
  assert.equal(przepis.podpisMd, null);
  assert.equal(przepis.metryczka, null);
  assert.equal(przepis.opisMd, "Opis zupy.");
  assert.equal(przepis.skladniki[0].jednostka, "l");
});

test("nierozpoznaneSkladniki: zwraca teksty linii z plusem", () => {
  assert.deepEqual(nierozpoznaneSkladniki(przykladowyPrzepis), ["100 ml mleka + 1 łyżka"]);
});

test("ulozAlfabetycznie: polskie litery na swoim miejscu, spis bez zmian", () => {
  const spis = ["Żurek", "Zupa", "Łosoś", "Makaron", "Lazania", "ćwikła", "Curry"].map((tytul) => ({
    wpis: { tytul },
  }));
  assert.deepEqual(
    ulozAlfabetycznie(spis).map(({ wpis }) => wpis.tytul),
    ["Curry", "ćwikła", "Lazania", "Łosoś", "Makaron", "Zupa", "Żurek"],
  );
  assert.equal(spis[0].wpis.tytul, "Żurek");
});

// Stały przykład w układzie README: nowy przepis w README nie wymaga zmian w tym teście.
test("czytajSpis: kategorie, tytuły i wersje zdrowsze", () => {
  const readme = [
    "# Przepisy",
    "",
    "Opis kolekcji.",
    "",
    "## Spis przepisów",
    "",
    "### Wypieki",
    "",
    "- [Chleb ziołowy do odrywania](wypieki/chleb-ziolowy.md) · [zdrowsza wersja](wypieki/chleb-ziolowy-zdrowsze.md)",
    "- [Jagodzianki z kruszonką](wypieki/jagodzianki.md) · [zdrowsza wersja](wypieki/jagodzianki-zdrowsze.md)",
    "",
    "### Śniadania i desery",
    "",
    "- [Placki owsiane](sniadania-i-desery/placki-owsiane.md)",
    "- [Serniczki](sniadania-i-desery/serniczki.md) · [zdrowsza wersja](sniadania-i-desery/serniczki-zdrowsze.md)",
    "",
    "## Jak dodać nowy przepis",
    "",
    "1. Skopiuj [`SZABLON.md`](SZABLON.md) do folderu kategorii.",
  ].join("\n");
  assert.deepEqual(czytajSpis(readme), [
    {
      kategoria: "Wypieki",
      tytul: "Chleb ziołowy do odrywania",
      plik: "wypieki/chleb-ziolowy.md",
      plikZdrowszy: "wypieki/chleb-ziolowy-zdrowsze.md",
    },
    {
      kategoria: "Wypieki",
      tytul: "Jagodzianki z kruszonką",
      plik: "wypieki/jagodzianki.md",
      plikZdrowszy: "wypieki/jagodzianki-zdrowsze.md",
    },
    {
      kategoria: "Śniadania i desery",
      tytul: "Placki owsiane",
      plik: "sniadania-i-desery/placki-owsiane.md",
      plikZdrowszy: null,
    },
    {
      kategoria: "Śniadania i desery",
      tytul: "Serniczki",
      plik: "sniadania-i-desery/serniczki.md",
      plikZdrowszy: "sniadania-i-desery/serniczki-zdrowsze.md",
    },
  ]);
});

test("prawdziwy README: każda pozycja spisu ma kategorię i tytuł", () => {
  const spis = czytajSpis(czytajPlik("README.md"));
  assert.ok(spis.length > 0);
  for (const pozycja of spis) {
    assert.ok(pozycja.kategoria, pozycja.plik);
    assert.ok(pozycja.tytul, pozycja.plik);
  }
});

test("czytajSpis: bez wersji zdrowszej i koniec na następnej sekcji", () => {
  const readme = [
    "# Przepisy",
    "",
    "## Spis przepisów",
    "",
    "### Zupy",
    "",
    "- [Rosół](zupy/rosol.md)",
    "",
    "## Jak dodać nowy przepis",
    "",
    "- [Szablon](SZABLON.md)",
  ].join("\n");
  assert.deepEqual(czytajSpis(readme), [
    { kategoria: "Zupy", tytul: "Rosół", plik: "zupy/rosol.md", plikZdrowszy: null },
  ]);
});

test("prawdziwe przepisy: każdy plik ze spisu istnieje i daje pełny przepis", () => {
  const zeSpisu = czytajSpis(czytajPlik("README.md"))
    .flatMap((pozycja) => [pozycja.plik, pozycja.plikZdrowszy])
    .filter(Boolean);
  assert.deepEqual([...zeSpisu].sort(), [...plikiPrzepisow].sort());
  for (const plik of plikiPrzepisow) {
    const przepis = czytajPrzepis(czytajPlik(plik), plik);
    assert.ok(przepis.tytul, plik);
    assert.match(przepis.obraz, /^zdjecia\/.+\.jpg$/, plik);
    assert.match(przepis.podpisMd, /^\*.+\*$/, plik);
    assert.ok(przepis.opisMd && !przepis.opisMd.includes(".md)"), plik);
    assert.match(przepis.metryczka, /kcal/, plik);
    assert.ok(!przepis.metryczka.includes("*"), plik);
    const tytuly = przepis.sekcje.map((sekcja) => sekcja.tytul);
    for (const oczekiwany of ["Plan", "Składniki", "Przygotowanie", "Moje notatki", "Źródło"]) {
      assert.ok(tytuly.includes(oczekiwany), `${plik}: brak sekcji ${oczekiwany}`);
    }
    assert.equal(tytuly.at(-1), "Źródło", plik);
    const liczbaLinii = (czytajPlik(plik).match(/^- \[ \] /gm) ?? []).length;
    assert.equal(przepis.skladniki.length, liczbaLinii, plik);
  }
});

test("prawdziwe przepisy: stopka to jedno zdanie o źródle bez linku i zwinięta krótka lista zmian", () => {
  const stopka =
    /^Na podstawie [^\n]+\.\n\n<details>\n<summary>([^<]+)<\/summary>\n\n((?:- [^\n]+\n){1,6})\n<\/details>$/;
  for (const plik of plikiPrzepisow) {
    const { md } = czytajPrzepis(czytajPlik(plik), plik).sekcje.at(-1);
    const [, napis] = md.match(stopka) ?? [];
    const oczekiwany = plik.endsWith("-zdrowsze.md") ? "Zmiany względem zwykłej wersji" : "Zmiany";
    assert.equal(napis, oczekiwany, plik);
    assert.doesNotMatch(md, /\]\(|https?:|www\./, `${plik}: link w stopce`);
    assert.doesNotMatch(md, /Nazwy Strony/, `${plik}: niewypełniona stopka z szablonu`);
  }
});

test("prawdziwe przepisy: wybrane linie składników", () => {
  const jagodzianki = czytajPrzepis(czytajPlik("wypieki/jagodzianki.md"), "wypieki/jagodzianki.md");
  const maka = jagodzianki.skladniki[0];
  assert.deepEqual(
    [maka.ilosc, maka.jednostka, maka.nazwa, maka.dopisek, maka.grupa],
    [560, "g", "mąki pszennej typ 450", "500 g do ciasta + 60 g do kruszonki", null],
  );
  const curry = czytajPrzepis(
    czytajPlik("obiady/curry-bataty-kalafior-zdrowsze.md"),
    "obiady/curry-bataty-kalafior-zdrowsze.md",
  );
  const szpinak = curry.skladniki.find((skladnik) => skladnik.nazwa === "świeżego szpinaku");
  assert.deepEqual([szpinak.ilosc, szpinak.jednostka, szpinak.dopisek], [100, "g", "4 garście"]);
});

// Strona rozumie ¼, ⅓, ½, ⅔, ¾ i gramy; „1/2 łyżeczki” czy „pół cytryny” po cichu zostałyby bez przeliczenia.
const ZLE_ZAPISY =
  /\d\s*[/⁄]\s*\d|(?<!\p{L})(?:pół|półtora|półtorej|ćwierć|dag|dkg)(?!\p{L})|[⅕-⅞⅐-⅒]/iu;

test("zapis ilości: wzorzec łapie formy, których strona nie przelicza, i tylko je", () => {
  for (const zly of [
    "1/2 łyżeczki soli",
    "1 1/2 szklanki mleka",
    "pół cytryny",
    "Półtorej łyżki oleju",
    "10 dag masła",
    "100 g masła *(10 dkg)*",
    "⅛ łyżeczki soli",
  ]) {
    assert.match(zly, ZLE_ZAPISY);
  }
  for (const dobry of [
    "250 g twarogu półtłustego w kostce",
    "1½ szklanki mleka",
    "⅔ szklanki mąki",
    "2–2,5 łyżeczki soli",
  ]) {
    assert.doesNotMatch(dobry, ZLE_ZAPISY);
  }
});

test("prawdziwe przepisy: ilości tylko w zapisie, który strona przelicza", () => {
  const zle = plikiPrzepisow.flatMap((plik) =>
    czytajPrzepis(readFileSync(plik, "utf8"), plik)
      .skladniki.filter(({ tekst }) => ZLE_ZAPISY.test(tekst))
      .map(({ tekst }) => `${plik}: „${tekst}”`),
  );
  assert.deepEqual(
    zle,
    [],
    `Zapisz ilość jak w SZABLON.md (½, ⅔, gramy zamiast dag):\n${zle.join("\n")}`,
  );
});

// Wzór z SZABLON.md: od 5 g najpierw g albo ml, poniżej łyżeczka z gramami w nawiasie.
const Z_GRAMAMI = /(?<!\p{L})(?:soli|sody|cukru|mąki|oleju|masła|miodu|kakao|proszku)(?!\p{L})/u;

function bladMiary(tekst) {
  const { jednostka, ilosc, nazwa, dopisek } = czytajSkladnik(tekst);
  const waga = dopisek?.match(/(\d+(?:,\d+)?) (?:g|ml)(?!\p{L})/u);
  if (/(?<!\*)\(/.test(tekst)) return "nawias bez kursywy";
  if (["łyżka", "szklanka", "garść"].includes(jednostka)) return "najpierw g albo ml";
  if (jednostka === "łyżeczka" && waga && Number(waga[1].replace(",", ".")) >= 5) {
    return "od 5 g najpierw g albo ml";
  }
  if (jednostka === "łyżeczka" && !waga && Z_GRAMAMI.test(nazwa)) return "brak gramów w nawiasie";
  if (["g", "ml"].includes(jednostka) && ilosc < 5) return "poniżej 5 g najpierw łyżeczka";
  return null;
}

test("miary: wzór łapie złą kolejność i przepuszcza dobrą", () => {
  for (const zly of [
    "1 łyżeczka soli *(ok. 6 g)*",
    "1 łyżka oleju roślinnego *(ok. 13 g)*",
    "2 szklanki mąki",
    "1 łyżeczka cukru",
    "3 g sody oczyszczonej *(½ łyżeczki)*",
    "1 puszka krojonych pomidorów (400 g)",
  ]) {
    assert.ok(bladMiary(zly), zly);
  }
  for (const dobry of [
    "6 g soli *(1 łyżeczka)*",
    "½ łyżeczki sody oczyszczonej *(ok. 3 g)*",
    "2 łyżeczki kurkumy",
    "szczypta soli",
    "1 średnia cebula *(ok. 100 g)*",
    "1 puszka krojonych pomidorów *(400 g)*",
  ]) {
    assert.equal(bladMiary(dobry), null, dobry);
  }
});

test("prawdziwe przepisy: miary według wzoru z SZABLON.md", () => {
  const zle = plikiPrzepisow.flatMap((plik) =>
    czytajPrzepis(czytajPlik(plik), plik).skladniki.flatMap(({ tekst }) => {
      const blad = bladMiary(tekst);
      return blad ? [`${plik}: „${tekst}” – ${blad}`] : [];
    }),
  );
  assert.deepEqual(zle, [], zle.join("\n"));
});

test("prawdziwe przepisy: nierozpoznane linie (ostrzeżenie)", (t) => {
  for (const plik of plikiPrzepisow) {
    for (const linia of nierozpoznaneSkladniki(czytajPlik(plik))) {
      t.diagnostic(`${plik}: ${linia}`);
    }
  }
});
