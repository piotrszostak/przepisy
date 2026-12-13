import { test } from "node:test";
import assert from "node:assert/strict";
import { obecnyMotyw, przelaczMotyw, wczytajMotyw } from "../strona/motyw.js";

function magazynTestowy(poczatkowe = {}) {
  const dane = new Map(Object.entries(poczatkowe));
  return {
    getItem: (klucz) => (dane.has(klucz) ? dane.get(klucz) : null),
    setItem: (klucz, wartosc) => dane.set(klucz, String(wartosc)),
    removeItem: (klucz) => dane.delete(klucz),
    dane,
  };
}

test("motyw: bez wyboru strona idzie za ustawieniem telefonu", () => {
  const zapisany = wczytajMotyw(magazynTestowy());
  assert.equal(zapisany, null);
  assert.equal(obecnyMotyw(zapisany, true), "ciemny");
  assert.equal(obecnyMotyw(zapisany, false), "jasny");
});

test("motyw: wybór z przycisku wygrywa z ustawieniem telefonu", () => {
  assert.equal(obecnyMotyw("jasny", true), "jasny");
  assert.equal(obecnyMotyw("ciemny", false), "ciemny");
});

test("motyw: przełączenie zapamiętuje wybór na następne wejście", () => {
  const magazyn = magazynTestowy();
  assert.equal(przelaczMotyw(magazyn, "jasny"), "ciemny");
  assert.equal(wczytajMotyw(magazyn), "ciemny");
  assert.equal(przelaczMotyw(magazyn, "ciemny"), "jasny");
  assert.equal(wczytajMotyw(magazyn), "jasny");
});

test("motyw: nieznany zapis traktowany jak brak wyboru", () => {
  assert.equal(wczytajMotyw(magazynTestowy({ "przepisy:motyw": "fioletowy" })), null);
});

test("motyw: niedostępna pamięć przeglądarki nie psuje strony", () => {
  const zablokowany = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("SecurityError");
    },
  };
  assert.equal(wczytajMotyw(zablokowany), null);
  assert.equal(przelaczMotyw(zablokowany, "jasny"), "ciemny");
});
