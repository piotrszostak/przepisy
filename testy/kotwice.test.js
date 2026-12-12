import { test } from "node:test";
import assert from "node:assert/strict";
import { idNaglowka, idNaglowkow } from "../strona/przepisy.js";

test("idNaglowka: małe litery, polskie znaki zostają, spacje na myślniki", () => {
  assert.equal(idNaglowka("Wariant w keksówce"), "wariant-w-keksówce");
});

test("idNaglowka: interpunkcja i półpauza znikają, myślnik i podkreślenie zostają", () => {
  assert.equal(idNaglowka("Masło ziołowe – opcja"), "masło-ziołowe--opcja");
  assert.equal(idNaglowka("Krok 1: ciasto (wieczorem)!"), "krok-1-ciasto-wieczorem");
  assert.equal(idNaglowka("Pół-na-pół_test"), "pół-na-pół_test");
  assert.equal(idNaglowka("Źródło"), "źródło");
});

test("idNaglowkow: powtórki dostają -1, -2 i omijają zajęte id", () => {
  assert.deepEqual(idNaglowkow(["Uwagi", "Uwagi", "Uwagi"]), ["uwagi", "uwagi-1", "uwagi-2"]);
  assert.deepEqual(idNaglowkow(["Aplikacja"], ["aplikacja"]), ["aplikacja-1"]);
});
