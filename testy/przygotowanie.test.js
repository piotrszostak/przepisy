import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { czytajPrzepis, podzielPrzygotowanie } from "../strona/przepisy.js";
import { plikiPrzepisow } from "./pliki-przepisow.js";

const podziel = (md) => podzielPrzygotowanie(czytajPrzepis(`# X\n\n${md}`, "x.md"));

test("podzielPrzygotowanie: kroki z nazwą bez kropki, dodatkowe części osobno", () => {
  const md = `## Przygotowanie

1. **Ciasto.** Wymieszaj 200 g mąki.
2. **Smażenie.** Smaż 5 minut.

   Potem odwróć.

### Wersja z piekarnika

Piecz 20 minut.

1. To nie jest krok gotowania.

## Uwagi

Nic.`;
  assert.deepEqual(podziel(md), {
    kroki: [
      { nazwa: "Ciasto", md: "Wymieszaj 200 g mąki." },
      { nazwa: "Smażenie", md: "Smaż 5 minut.\n\nPotem odwróć." },
    ],
    czesci: [
      { tytul: "Wersja z piekarnika", md: "Piecz 20 minut.\n\n1. To nie jest krok gotowania." },
    ],
  });
});

test("podzielPrzygotowanie: krok bez nazwy dostaje numer, brak sekcji daje pustą listę", () => {
  assert.deepEqual(podziel("## Przygotowanie\n\n1. Zmiksuj wszystko.").kroki, [
    { nazwa: "Krok 1", md: "Zmiksuj wszystko." },
  ]);
  assert.deepEqual(podziel("## Uwagi\n\nNic."), { kroki: [], czesci: [] });
});

test("każdy przepis z repozytorium da się gotować krok po kroku", () => {
  for (const plik of plikiPrzepisow) {
    const tekst = readFileSync(plik, "utf8");
    const przygotowanie = tekst.split(/^## Przygotowanie$/m)[1].split(/^##+ /m)[0];
    const numerowane = przygotowanie.match(/^\d+\. /gm).length;
    const { kroki } = podzielPrzygotowanie(czytajPrzepis(tekst, plik));
    assert.equal(kroki.length, numerowane, plik);
    for (const { nazwa, md } of kroki) {
      assert.doesNotMatch(nazwa, /^Krok \d/, `${plik}: krok bez pogrubionej nazwy`);
      assert.ok(md, `${plik}: ${nazwa} bez treści`);
    }
  }
});
