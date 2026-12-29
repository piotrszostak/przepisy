import { test } from "node:test";
import assert from "node:assert/strict";
import { otworzStrone } from "./strona-w-tescie.js";

// Dźwięk alarmu w udawanych przeglądarkach telefonów. Sprawdza, co strona robi z dźwiękiem
// (ile razy i jak go włącza); jak Android ścisza przy tym muzykę, widać tylko na telefonie.
const BRAVE = {
  userAgent:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  maxTouchPoints: 5,
};
const FIREFOX = {
  userAgent: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
  maxTouchPoints: 5,
};
const PRZEPIS = "#/przepis/wypieki/chleb-ziolowy";
const START = "Uruchom minutnik 30 min: Wyrastanie";

// Zapisuje każde włączenie dźwięku i wibrację zamiast je wykonywać.
function podsluchajDzwiek(okno) {
  const odtworzenia = [];
  const wibracje = [];
  const zapis = { odtworzenia, wibracje, element: null };
  okno.HTMLMediaElement.prototype.play = function () {
    zapis.element = this;
    odtworzenia.push({ wyciszony: this.muted, petla: this.loop });
    return Promise.resolve();
  };
  okno.HTMLMediaElement.prototype.pause = function () {};
  Object.defineProperty(okno.navigator, "vibrate", {
    configurable: true,
    value: (wzor) => wibracje.push(wzor),
  });
  return zapis;
}

async function uruchomMinutnik(telefon) {
  const strona = await otworzStrone({ adres: PRZEPIS, telefon });
  const dzwiek = podsluchajDzwiek(strona.okno);
  await strona.czekajNa(() => strona.przycisk(START), "czas w kroku");
  strona.przycisk(START).click();
  return { strona, dzwiek };
}

// Bip przy starcie gra silnik dźwięku (testy/dzwonek.test.js), a nie element dźwięku strony.
test("Brave: start minutnika nie włącza elementu dźwięku (Android ściszałby muzykę)", async () => {
  const { strona, dzwiek } = await uruchomMinutnik(BRAVE);
  try {
    await new Promise((gotowe) => setTimeout(gotowe, 50));
    assert.deepEqual(dzwiek.odtworzenia, []);
    assert.match(
      strona.element(".dymek").textContent,
      /^Odliczanie – 30 min – Wyrastanie\nAlarm zadzwoni tylko przy otwartej stronie$/,
    );
  } finally {
    await strona.zamknij();
  }
});

test("Brave: alarm włącza dźwięk raz, w pętli; co 2 s tylko wibracja", async () => {
  const strona = await otworzStrone({ telefon: BRAVE });
  const dzwiek = podsluchajDzwiek(strona.okno);
  try {
    const koniec = Date.now() - 1000;
    strona.okno.localStorage.setItem(
      "przepisy:minutniki",
      JSON.stringify([{ id: 1, nazwa: "pieczenie", koniec, calosc: 60_000 }]),
    );
    await strona.przejdz("#/");
    await strona.czekajNa(() => strona.element("dialog.alarm[open]"), "alarm");
    await new Promise((gotowe) => setTimeout(gotowe, 2300));
    assert.deepEqual(dzwiek.odtworzenia, [{ wyciszony: false, petla: true }]);
    assert.equal(dzwiek.wibracje.length, 2);
  } finally {
    await strona.zamknij();
  }
});

// Po samej pauzie Brave dalej każe Androidowi ściszać muzykę (sprawdzone na telefonie przez
// `dumpsys audio`); oddaje dźwięk dopiero, gdy element nie ma pliku.
test("Brave: „OK” odłącza plik alarmu, a następny alarm znów go ma", async () => {
  const strona = await otworzStrone({ telefon: BRAVE });
  const dzwiek = podsluchajDzwiek(strona.okno);
  const plik = () => dzwiek.element?.getAttribute("src") ?? null;
  try {
    const koniec = Date.now() - 1000;
    strona.okno.localStorage.setItem(
      "przepisy:minutniki",
      JSON.stringify([
        { id: 1, nazwa: "pieczenie", koniec, calosc: 60_000 },
        { id: 2, nazwa: "studzenie", koniec, calosc: 60_000 },
      ]),
    );
    await strona.przejdz("#/");
    await strona.czekajNa(() => dzwiek.odtworzenia.length === 1, "pierwszy alarm");
    assert.match(plik(), /alarm\.mp3$/);
    strona.przycisk("OK").click();
    await strona.czekajNa(() => dzwiek.odtworzenia.length === 2, "drugi alarm");
    assert.match(plik(), /alarm\.mp3$/);
    strona.przycisk("OK").click();
    assert.equal(plik(), null);
  } finally {
    await strona.zamknij();
  }
});

test("Firefox na Androidzie: przy starcie napis, że alarm zadzwoni tylko przy otwartej stronie", async () => {
  const { strona, dzwiek } = await uruchomMinutnik(FIREFOX);
  try {
    assert.match(
      strona.element(".dymek").textContent,
      /Alarm zadzwoni tylko przy otwartej stronie/,
    );
    assert.deepEqual(dzwiek.odtworzenia, []);
  } finally {
    await strona.zamknij();
  }
});

// Okno minutnika leży w najwyższej warstwie przeglądarki: zwykły element na stronie jest pod nim.
test("Brave: napis o alarmie po starcie z okna minutnika jest nad oknem", async () => {
  const strona = await otworzStrone({ adres: PRZEPIS, telefon: BRAVE });
  podsluchajDzwiek(strona.okno);
  const naWierzchu = [];
  strona.okno.HTMLElement.prototype.showPopover = function () {
    assert.ok(this.isConnected && this.hasAttribute("popover"));
    naWierzchu.push(this.textContent);
  };
  try {
    await strona.czekajNa(() => strona.przycisk("Minutnik"), "przycisk minutnika");
    strona.przycisk("Minutnik").click();
    strona.przycisk("Uruchom minutnik 5 min").click();
    assert.match(naWierzchu.at(-1) ?? "", /Alarm zadzwoni tylko przy otwartej stronie/);
  } finally {
    await strona.zamknij();
  }
});

test("pomoc pod ⏲️ w oknie minutnika: głośność tylko na Androidzie, krótki dźwięk wszędzie", async () => {
  const glosnosc = /Alarm gra głośnością multimediów/;
  const krotkiDzwiek = /zagra krótki dźwięk/;
  const { strona } = await uruchomMinutnik(BRAVE);
  const komputer = await otworzStrone();
  try {
    strona.przycisk("Minutniki").click();
    const pomoc = strona.element(".okno-minutnika__pomoc");
    const ikona = strona.przycisk("Pomoc: dźwięk alarmu");
    assert.equal(pomoc.hidden, true);
    ikona.click();
    assert.equal(pomoc.hidden, false);
    assert.equal(ikona.getAttribute("aria-expanded"), "true");
    assert.match(pomoc.textContent, glosnosc);
    assert.match(pomoc.textContent, krotkiDzwiek);
    ikona.click();
    assert.equal(pomoc.hidden, true);
    // Zamknięcie okna chowa pomoc: następne otwarcie zaczyna bez niej.
    ikona.click();
    strona.przycisk("Zamknij minutniki").click();
    await strona.czekajNa(() => pomoc.hidden, "schowana pomoc");
    assert.equal(ikona.getAttribute("aria-expanded"), "false");

    const naKomputerze = komputer.element(".okno-minutnika__pomoc").textContent;
    assert.match(naKomputerze, krotkiDzwiek);
    assert.doesNotMatch(naKomputerze, glosnosc);
  } finally {
    await strona.zamknij();
    await komputer.zamknij();
  }
});

test("komputer: przy starcie bez napisu o otwartej stronie", async () => {
  const { strona } = await uruchomMinutnik(undefined);
  try {
    assert.match(strona.element(".dymek").textContent, /^Odliczanie – 30 min – Wyrastanie$/);
  } finally {
    await strona.zamknij();
  }
});
