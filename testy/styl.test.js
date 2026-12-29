import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Krótka lista (np. filtr „Obiady”) nie ma paska przewijania, długa ma. Bez stałego miejsca
// na pasek treść przesuwa się w bok przy każdej zmianie filtra.
test("styl: miejsce na pasek przewijania zawsze zarezerwowane", () => {
  const styl = readFileSync("strona/styl.css", "utf8");
  const regulaKorzenia = styl.match(/^html\s*\{[^}]*\}/m)?.[0] ?? "";
  assert.match(regulaKorzenia, /scrollbar-gutter:\s*stable/);
});

// Brave na Androidzie sam przyciemnia jasne strony; samo „light” tego nie zatrzymuje
// (sprawdzone na telefonie), więc przełącznik motywu nic by nie zmieniał.
test("styl: jasny motyw nie pozwala przeglądarce przyciemnić strony", () => {
  const styl = readFileSync("strona/styl.css", "utf8");
  const jasny = styl.match(/^:root\[data-motyw="jasny"\]\s*\{[^}]*\}/m)?.[0] ?? "";
  assert.match(jasny, /color-scheme:\s*only light/);
});
