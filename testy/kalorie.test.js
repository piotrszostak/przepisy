import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { czytajPrzepis } from "../strona/przepisy.js";
import { czytajSlownik } from "../strona/slownik.js";
import { bledyWartosci, sumaNaPorcje } from "./kalorie.js";
import { plikiPrzepisow } from "./pliki-przepisow.js";
import { WARTOSCI } from "./wartosci-odzywcze.js";

const czytajPlik = (sciezka) => readFileSync(sciezka, "utf8");

const slownik = czytajSlownik(`## Dział

| Na liście | Emoji | W przepisach | W domu |
| --- | --- | --- | --- |
| Mąka | 🌾 | mąki | |
| Mleko | 🥛 | mleka | |
| Jajka | 🥚 | jajka, jajko | |
| Olej | 🫗 | oleju | |
| Cynamon | 🥄 | cynamonu | |
| Sól | 🧂 | soli | tak |
| Ryż | 🍚 | ryżu | |
| Laur | 🍃 | liści laurowych | |
| Kolendra | 🌿 | kolendra | |
| Trufle | 🍄 | trufli | |
| Jabłka | 🍎 | jabłka | |
| Banany | 🍌 | banana | |
`);

const same = (kcal) => ({ kcal, bialko: 10, tluszcz: 10, weglowodany: 10 });
const wartosci = {
  Mąka: same(400),
  Mleko: { ...same(60), odmiany: { "mleka 2%": same(50) } },
  Jajka: { ...same(140), waga: { sztuka: 50 } },
  Olej: { ...same(900), gestosc: 0.9 },
  Cynamon: { ...same(200), waga: { łyżeczka: 2.5 } },
  Sól: same(0),
  Ryż: same(350),
  Laur: { pomijany: "wyjmowane" },
  Jabłka: same(50),
  Banany: same(100),
};

const przepis = ({ skladniki, metryczka = "2 porcje · 200 kcal/porcję", tabela = "", nota = "" }) =>
  czytajPrzepis(
    `# Tytuł

**${metryczka}**

## Składniki

${skladniki.map((linia) => (linia.startsWith("#") ? linia : `- [ ] ${linia}`)).join("\n")}

## Wartości odżywcze

${tabela}

${nota}
`,
    "zupy/x.md",
  );

const kcal = (skladniki, metryczka, wariant) =>
  sumaNaPorcje(przepis({ skladniki, metryczka }), slownik, wartosci, wariant).kcal;

test("sumaNaPorcje: gramy podzielone na porcje", () => {
  const suma = sumaNaPorcje(przepis({ skladniki: ["100 g mąki"] }), slownik, wartosci);
  assert.deepEqual(suma, { kcal: 200, bialko: 5, tluszcz: 5, weglowodany: 5 });
});

test("sumaNaPorcje: miary, zakresy, dopiski i gęstość", () => {
  const jedna = "1 porcja · 1 kcal";
  assert.equal(kcal(["1 l mleka *(750 ml do garnka + 250 ml do kaszy)*"], jedna), 600);
  assert.equal(kcal(["500 ml mleka 2% *(2 szklanki)*"], jedna), 250);
  assert.equal(kcal(["40–60 g mąki"], jedna), 200);
  assert.equal(kcal(["100 g mąki + trochę do podsypania"], jedna), 400);
  assert.equal(kcal(["1 łyżka oleju *(ok. 10 g)*"], jedna), 90);
  assert.equal(kcal(["1 puszka oleju *(ok. 10 g po odsączeniu)*"], jedna), 90);
  assert.equal(kcal(["100 ml oleju"], jedna), 810);
  assert.equal(kcal(["3 jajka *(2 do ciasta + 1 do smarowania)*"], jedna), 210);
  assert.equal(kcal(["2 łyżeczki cynamonu"], jedna), 10);
  assert.equal(kcal(["szczypta soli", "szczypta cynamonu"], jedna), 1);
});

test("sumaNaPorcje: pomija opcjonalne, „bez…” z metryczki, wyjmowane i bez ilości", () => {
  const metryczka = "1 porcja · 1 kcal/porcję (bez ryżu)";
  const pomijane = [
    "20 g mąki *(2 łyżki; opcjonalnie)*",
    "250–300 g brązowego ryżu",
    "3 sztuki liści laurowych",
    "świeża kolendra",
  ];
  assert.equal(kcal(["100 g mąki", ...pomijane], metryczka), 400);
  assert.equal(kcal(["100 g mąki", "100 g ryżu"], "1 porcja · 1 kcal/porcję"), 750);
});

test("sumaNaPorcje: wariant dokłada tylko swoje składniki", () => {
  const skladniki = [
    "100 g mąki",
    "### Wariant bananowy",
    "100 g banana",
    "### Wariant jabłkowy",
    "100 g jabłka",
  ];
  assert.equal(kcal(skladniki, "1 porcja · 1 kcal"), 500);
  assert.equal(kcal(skladniki, "1 porcja · 1 kcal", "Wariant jabłkowy"), 450);
});

test("sumaNaPorcje: brak danych to błąd, nie zero", () => {
  assert.throws(() => kcal(["100 g trufli"]), /Trufle.*wartosci-odzywcze/);
  assert.throws(() => kcal(["2 łyżki mąki"]), /2 łyżki mąki.*łyżka/);
  assert.throws(() => kcal(["100 g kosmitów"]), /100 g kosmitów.*SKLADNIKI/);
  assert.throws(() => kcal(["100 g mąki"], "200 kcal"), /porcji/);
});

const tabela = (energia, bialko = 5) => `| | Na 100 g | Na porcję |
|---|---|---|
| Energia | 1 kcal | ${energia} kcal |
| Białko | 1 g | ${bialko} g |
| Tłuszcz | 1 g | 5 g |
| Węglowodany | 1 g | 5 g |`;

const bledy = (opcje) => bledyWartosci(przepis(opcje), slownik, wartosci);

test("bledyWartosci: różnica do 10% przechodzi, większa nie", () => {
  const z = (liczba) =>
    bledy({
      skladniki: ["100 g mąki"],
      metryczka: `2 porcje · ${liczba} kcal/porcję`,
      tabela: tabela(liczba),
    });
  assert.deepEqual(z(200), []);
  assert.deepEqual(z(220), []);
  assert.deepEqual(z(230), ["energia: w przepisie 230 kcal, ze składników 200 kcal"]);
  assert.deepEqual(z(180), ["energia: w przepisie 180 kcal, ze składników 200 kcal"]);
});

test("bledyWartosci: przy małych gramach wolno pomylić się o 2 g", () => {
  const z = (bialko) => bledy({ skladniki: ["100 g mąki"], tabela: tabela(200, bialko) });
  assert.deepEqual(z(7), []);
  assert.deepEqual(z(8), ["białko: w przepisie 8 g, ze składników 5 g"]);
});

test("bledyWartosci: metryczka ma te same kcal co tabela, a tabela ma wszystkie wiersze", () => {
  const skladniki = ["100 g mąki"];
  assert.deepEqual(bledy({ skladniki, tabela: tabela(210) }), [
    "metryczka: 200 kcal, a w tabeli 210 kcal",
  ]);
  assert.deepEqual(bledy({ skladniki, tabela: tabela(200).replace(/\n\| Białko.*/, "") }), [
    "tabela wartości odżywczych: brak wiersza „Białko”",
  ]);
});

test("bledyWartosci: każdy dalszy wariant ma swoje kcal pod tabelą", () => {
  const skladniki = [
    "50 g mąki",
    "### Wariant bananowy",
    "200 g banana",
    "### Wariant jabłkowy",
    "200 g jabłka",
  ];
  const z = (nota) => {
    const md = tabela(200).replace(/\| 5 g \|/g, "| 13 g |");
    return bledy({ skladniki, tabela: md, nota });
  };
  assert.deepEqual(z("*Wariant jabłkowy ma mniej: ok. 150 kcal.*"), []);
  assert.deepEqual(z("*Wariant jabłkowy: ok. 200 kcal.*"), [
    "Wariant jabłkowy: w przepisie 200 kcal, ze składników 150 kcal",
  ]);
  assert.deepEqual(z("*Szacunek.*"), [
    "Wariant jabłkowy: pod tabelą brakuje „Wariant jabłkowy…: ok. 150 kcal”",
  ]);
});

const slownikPrzepisow = czytajSlownik(czytajPlik("SKLADNIKI.md"));

test("prawdziwe przepisy: kcal, białko, tłuszcz i węglowodany zgadzają się ze składnikami", () => {
  const bledyPliku = (plik) => {
    try {
      return bledyWartosci(czytajPrzepis(czytajPlik(plik), plik), slownikPrzepisow, WARTOSCI);
    } catch (blad) {
      return [blad.message];
    }
  };
  const wszystkie = plikiPrzepisow.flatMap((plik) =>
    bledyPliku(plik).map((blad) => `${plik} – ${blad}`),
  );
  assert.deepEqual(wszystkie, []);
});

test("prawdziwe przepisy: link do drugiej wersji podaje jej kcal", () => {
  for (const plik of plikiPrzepisow) {
    const link = czytajPlik(plik).match(/^.*?wersja[^\n]*?(\d+) kcal[^\n]*\]\(([^)]+\.md)\)/im);
    if (!link) continue;
    const drugi = plik.replace(/[^/]+$/, link[2]);
    const { metryczka } = czytajPrzepis(czytajPlik(drugi), drugi);
    assert.equal(link[1], metryczka.match(/(\d+) kcal/)[1], `${plik}: link do ${link[2]}`);
  }
});

test("wartości odżywcze: każda pozycja jest w słowniku i ma źródło", () => {
  const nazwy = new Set(slownikPrzepisow.wpisy.map(({ naLiscie }) => naLiscie));
  for (const [nazwa, wpis] of Object.entries(WARTOSCI)) {
    assert.ok(nazwy.has(nazwa), `„${nazwa}” nie ma w SKLADNIKI.md`);
    assert.ok(wpis.pomijany ?? wpis.zrodlo, `„${nazwa}” nie ma źródła`);
  }
});
