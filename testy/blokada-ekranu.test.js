import { test } from "node:test";
import assert from "node:assert/strict";
import { utworzBlokadeEkranu } from "../strona/blokada-ekranu.js";

// Udaje navigator.wakeLock: liczy prośby i pozwala „zwolnić” blokadę jak przeglądarka
// po przejściu do innej aplikacji.
function wakeLockTestowy({ odmowa = false } = {}) {
  const api = {
    prosby: 0,
    aktywne: [],
    async request(rodzaj) {
      assert.equal(rodzaj, "screen");
      api.prosby++;
      if (odmowa) throw new Error("NotAllowedError");
      const blokada = {
        released: false,
        async release() {
          blokada.released = true;
          api.aktywne = api.aktywne.filter((b) => b !== blokada);
        },
      };
      api.aktywne.push(blokada);
      return blokada;
    },
    zwolnijJakPrzegladarka() {
      for (const blokada of api.aktywne) blokada.released = true;
      api.aktywne = [];
    },
  };
  return api;
}

test("nie wygaszaj: bez wsparcia w przeglądarce przycisku nie ma", () => {
  assert.equal(utworzBlokadeEkranu(undefined).dostepna, false);
});

test("nie wygaszaj: włączenie trzyma ekran, wyłączenie puszcza", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  assert.equal(blokada.dostepna, true);
  assert.equal(blokada.wlaczona, false);

  assert.equal(await blokada.wlacz(), true);
  assert.equal(blokada.wlaczona, true);
  assert.equal(api.aktywne.length, 1);

  await blokada.wylacz();
  assert.equal(blokada.wlaczona, false);
  assert.equal(api.aktywne.length, 0);
});

test("nie wygaszaj: po powrocie do strony blokada wraca, jeśli była włączona", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.wlacz();
  api.zwolnijJakPrzegladarka();

  await blokada.poPowrocie();
  assert.equal(api.aktywne.length, 1);
  assert.equal(blokada.wlaczona, true);
});

test("nie wygaszaj: po powrocie nic się nie dzieje, gdy była wyłączona", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.poPowrocie();
  assert.equal(api.prosby, 0);
});

test("nie wygaszaj: powrót przy aktywnej blokadzie nie prosi drugi raz", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.wlacz();
  await blokada.poPowrocie();
  assert.equal(api.prosby, 1);
});

test("nie wygaszaj: odmowa przeglądarki zostawia przełącznik wyłączony", async () => {
  const blokada = utworzBlokadeEkranu(wakeLockTestowy({ odmowa: true }));
  assert.equal(await blokada.wlacz(), false);
  assert.equal(blokada.wlaczona, false);
});

test("nie wygaszaj: wyjście z przepisu, zanim przeglądarka da zgodę, nie zostawia blokady", async () => {
  let dajZgode;
  const zwolnione = [];
  const api = {
    request: () =>
      new Promise((gotowe) => {
        dajZgode = () => {
          const blokada = { released: false, release: async () => zwolnione.push(blokada) };
          gotowe(blokada);
        };
      }),
  };
  const blokada = utworzBlokadeEkranu(api);
  const wlaczanie = blokada.wlacz();
  await blokada.wylacz();
  dajZgode();
  assert.equal(await wlaczanie, false);
  assert.equal(blokada.wlaczona, false);
  assert.equal(zwolnione.length, 1);
});

test("nie wygaszaj: gdy liczy minutnik, ekran trzymany sam, a po końcu wraca do wyboru (wyłączony)", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.ustawWymuszenie("minutnik", true);
  assert.equal(blokada.wlaczona, true);
  assert.equal(blokada.wymuszona, true);
  assert.equal(api.aktywne.length, 1);

  await blokada.ustawWymuszenie("minutnik", false);
  assert.equal(blokada.wlaczona, false);
  assert.equal(api.aktywne.length, 0);
});

test("nie wygaszaj: włączona ręcznie zostaje włączona po końcu minutnika, bez drugiej prośby", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.wlacz();
  await blokada.ustawWymuszenie("minutnik", true);
  assert.equal(api.prosby, 1);
  await blokada.ustawWymuszenie("minutnik", false);
  assert.equal(blokada.wlaczona, true);
  assert.equal(api.aktywne.length, 1);
});

test("nie wygaszaj: wyłączenie w trakcie minutnika nie puszcza ekranu, a po końcu go puszcza", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.wlacz();
  await blokada.ustawWymuszenie("minutnik", true);
  await blokada.wylacz();
  assert.equal(api.aktywne.length, 1);
  await blokada.ustawWymuszenie("minutnik", false);
  assert.equal(api.aktywne.length, 0);
});

test("nie wygaszaj: po powrocie do strony minutnik znowu trzyma ekran", async () => {
  const api = wakeLockTestowy();
  const blokada = utworzBlokadeEkranu(api);
  await blokada.ustawWymuszenie("minutnik", true);
  api.zwolnijJakPrzegladarka();
  await blokada.poPowrocie();
  assert.equal(api.aktywne.length, 1);
});

test("nie wygaszaj: koniec minutnika nie puszcza ekranu w trakcie gotowania ani odwrotnie", async () => {
  for (const [konczySie, zostaje] of [
    ["minutnik", "gotowanie"],
    ["gotowanie", "minutnik"],
  ]) {
    const api = wakeLockTestowy();
    const blokada = utworzBlokadeEkranu(api);
    await blokada.ustawWymuszenie("gotowanie", true);
    await blokada.ustawWymuszenie("minutnik", true);
    assert.equal(api.aktywne.length, 1);
    await blokada.ustawWymuszenie(konczySie, false);
    assert.equal(api.aktywne.length, 1);
    assert.equal(blokada.wymuszonaPrzez(konczySie), false);
    assert.equal(blokada.wymuszonaPrzez(zostaje), true);
    await blokada.ustawWymuszenie(zostaje, false);
    assert.equal(blokada.wlaczona, false);
    assert.equal(api.aktywne.length, 0);
  }
});
