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
    assert.match(strona.element(".gotowanie__dalej").textContent, /Dalej\s*Masło ziołowe/);
    strona.dalej();
    strona.element(".gotowanie__wstecz").click();
    assert.equal(strona.krok(), "Ciasto");

    // Dotknięcie odcinka paska postępu przenosi do tego kroku.
    strona.przycisk("Krok 6: Wyrastanie").click();
    assert.equal(strona.krok(), "Wyrastanie");
    assert.equal(strona.przycisk("Krok 6: Wyrastanie").getAttribute("aria-current"), "step");
    assert.equal(strona.zapis().krok, 6);

    strona.przycisk("Cały przepis").click();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.element(".gotuj").textContent, "Wróć do kroku 6");
    assert.equal(strona.element(".przepis .skladnik__pole").checked, true, "to samo odhaczenie");

    strona.element(".gotuj").click();
    await strona.naKrok("Wyrastanie");
    strona.dalej();
    assert.match(strona.element(".gotowanie__dalej").textContent, /Gotowe, smacznego!/);
    strona.dalej();
    assert.equal(strona.zapis().krok, 7, "podwójne dotknięcie „dalej” nie kończy gotowania");
    await new Promise((minelo) => setTimeout(minelo, 600));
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

    strona.przycisk("Cały przepis").click();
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

    strona.przycisk("Cały przepis").click();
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
    strona.przycisk("Uruchom minutnik 30 min: Wyrastanie").click();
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

const gotowane = (strona) =>
  [...strona.dokument.querySelectorAll(".gotujesz")].map((karta) =>
    karta.querySelector(".gotujesz__opis").textContent.replaceAll("\u00a0", " "),
  );

async function otworzStartZGotowaniem(...zapisy) {
  const strona = pomocnik(await otworzStrone({ adres: "#/zakupy" }));
  for (const [danie, zapis] of zapisy) {
    strona.okno.localStorage.setItem(
      `przepisy:gotowanie:${danie}.md`,
      JSON.stringify({ wersja: 1, porcje: null, ...zapis }),
    );
  }
  await strona.przejdz("#/");
  await strona.czekajNa(() => strona.element(".ekran-startowy"), "ekran główny");
  return strona;
}

test("„Gotujesz teraz”: osobna karta dla każdego dania, ostatnio ruszane pierwsze", async () => {
  const teraz = Date.now();
  const curry = "obiady/curry-bataty-kalafior";
  const strona = await otworzStartZGotowaniem(
    [CHLEB, { plik: `${CHLEB}.md`, krok: 3, zmienione: teraz - 60_000 }],
    [curry, { plik: `${curry}-zdrowsze.md`, krok: 8, zmienione: teraz }],
    ["zupy/zupa-massaman", { plik: "zupy/zupa-massaman.md", krok: 1, zmienione: 0 }],
  );
  try {
    // Zdrowsza wersja doczytuje się osobno: jej kroki mają inne nazwy.
    await strona.czekajNa(() => /Szpinak/.test(gotowane(strona)[0]), "nazwa kroku zdrowszej");
    assert.deepEqual(gotowane(strona), [
      "Gotujesz terazCurry z batatów i kalafioraKrok 8 z 9 · Szpinak i doprawienie",
      "Gotujesz terazChleb ziołowy do odrywaniaKrok 3 z 7 · Forma",
    ]);

    strona.dokument.querySelectorAll(".gotujesz a")[1].click();
    await strona.naKrok("Forma");
    strona.okno.history.back();
    await strona.czekajNa(() => strona.element(".przepis"), "„wstecz” do całego przepisu");
    assert.equal(strona.element(".gotuj").textContent, "Wróć do kroku 3");
  } finally {
    await strona.zamknij();
  }
});

test("„Gotujesz teraz”: ✕ usuwa kartę, „Cofnij” ją oddaje", async () => {
  const zmienione = Date.now() - 1000;
  const strona = await otworzStartZGotowaniem([CHLEB, { plik: `${CHLEB}.md`, krok: 0, zmienione }]);
  try {
    assert.match(gotowane(strona)[0], /Przygotuj składniki$/);
    strona.przycisk("Zakończ gotowanie: Chleb ziołowy do odrywania").click();
    assert.deepEqual(gotowane(strona), []);
    assert.equal(strona.zapis(), null);
    strona.przycisk("Cofnij").click();
    assert.equal(gotowane(strona).length, 1);
    assert.equal(strona.zapis().zmienione, zmienione);
    assert.equal(strona.przycisk("Cofnij"), undefined);
  } finally {
    await strona.zamknij();
  }
});

test("„Zakończ gotowanie” wraca do przepisu, „Cofnij” z powrotem do kroku", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    strona.przycisk("Krok 4: Wałkowanie").click();
    strona.przycisk("Zakończ gotowanie").click();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.element(".gotuj").textContent, "▶ Zacznij gotować");
    assert.equal(strona.zapis(), null);

    strona.przycisk("Cofnij").click();
    await strona.naKrok("Wałkowanie");
    assert.equal(strona.zapis().krok, 4);

    // Nowe gotowanie zaczęte po rezygnacji: „Cofnij” znika, żeby go nie nadpisać.
    strona.przycisk("Zakończ gotowanie").click();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    assert.equal(strona.przycisk("Cofnij"), undefined);
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: po powrocie z listy zakupów „wstecz” dalej prowadzi do całego przepisu", async () => {
  const strona = await otworzPrzepis(CHLEB);
  try {
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    strona.dalej();
    await strona.przejdz("#/zakupy");
    await strona.czekajNa(() => strona.element(".koszyk--zamknij"), "lista zakupów");
    const { history } = strona.okno;
    // Przeglądarka przy zmianie „#” zeruje stan wpisu, a happy-dom kopiuje poprzedni.
    history.replaceState(null, "");
    await strona.przejdz(strona.element(".koszyk--zamknij").getAttribute("href"));
    await strona.naKrok("Ciasto");
    history.back();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    assert.equal(strona.element(".gotuj").textContent, "Wróć do kroku 1");
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: podwójne dotknięcie „Gotowe, smacznego!” wraca tylko do przepisu", async () => {
  const strona = await otworzStartZGotowaniem([
    CHLEB,
    { plik: `${CHLEB}.md`, krok: 7, zmienione: Date.now() },
  ]);
  try {
    strona.element(".gotujesz a").click();
    await strona.naKrok("Pieczenie");
    const gotowe = strona.element(".gotowanie__dalej");
    gotowe.click();
    gotowe.click();
    await strona.czekajNa(() => strona.element(".przepis"), "cały przepis");
    await new Promise((koniec) => setTimeout(koniec, 100));
    assert.equal(strona.okno.location.hash, `#/przepis/${CHLEB}`);
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: dymek o niegasnącym ekranie przy każdym rozpoczęciu, bez dymka po powrocie", async () => {
  const blokada = () => ({ released: false, release: async () => {} });
  const strona = pomocnik(
    await otworzStrone({
      adres: `#/przepis/${CHLEB}`,
      wakeLock: { request: async () => blokada() },
    }),
  );
  const dymek = () => strona.element(".dymek")?.textContent;
  const zacznij = async () => {
    await strona.czekajNa(() => strona.element(".gotuj"), "przycisk gotowania");
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
  };
  try {
    await zacznij();
    await strona.czekajNa(dymek, "dymek");
    assert.equal(dymek(), "Ekran nie zgaśnie podczas gotowania");

    strona.element(".dymek").remove();
    strona.przycisk("Cały przepis").click();
    await zacznij();
    await new Promise((minelo) => setTimeout(minelo, 50));
    assert.equal(dymek(), undefined, "powrót do zaczętego");

    strona.przycisk("Zakończ gotowanie").click();
    await zacznij();
    await strona.czekajNa(dymek, "dymek przy nowym gotowaniu");
  } finally {
    await strona.zamknij();
  }
});

test("gotowanie: telefon odmówił blokady ekranu, więc nie ma dymka z obietnicą", async () => {
  const wakeLock = { request: () => Promise.reject(new Error("NotAllowedError")) };
  const strona = pomocnik(await otworzStrone({ adres: `#/przepis/${CHLEB}`, wakeLock }));
  try {
    await strona.czekajNa(() => strona.element(".gotuj"), "przycisk gotowania");
    strona.element(".gotuj").click();
    await strona.naKrok("Przygotuj składniki");
    await new Promise((minelo) => setTimeout(minelo, 50));
    assert.equal(strona.element(".dymek"), null);
  } finally {
    await strona.zamknij();
  }
});
