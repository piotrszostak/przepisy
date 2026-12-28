import { test } from "node:test";
import assert from "node:assert/strict";
import { otworzStrone } from "./strona-w-tescie.js";

// Gotowanie krok po kroku na prawdziwej stronie i prawdziwych przepisach.

const CHLEB = "wypieki/chleb-ziolowy";
const KLUCZ_CHLEBA = `przepisy:gotowanie:${CHLEB}.md`;

async function otworzPrzepis(sciezka) {
  const strona = await otworzStrone({ adres: `#/przepis/${sciezka}` });
  await strona.czekajNa(() => strona.element(".gotuj"), "przycisk gotowania");
  return pomocnik(strona);
}

function pomocnik(strona) {
  const krok = () => strona.element(".gotowanie__nazwa")?.textContent;
  return Object.assign(strona, {
    krok,
    naKrok: (nazwa) => strona.czekajNa(() => krok() === nazwa, `krok „${nazwa}”`),
    dalej: () => strona.element(".gotowanie__dalej").click(),
    zapis: (klucz = KLUCZ_CHLEBA) => JSON.parse(strona.okno.localStorage.getItem(klucz)),
  });
}

test("gotowanie: składniki, kroki, powrót do przepisu i „Gotowe, smacznego!”", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    assert.equal(strona.element(".gotuj").textContent, "▶ Zacznij gotować");
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    assert.equal(strona.element(".gotowanie__wstecz").disabled, true);
    strona.element(".gotowanie .skladnik__pole").click();

    strona.dalej();
    assert.equal(strona.krok(), "Ciasto");
    assert.match(strona.tekst(), /Krok 1 z 7/);
    assert.match(strona.element(".gotowanie__dalej").textContent, /dalej\s*Masło ziołowe/);
    strona.dalej();
    strona.element(".gotowanie__wstecz").click();
    assert.equal(strona.krok(), "Ciasto");

    // Dotknięcie odcinka paska postępu przenosi do tego kroku.
    strona.przycisk("Krok 6: Wyrastanie").click();
    assert.equal(strona.krok(), "Wyrastanie");
    assert.equal(strona.przycisk("Krok 6: Wyrastanie").getAttribute("aria-current"), "step");
    assert.equal(strona.zapis().krok, 6);

    strona.przycisk("cały przepis").click();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.element(".gotuj").textContent, "Wróć do kroku 6");
    assert.equal(strona.element(".przepis .skladnik__pole").checked, true, "to samo odhaczenie");

    strona.element(".gotuj").click();
    await strona.naKrok("Wyrastanie");
    strona.dalej();
    assert.match(strona.element(".gotowanie__dalej").textContent, /Gotowe, smacznego!/);
    strona.dalej();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.element(".gotuj").textContent, "▶ Zacznij gotować");
    assert.equal(strona.zapis(), null);
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: „wstecz” telefonu wraca do całego przepisu, a krok zostaje", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    strona.dalej();
    strona.dalej();
    strona.okno.history.back();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.okno.location.hash, `#/przepis/${CHLEB}`);
    assert.equal(strona.element(".gotuj").textContent, "Wróć do kroku 2");
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: wybrane porcje są w zapisie i wracają po ponownym wejściu", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.przycisk("Więcej porcji").click();
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    assert.match(strona.tekst(), /Na 21 kawałków/);
    assert.match(strona.element(".gotowanie .skladniki__lista").textContent, /630 g mąki/);
    assert.equal(strona.zapis().porcje, 21);

    strona.przycisk("cały przepis").click();
    await strona.czekajNa(() => strona.przycisk("Więcej porcji"), "cały przepis");
    strona.przycisk("Więcej porcji").click();
    assert.equal(strona.zapis().porcje, 22, "zmiana porcji w trakcie gotowania");
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: adres bez rozpoczętego gotowania pokazuje przepis i nic nie zaczyna", async () => {
  const strona = pomocnik(await otworzStrone({ adres: `#/gotuj/${CHLEB}` }));
  try {
    await strona.czekajNa(() => strona.element(".przepis"), "przepis");
    assert.equal(strona.zapis(), null);
    await strona.przejdz("#/gotuj/nie/ma");
    await strona.czekajNa(() => strona.tekst().includes("Nie ma takiego przepisu"), "komunikat");
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: start zdrowszej wersji zastępuje gotowanie zwykłej", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    strona.dalej();
    await strona.przejdz(`#/przepis/${CHLEB}-zdrowsze`);
    await strona.czekajNa(() => strona.element(".gotuj"), "zdrowsza wersja");
    assert.equal(strona.element(".gotuj").textContent, "▶ Zacznij gotować");
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    assert.equal(strona.zapis().plik, `${CHLEB}-zdrowsze.md`);
    assert.equal(strona.zapis().krok, 0);
  } finally {
    await strona.zamknij();
  }
});

test("pod krokiem: przeliczone składniki, uwaga o porcjach i wariant z odnośnika", async () => {
  const strona = await otworzPrzepis(CHLEB);
  const wiersz = (tytul) =>
    [...strona.dokument.querySelectorAll(".gotowanie details")].find((d) =>
      d.querySelector("summary").textContent.startsWith(tytul),
    );
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    assert.equal(wiersz("Składniki"), undefined, "składniki są już na tym ekranie");
    strona.przycisk("Krok 3: Forma").click();
    assert.equal(wiersz("Składniki").open, false);
    assert.doesNotMatch(strona.tekst(), /Ilości w krokach/);

    const keksowka = wiersz("Wariant w keksówce");
    assert.equal(keksowka.open, false);
    const odnosnik = [...strona.dokument.querySelectorAll(".gotowanie a")].find(
      (a) => a.textContent === "wariant poniżej",
    );
    odnosnik.click();
    assert.equal(keksowka.open, true);
    assert.equal(strona.okno.location.hash, `#/gotuj/${CHLEB}`);

    strona.przycisk("cały przepis").click();
    await strona.czekajNa(() => strona.przycisk("Więcej porcji"), "cały przepis");
    strona.przycisk("Więcej porcji").click();
    strona.element(".gotuj").click();
    await strona.naKrok("Forma");
    assert.match(strona.tekst(), /Ilości w krokach są na 20 kawałków\./);
    assert.equal(
      wiersz("Składniki").querySelector("summary").textContent,
      "Składniki na 21 kawałków",
    );
    assert.match(wiersz("Składniki").textContent, /630 g mąki/);
  } finally {
    await strona.zamknij();
  }
});

test("czas w kroku uruchamia minutnik, a przejście dalej go nie zatrzymuje", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    strona.przycisk("Krok 6: Wyrastanie").click();
    strona.przycisk("Uruchom minutnik 30 min: wyrastanie").click();
    assert.match(
      strona.element(".naglowek-przepisu .pigulka-minutnika").textContent,
      /29:5\d|30:00/,
    );
    strona.dalej();
    assert.equal(strona.krok(), "Pieczenie");
    assert.ok(strona.element(".naglowek-przepisu .pigulka-minutnika"));
  } finally {
    await strona.zamknij();
  }
});
