import { test } from "node:test";
import assert from "node:assert/strict";
import { utworzGotowania } from "../strona/gotowanie.js";

const GODZINA = 60 * 60 * 1000;
const DANIE = "obiady/curry.md";
const ZDROWSZE = "obiady/curry-zdrowsze.md";
const KLUCZ = "przepisy:gotowanie:obiady/curry.md";

function przygotuj(poczatkowe = {}) {
  const dane = new Map(Object.entries(poczatkowe));
  const zegar = { teraz: 0 };
  const magazyn = {
    getItem: (klucz) => (dane.has(klucz) ? dane.get(klucz) : null),
    setItem: (klucz, wartosc) => dane.set(klucz, String(wartosc)),
    removeItem: (klucz) => dane.delete(klucz),
  };
  const gotowania = utworzGotowania({ magazyn, teraz: () => zegar.teraz });
  return { dane, zegar, magazyn, gotowania };
}

test("bez zapisu nic się nie gotuje", () => {
  assert.equal(przygotuj().gotowania.wczytaj(DANIE), null);
});

test("krok i porcje wracają po ponownym otwarciu strony", () => {
  const { gotowania, magazyn } = przygotuj();
  gotowania.ustaw(DANIE, { plik: ZDROWSZE, krok: 3, porcje: 6 });
  const poOtwarciu = utworzGotowania({ magazyn, teraz: () => GODZINA });
  assert.deepEqual(poOtwarciu.wczytaj(DANIE), {
    plik: ZDROWSZE,
    krok: 3,
    porcje: 6,
    zmienione: 0,
  });
});

test("gotowanie wygasa po 12 godzinach bez zmiany kroku", () => {
  const { gotowania, zegar, dane } = przygotuj();
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 1, porcje: 4 });
  zegar.teraz = 10 * GODZINA;
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 2, porcje: 4 });
  zegar.teraz = 22 * GODZINA;
  assert.equal(gotowania.wczytaj(DANIE).krok, 2, "zmiana kroku odnawia 12 godzin");
  zegar.teraz = 22 * GODZINA + 1;
  assert.equal(gotowania.wczytaj(DANIE), null);
  assert.equal(dane.size, 0, "przeterminowany zapis jest usuwany");
});

test("zmiana porcji nie odnawia 12 godzin i nie zmienia kroku", () => {
  const { gotowania, zegar } = przygotuj();
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 2, porcje: 4 });
  zegar.teraz = GODZINA;
  gotowania.zmienPorcje(DANIE, 6);
  assert.deepEqual(gotowania.wczytaj(DANIE), { plik: DANIE, krok: 2, porcje: 6, zmienione: 0 });
});

test("zmiana porcji bez gotowania nic nie zapisuje", () => {
  const { gotowania, dane } = przygotuj();
  gotowania.zmienPorcje(DANIE, 6);
  assert.equal(dane.size, 0);
});

test("zdrowsza wersja zastępuje gotowanie zwykłej, inne danie jest osobne", () => {
  const { gotowania } = przygotuj();
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 5, porcje: 4 });
  gotowania.ustaw("zupy/zupa.md", { plik: "zupy/zupa.md", krok: 1, porcje: 4 });
  gotowania.ustaw(DANIE, { plik: ZDROWSZE, krok: 0, porcje: 4 });
  assert.equal(gotowania.wczytaj(DANIE).plik, ZDROWSZE);
  assert.equal(gotowania.wczytaj(DANIE).krok, 0);
  assert.equal(gotowania.wczytaj("zupy/zupa.md").krok, 1);
});

test("zakończone gotowanie znika, a cofnięcie oddaje je z dawnym czasem", () => {
  const { gotowania, zegar, dane } = przygotuj();
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 5, porcje: 4 });
  const zapis = gotowania.wczytaj(DANIE);
  gotowania.usun(DANIE);
  assert.equal(gotowania.wczytaj(DANIE), null);
  assert.equal(dane.size, 0);
  zegar.teraz = GODZINA;
  gotowania.przywroc(DANIE, zapis);
  assert.deepEqual(gotowania.wczytaj(DANIE), zapis);
});

test("uszkodzony zapis nie psuje strony", () => {
  const dobry = { wersja: 1, plik: DANIE, krok: 2, porcje: 4, zmienione: 0 };
  for (const zly of [
    "{nie json",
    "null",
    "[]",
    JSON.stringify({ ...dobry, plik: 7 }),
    JSON.stringify({ ...dobry, krok: -1 }),
    JSON.stringify({ ...dobry, krok: "2" }),
    JSON.stringify({ ...dobry, zmienione: null }),
  ]) {
    assert.equal(przygotuj({ [KLUCZ]: zly }).gotowania.wczytaj(DANIE), null, zly);
  }
  const bezPorcji = przygotuj({ [KLUCZ]: JSON.stringify({ ...dobry, porcje: "x" }) });
  assert.equal(bezPorcji.gotowania.wczytaj(DANIE).porcje, null, "złe porcje: jak w przepisie");
});

test("pełna albo zablokowana pamięć: gotowanie działa do odświeżenia strony", () => {
  const odmowa = () => {
    throw new Error("SecurityError");
  };
  const gotowania = utworzGotowania({
    magazyn: { getItem: odmowa, setItem: odmowa, removeItem: odmowa },
    teraz: () => 0,
  });
  gotowania.ustaw(DANIE, { plik: DANIE, krok: 2, porcje: 4 });
  assert.equal(gotowania.wczytaj(DANIE).krok, 2);
  gotowania.usun(DANIE);
  assert.equal(gotowania.wczytaj(DANIE), null);
});

test("stały przykład zapisu w wersji 1 dalej się wczytuje", () => {
  const { gotowania } = przygotuj({
    [KLUCZ]: '{"wersja":1,"plik":"obiady/curry-zdrowsze.md","krok":3,"porcje":6,"zmienione":1000}',
  });
  assert.deepEqual(gotowania.wczytaj(DANIE), {
    plik: ZDROWSZE,
    krok: 3,
    porcje: 6,
    zmienione: 1000,
  });
});
