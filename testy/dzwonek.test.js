import { test } from "node:test";
import assert from "node:assert/strict";
import { planDzwonkow, utworzDzwonek } from "../strona/dzwonek.js";

test("planDzwonkow: od końca co 2 s przez 5 minut, tylko przyszłe minutniki", () => {
  const plan = planDzwonkow([10_000], 0);
  assert.equal(plan[0], 10_000);
  assert.equal(plan[1], 12_000);
  assert.equal(plan.at(-1), 10_000 + 5 * 60_000 - 2000);
  assert.equal(plan.length, 150);
  assert.deepEqual(planDzwonkow([500], 1000), []);
});

test("planDzwonkow: dwa minutniki – dzwonki obu, posortowane, bez dubli", () => {
  const plan = planDzwonkow([4000, 3000], 0, { przez: 4000 });
  assert.deepEqual(plan, [3000, 4000, 5000, 6000]);
  assert.deepEqual(planDzwonkow([3000, 3000], 0, { przez: 4000 }), [3000, 5000]);
});

// Udawany silnik dźwięku: zapamiętuje, co i kiedy zagrałoby.
function udawanyKontekst() {
  const kontekst = {
    stan: "suspended",
    get state() {
      return kontekst.stan;
    },
    currentTime: 100,
    destination: {},
    zrodla: [],
    resume() {
      kontekst.stan = "running";
      return Promise.resolve();
    },
    suspend() {
      kontekst.stan = "suspended";
      return Promise.resolve();
    },
    createBuffer: (kanaly, dlugosc) => {
      const probki = new Float32Array(dlugosc);
      return { szum: true, getChannelData: () => probki, probki };
    },
    decodeAudioData: async () => ({ dzwonek: true }),
    createBufferSource() {
      const zrodlo = {
        buffer: null,
        loop: false,
        start(kiedy = 0) {
          zrodlo.start_ = kiedy;
        },
        stop() {
          zrodlo.zatrzymane = true;
        },
        connect() {},
      };
      kontekst.zrodla.push(zrodlo);
      return zrodlo;
    },
    sampleRate: 8000,
  };
  return kontekst;
}

function dzwonekZUdawanym(opcje) {
  const kontekst = udawanyKontekst();
  const dzwonek = utworzDzwonek({
    Kontekst: function () {
      return kontekst;
    },
    pobierzDzwiek: async () => new ArrayBuffer(8),
    ...opcje,
  });
  const grajace = () => kontekst.zrodla.filter((z) => !z.zatrzymane);
  const dzwonki = () => grajace().filter((z) => z.buffer?.dzwonek);
  return { kontekst, dzwonek, grajace, dzwonki };
}

test("dzwonek: po odblokowaniu nic nie gra, a dzwonki stoją w kolejce na godzinę końca", async () => {
  const { kontekst, dzwonek, grajace, dzwonki } = dzwonekZUdawanym();
  await dzwonek.odblokuj();
  assert.equal(kontekst.stan, "running");
  // Bez cichej pętli: na telefonie (Brave) silnik pracuje przy zgaszonym ekranie i bez niej.
  assert.deepEqual(grajace(), []);

  dzwonek.zaplanuj([60_000], 0);
  assert.equal(dzwonki().length, 150);
  assert.equal(dzwonki()[0].start_, 100 + 60);
  assert.equal(dzwonki()[1].start_, 100 + 62);
  // Pętla niesłyszalnego szumu: Brave wyłącza silnik po 30 s cyfrowej ciszy.
  const szum = grajace().find((z) => z.buffer?.szum);
  assert.ok(szum && szum.loop, "szum w pętli, dopóki coś liczy");
  const najglosniej = Math.max(...szum.buffer.probki.map(Math.abs));
  assert.ok(najglosniej > 0 && najglosniej <= 0.0001, "szum niesłyszalny, ale nie zerowy");
});

test("dzwonek: nowy plan zastępuje stary (ok, +5 min, usunięcie)", async () => {
  const { dzwonek, dzwonki } = dzwonekZUdawanym();
  await dzwonek.odblokuj();
  dzwonek.zaplanuj([60_000], 0);
  dzwonek.zaplanuj([120_000], 0);
  assert.equal(dzwonki().length, 150);
  assert.equal(dzwonki()[0].start_, 100 + 120);
});

test("dzwonek: nic nie liczy – cisza, silnik dźwięku uśpiony", async () => {
  const { kontekst, dzwonek, grajace } = dzwonekZUdawanym();
  await dzwonek.odblokuj();
  dzwonek.zaplanuj([60_000], 0);
  dzwonek.zaplanuj([], 0);
  assert.deepEqual(grajace(), []);
  assert.equal(kontekst.stan, "suspended");
});

test("dzwonek: nowy plan po uśpieniu (np. „+5 min” w alarmie) budzi silnik", async () => {
  const { kontekst, dzwonek, dzwonki } = dzwonekZUdawanym();
  await dzwonek.odblokuj();
  dzwonek.zaplanuj([], 0);
  dzwonek.zaplanuj([300_000], 0);
  assert.equal(kontekst.stan, "running");
  assert.equal(dzwonki().length, 150);
});

test("dzwonek: plan sprzed wczytania dźwięku działa po wczytaniu", async () => {
  const { dzwonek, dzwonki } = dzwonekZUdawanym();
  const odblokowanie = dzwonek.odblokuj();
  // Po wczytaniu plan liczy się od bieżącej godziny, więc koniec względem Date.now().
  dzwonek.zaplanuj([Date.now() + 10_000], Date.now());
  await odblokowanie;
  assert.equal(dzwonki().length, 150);
});

test("dzwonek: przeglądarka bez Web Audio – nic nie robi i nie psuje strony", async () => {
  const dzwonek = utworzDzwonek({ Kontekst: undefined, pobierzDzwiek: async () => null });
  await dzwonek.odblokuj();
  dzwonek.zaplanuj([1000], 0);
  dzwonek.zaplanuj([], 0);
});

test("dzwonek: błąd wczytania dźwięku nie psuje strony", async () => {
  const dzwonek = utworzDzwonek({
    Kontekst: function () {
      return udawanyKontekst();
    },
    pobierzDzwiek: async () => {
      throw new Error("brak sieci");
    },
  });
  await dzwonek.odblokuj();
  dzwonek.zaplanuj([1000], 0);
});

test("bip przy starcie: jeden dźwięk alarmu od razu, obok planu", async () => {
  const { dzwonek, dzwonki } = dzwonekZUdawanym();
  const bip = dzwonek.bip();
  dzwonek.zaplanuj([Date.now() + 60_000], Date.now());
  await bip;
  const odRazu = dzwonki().filter((z) => z.start_ === 0);
  assert.equal(odRazu.length, 1);
  assert.equal(odRazu[0].loop, false);
  assert.equal(dzwonki().length, 151);
});

test("bip przy starcie: minutnik usunięty od razu – bip nie wraca przy następnym", async () => {
  const { dzwonek, dzwonki } = dzwonekZUdawanym();
  await dzwonek.bip();
  dzwonek.zaplanuj([], 0);
  assert.deepEqual(dzwonki(), []);
  // Usunięty, zanim dźwięk się wczytał.
  const bip = dzwonek.bip();
  dzwonek.zaplanuj([], 0);
  await bip;
  assert.deepEqual(dzwonki(), []);
});

test("Firefox na Androidzie (bez planu w tle): sam bip, potem silnik śpi", async () => {
  const { kontekst, dzwonek, grajace, dzwonki } = dzwonekZUdawanym({ wTle: false });
  const bip = dzwonek.bip();
  dzwonek.zaplanuj([Date.now() + 60_000], Date.now());
  await bip;
  assert.equal(grajace().length, 1);
  assert.equal(dzwonki()[0].start_, 0);
  dzwonki()[0].onended();
  assert.equal(kontekst.stan, "suspended");
});

test("bip: przeglądarka bez Web Audio albo bez pliku dźwięku – cisza bez błędu", async () => {
  const bezSilnika = utworzDzwonek({ Kontekst: undefined, pobierzDzwiek: async () => null });
  await bezSilnika.bip();
  const { dzwonek, dzwonki } = dzwonekZUdawanym({
    pobierzDzwiek: async () => {
      throw new Error("brak sieci");
    },
  });
  await dzwonek.bip();
  assert.deepEqual(dzwonki(), []);
});
