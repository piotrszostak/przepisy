import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { czytajPrzepis } from "../strona/przepisy.js";
import { pasuje, tekstDoSzukania } from "../strona/szukanie.js";

function tekstPrzepisu(plik) {
  const przepis = czytajPrzepis(readFileSync(plik, "utf8"), plik);
  return tekstDoSzukania(przepis.tytul, przepis);
}

const curry = tekstPrzepisu("obiady/curry-bataty-kalafior.md");
const chleb = tekstPrzepisu("wypieki/chleb-ziolowy.md");
const jagodzianki = tekstPrzepisu("wypieki/jagodzianki.md");

test("szukanie: puste pole pokazuje wszystko", () => {
  assert.equal(pasuje(curry, ""), true);
  assert.equal(pasuje(chleb, "   "), true);
});

test("szukanie: składnik znajduje przepis", () => {
  assert.equal(pasuje(curry, "kalafior"), true);
  assert.equal(pasuje(chleb, "kalafior"), false);
  assert.equal(pasuje(chleb, "bazylia"), true);
});

test("szukanie: wielkość liter i odstępy bez znaczenia", () => {
  assert.equal(pasuje(curry, "  Kalafior "), true);
  assert.equal(pasuje(curry, "CURRY"), true);
});

test("szukanie: bez polskich znaków też znajduje", () => {
  assert.equal(pasuje(chleb, "maka"), true);
  assert.equal(pasuje(chleb, "ziolowy"), true);
});

test("szukanie: inna forma słowa znajduje przepis", () => {
  assert.equal(pasuje(curry, "bataty"), true);
  assert.equal(pasuje(jagodzianki, "jagody"), true);
});

test("szukanie: kilka słów – przepis musi mieć wszystkie", () => {
  assert.equal(pasuje(chleb, "chleb bazylia"), true);
  assert.equal(pasuje(chleb, "chleb kalafior"), false);
});

test("szukanie: nieznane słowo nic nie znajduje", () => {
  for (const tekst of [curry, chleb, jagodzianki]) assert.equal(pasuje(tekst, "pierogi"), false);
});

test("szukanie: przepis, którego nie udało się wczytać, szuka po samym tytule", () => {
  const tekst = tekstDoSzukania("Placek drożdżowy", null);
  assert.equal(pasuje(tekst, "placek"), true);
  assert.equal(pasuje(tekst, "mąka"), false);
});
