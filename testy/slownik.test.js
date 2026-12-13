import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { czytajPrzepis } from "../strona/przepisy.js";
import { czytajSlownik, dopasujSkladnik } from "../strona/slownik.js";

const PRZYKLAD = `# Słownik

Opis | z kreską, który nie jest tabelą.

## Warzywa i owoce

| Na liście | Emoji | W przepisach | W domu |
| --------- | ----- | ------------ | ------ |
| Jagody    | 🫐    | jagód, mrożonych jagód |  |

## Przyprawy i oleje

| Na liście | Emoji | W przepisach | W domu |
| --- | --- | --- | --- |
| Sól | 🧂 | soli, soli i pieprz | tak |
| Pieprz | 🥄 | pieprz | Tak |
| Mleko | 🥛 | mleka | |
| Mleko kokosowe | 🥥 | mleka kokosowego | |
| Cukier | 🥄 | cukru | |
| Cukier z wanilią | 🥄 | cukru z wanilią | tak |
`;

const slownikPrzykladu = czytajSlownik(PRZYKLAD);
const naLiscie = (nazwa) => dopasujSkladnik(slownikPrzykladu, nazwa)?.naLiscie ?? null;

test("czytajSlownik: działy w kolejności i wpisy z tabel", () => {
  assert.deepEqual(slownikPrzykladu.dzialy, ["Warzywa i owoce", "Przyprawy i oleje"]);
  assert.equal(slownikPrzykladu.wpisy.length, 7);
  assert.deepEqual(slownikPrzykladu.wpisy[0], {
    naLiscie: "Jagody",
    emoji: "🫐",
    dzial: "Warzywa i owoce",
    wDomu: false,
    frazy: ["jagód", "mrożonych jagód"],
  });
  assert.deepEqual(slownikPrzykladu.wpisy[1], {
    naLiscie: "Sól",
    emoji: "🧂",
    dzial: "Przyprawy i oleje",
    wDomu: true,
    frazy: ["soli", "soli i pieprz"],
  });
  assert.equal(slownikPrzykladu.wpisy[2].wDomu, true);
});

test("dopasujSkladnik: wygrywa najdłuższa pasująca fraza", () => {
  assert.equal(naLiscie("mleka kokosowego"), "Mleko kokosowe");
  assert.equal(naLiscie("150 ml mleka + 1 łyżka"), "Mleko");
  assert.equal(naLiscie("cukru z wanilią"), "Cukier z wanilią");
  assert.equal(naLiscie("cukru"), "Cukier");
  assert.equal(naLiscie("soli i pieprz"), "Sól");
});

test("dopasujSkladnik: bez rozróżniania wielkości liter", () => {
  assert.equal(naLiscie("Jagód leśnych"), "Jagody");
});

test("dopasujSkladnik: fraza musi zaczynać się na początku słowa", () => {
  assert.equal(naLiscie("fasoli"), null);
  assert.equal(naLiscie("białej fasoli i soli"), "Sól");
});

test("dopasujSkladnik: null dla nieznanego składnika", () => {
  assert.equal(naLiscie("szafranu"), null);
  assert.equal(naLiscie(""), null);
});

const slownik = czytajSlownik(readFileSync("SKLADNIKI.md", "utf8"));

const plikiPrzepisow = ["wypieki", "obiady", "sniadania-i-desery"].flatMap((folder) =>
  readdirSync(folder)
    .filter((nazwa) => nazwa.endsWith(".md"))
    .map((nazwa) => `${folder}/${nazwa}`),
);

test("SKLADNIKI.md: każdy wpis ma nazwę, emoji, dział i frazy", () => {
  assert.ok(slownik.wpisy.length > 0);
  assert.ok(!slownik.dzialy.includes("Inne"), "dział „Inne” jest domyślny – nie wpisujemy go");
  for (const wpis of slownik.wpisy) {
    assert.ok(wpis.naLiscie, `wpis bez nazwy w dziale ${wpis.dzial}`);
    assert.ok(wpis.emoji, `${wpis.naLiscie}: brak emoji`);
    assert.ok(wpis.frazy.length, `${wpis.naLiscie}: brak fraz`);
  }
});

test("SKLADNIKI.md: ta sama fraza nie występuje w dwóch wpisach", () => {
  const widziane = new Map();
  for (const wpis of slownik.wpisy) {
    for (const fraza of wpis.frazy) {
      const klucz = fraza.toLowerCase();
      assert.ok(
        !widziane.has(klucz),
        `fraza „${fraza}” jest w „${widziane.get(klucz)}” i w „${wpis.naLiscie}”`,
      );
      widziane.set(klucz, wpis.naLiscie);
    }
  }
});

test("SKLADNIKI.md: każdy składnik każdego przepisu ma wpis w słowniku", () => {
  const braki = plikiPrzepisow.flatMap((plik) =>
    czytajPrzepis(readFileSync(plik, "utf8"), plik)
      .skladniki.filter((skladnik) => !dopasujSkladnik(slownik, skladnik.nazwa))
      .map((skladnik) => `${plik}: „${skladnik.nazwa}”`),
  );
  assert.deepEqual(braki, [], `Składniki bez wpisu w SKLADNIKI.md:\n${braki.join("\n")}`);
});

test("SKLADNIKI.md: trudne przypadki z przepisów trafiają do właściwych wpisów", () => {
  const przypadki = {
    "soli i pieprz": "Sól",
    "brązowego ryżu": "Ryż brązowy",
    "mleka kokosowego light": "Mleko kokosowe light",
    "mielonej kolendry": "Kolendra mielona",
    "świeża kolendra": "Świeża kolendra",
    "mąki ziemniaczanej": "Mąka ziemniaczana",
    "mąki razowej typ 2000": "Mąka pszenna razowa typ 2000",
    "300 g mąki pszennej typ 450–550 + trochę do podsypania blatu": "Mąka pszenna typ 450",
    "60 g miękkiego masła + trochę do natłuszczenia formy": "Masło",
    "1¼ łyżeczki soli + szczypta": "Sól",
    "jajka w temperaturze pokojowej": "Jajka",
    "letniej wody": "Woda",
  };
  for (const [nazwa, oczekiwany] of Object.entries(przypadki)) {
    assert.equal(dopasujSkladnik(slownik, nazwa)?.naLiscie, oczekiwany, nazwa);
  }
});
