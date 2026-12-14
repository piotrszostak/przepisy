import { test } from "node:test";
import assert from "node:assert/strict";
import { wczytajOdhaczone, zapiszOdhaczone, wyczyscOdhaczone } from "../strona/odhaczenia.js";

function magazynTestowy(poczatkowe = {}) {
  const dane = new Map(Object.entries(poczatkowe));
  return {
    getItem: (klucz) => (dane.has(klucz) ? dane.get(klucz) : null),
    setItem: (klucz, wartosc) => dane.set(klucz, String(wartosc)),
    removeItem: (klucz) => dane.delete(klucz),
    dane,
  };
}

const GODZINA = 60 * 60 * 1000;
const plik = "wypieki/jagodzianki.md";

test("bez zapisu nic nie jest odhaczone", () => {
  assert.deepEqual(wczytajOdhaczone(magazynTestowy(), plik, 0), new Set());
});

test("odhaczone składniki wracają po ponownym otwarciu", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód", "½ cytryny (skórka)"]), 1000);
  assert.deepEqual(
    wczytajOdhaczone(magazyn, plik, 1000 + 2 * GODZINA),
    new Set(["800 g jagód", "½ cytryny (skórka)"]),
  );
});

test("odhaczenia znikają same po 12 godzinach od ostatniej zmiany", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód"]), 0);
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, 12 * GODZINA + 1), new Set());
  assert.equal(magazyn.dane.size, 0, "przeterminowany zapis jest usuwany");
});

test("każda zmiana odnawia 12 godzin", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód"]), 0);
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód", "3 jajka"]), 10 * GODZINA);
  assert.equal(wczytajOdhaczone(magazyn, plik, 20 * GODZINA).size, 2);
});

test("przepisy mają osobne odhaczenia", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód"]), 0);
  assert.equal(wczytajOdhaczone(magazyn, "wypieki/chleb-ziolowy.md", 0).size, 0);
});

test("Wyczyść usuwa odhaczenia przepisu", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód"]), 0);
  wyczyscOdhaczone(magazyn, plik);
  assert.equal(wczytajOdhaczone(magazyn, plik, 0).size, 0);
});

test("pusty zbiór nie zostawia zapisu", () => {
  const magazyn = magazynTestowy();
  zapiszOdhaczone(magazyn, plik, new Set(["800 g jagód"]), 0);
  zapiszOdhaczone(magazyn, plik, new Set(), 0);
  assert.equal(magazyn.dane.size, 0);
});

test("uszkodzony zapis nie psuje strony", () => {
  const magazyn = magazynTestowy({ "przepisy:odhaczone:wypieki/jagodzianki.md": "{nie json" });
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, 0), new Set());
});

test("pełna albo zablokowana pamięć nie psuje strony", () => {
  const zablokowany = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
    removeItem() {
      throw new Error("SecurityError");
    },
  };
  assert.doesNotThrow(() => zapiszOdhaczone(zablokowany, plik, new Set(["800 g jagód"]), 0));
  assert.doesNotThrow(() => zapiszOdhaczone(zablokowany, plik, new Set(), 0));
  assert.doesNotThrow(() => wyczyscOdhaczone(zablokowany, plik));
  assert.deepEqual(wczytajOdhaczone(zablokowany, plik, 0), new Set());
});

test("przeterminowany zapis przy zablokowanym usuwaniu nie psuje strony", () => {
  const magazyn = magazynTestowy({
    "przepisy:odhaczone:wypieki/jagodzianki.md": JSON.stringify({
      wersja: 1,
      zmienione: 0,
      odhaczone: ["800 g jagód"],
    }),
  });
  magazyn.removeItem = () => {
    throw new Error("SecurityError");
  };
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, 13 * GODZINA), new Set());
});

test("stary zapis bez daty dostaje datę wczytania i wygasa po 12 godzinach od niej", () => {
  const staryZapis = JSON.stringify({ wersja: 1, odhaczone: ["800 g jagód"] });
  const magazyn = magazynTestowy({ "przepisy:odhaczone:wypieki/jagodzianki.md": staryZapis });
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, 5 * GODZINA), new Set(["800 g jagód"]));
  assert.deepEqual(JSON.parse(magazyn.dane.get("przepisy:odhaczone:wypieki/jagodzianki.md")), {
    wersja: 1,
    zmienione: 5 * GODZINA,
    odhaczone: ["800 g jagód"],
  });
  assert.equal(wczytajOdhaczone(magazyn, plik, 17 * GODZINA).size, 1);
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, 17 * GODZINA + 1), new Set());
  assert.equal(magazyn.dane.size, 0, "przeterminowany zapis jest usuwany");
});

test("stały przykład zapisu w wersji 1 dalej się wczytuje", () => {
  const magazyn = magazynTestowy({
    "przepisy:odhaczone:wypieki/jagodzianki.md": JSON.stringify({
      wersja: 1,
      zmienione: 0,
      odhaczone: ["800 g jagód"],
    }),
  });
  assert.deepEqual(wczytajOdhaczone(magazyn, plik, GODZINA), new Set(["800 g jagód"]));
});
