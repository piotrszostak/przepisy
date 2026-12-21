import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { czytajPrzepis } from "../strona/przepisy.js";
import { policzRoznice } from "../strona/roznice.js";
import { czytajSlownik, dopasujSkladnik } from "../strona/slownik.js";
import { plikiPrzepisow } from "./pliki-przepisow.js";

const slownik = czytajSlownik(readFileSync("SKLADNIKI.md", "utf8"));
const dopasuj = (nazwa) => dopasujSkladnik(slownik, nazwa);

function przepis(...skladniki) {
  const linie = skladniki.map((skladnik) => `- [ ] ${skladnik}`).join("\n");
  return czytajPrzepis(`# Przepis\n\n## Składniki\n\n${linie}\n`, "obiady/przepis.md");
}

function roznice(zwykla, zdrowsza, mnoznik) {
  return policzRoznice(przepis(...zwykla), przepis(...zdrowsza), dopasuj, mnoznik).map(
    ({ rodzaj, nazwa, opis }) => [rodzaj, nazwa, opis],
  );
}

test("różnice: te same składniki, także z inną uwagą, nie są zmianą", () => {
  assert.deepEqual(
    roznice(
      ["500 g batatów", "½ cytryny (skórka)", "4 jajka w temperaturze pokojowej"],
      ["500 g batatów", "½ cytryny (skórka i 1 łyżka soku)", "4 jajka"],
    ),
    [],
  );
});

test("różnice: inna ilość tego samego składnika", () => {
  assert.deepEqual(
    roznice(
      ["70 g orzechów nerkowca", "ok. 1 łyżeczka soli i pieprz *(ok. 6 g soli)*"],
      ["40 g orzechów nerkowca", "½ łyżeczki soli i pieprz *(ok. 3 g soli)*"],
    ),
    [
      ["zmiana", "Orzechy nerkowca", "70 → 40 g"],
      ["zmiana", "Sól", "1 → ½ łyżeczki"],
    ],
  );
});

test("różnice: linia z „+” i zakres", () => {
  assert.deepEqual(
    roznice(
      ["600 g mąki pszennej typ 450–550 + trochę do podsypania blatu", "2–2,5 łyżeczki soli"],
      ["400 g mąki pszennej typ 450–550 + trochę do podsypania blatu", "1¼ łyżeczki soli"],
    ),
    [
      ["zmiana", "Mąka pszenna typ 450", "600 → 400 g"],
      ["zmiana", "Sól", "2–2½ → 1¼ łyżeczki"],
    ],
  );
});

test("różnice: różne miary porównuje przez ilość z nawiasu", () => {
  assert.deepEqual(
    roznice(
      ["1 łyżka masła *(ok. 12 g, do smażenia)*", "16 g cukru *(4 łyżeczki: 2 do piany)*"],
      ["1 łyżeczka masła *(ok. 5 g, do smażenia)*", "2 łyżeczki cukru *(ok. 8 g, do piany)*"],
    ),
    [
      ["zmiana", "Masło", "12 → 5 g"],
      ["zmiana", "Cukier", "16 → 8 g"],
    ],
  );
});

test("różnice: bez wspólnej miary obie ilości w całości, „szczypta” bez liczby też", () => {
  assert.deepEqual(
    roznice(
      ["20 g miodu", "szczypta cynamonu *(opcjonalnie)*"],
      ["1 łyżeczka miodu", "½ łyżeczki cynamonu"],
    ),
    [
      ["zmiana", "Miód", "20 g → 1 łyżeczka"],
      ["zmiana", "Cynamon", "szczypta → ½ łyżeczki"],
    ],
  );
});

test("różnice: nowe na początku, usunięte na końcu", () => {
  assert.deepEqual(
    roznice(
      ["30 ml rumu *(2 łyżki; opcjonalnie)*", "35 g masła", "powidła śliwkowe *(do podania)*"],
      ["15 g masła", "1 puszka ciecierzycy (ok. 240 g)", "100 g świeżego szpinaku (2 garście)"],
    ),
    [
      ["nowy", "Ciecierzyca", "1 puszka"],
      ["nowy", "Szpinak", "100 g"],
      ["zmiana", "Masło", "35 → 15 g"],
      ["znika", "Rum", "30 ml"],
      ["znika", "Powidła śliwkowe", ""],
    ],
  );
});

test("różnice: inny rodzaj tego samego produktu to jedna zamiana", () => {
  assert.deepEqual(
    roznice(
      ["1 puszka mleka kokosowego (400 ml)", "250–300 g ryżu", "65 g oleju kokosowego"],
      ["1 puszka mleka kokosowego light (400 ml)", "250–300 g brązowego ryżu", "26 g oleju"],
    ),
    [
      ["zmiana", "Mleko kokosowe", "→ light"],
      ["zmiana", "Ryż", "→ brązowy"],
      ["zmiana", "Olej kokosowy", "65 g → rzepakowy 26 g"],
    ],
  );
});

test("różnice: część składnika zamieniona na inny rodzaj to mniejsza ilość i nowy składnik", () => {
  assert.deepEqual(
    roznice(
      ["300 g mąki pszennej typ 450"],
      ["150 g mąki pszennej typ 450", "150 g mąki pszennej razowej typ 2000"],
    ),
    [
      ["nowy", "Mąka pszenna razowa typ 2000", "150 g"],
      ["zmiana", "Mąka pszenna typ 450", "300 → 150 g"],
    ],
  );
});

test("różnice: ilości zmieniają się z porcjami tak jak na liście składników", () => {
  assert.deepEqual(
    roznice(["70 g orzechów nerkowca"], ["40 g orzechów nerkowca", "100 g szpinaku"], 2),
    [
      ["nowy", "Szpinak", "200 g"],
      ["zmiana", "Orzechy nerkowca", "140 → 80 g"],
    ],
  );
});

test("różnice: każda zdrowsza wersja z repozytorium ma czytelną listę zmian", () => {
  const pary = plikiPrzepisow
    .filter((plik) => plik.endsWith("-zdrowsze.md"))
    .map((plik) => [plik.replace("-zdrowsze.md", ".md"), plik]);
  assert.ok(pary.length > 0);
  for (const [zwykly, zdrowszy] of pary) {
    assert.ok(existsSync(zwykly), `${zdrowszy}: brak zwykłej wersji`);
    const [a, b] = [zwykly, zdrowszy].map((plik) =>
      czytajPrzepis(readFileSync(plik, "utf8"), plik),
    );
    const lista = policzRoznice(a, b, dopasuj);
    assert.ok(lista.length > 0, `${zdrowszy}: brak różnic w składnikach`);
    for (const { rodzaj, nazwa, opis } of lista) {
      assert.match(nazwa, /^\p{Lu}/u, `${zdrowszy}: „${nazwa}” spoza słownika`);
      if (rodzaj === "zmiana") assert.match(opis, /→ \S/, `${zdrowszy}: ${nazwa}`);
    }
  }
});
