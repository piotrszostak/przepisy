import { test } from "node:test";
import assert from "node:assert/strict";
import { otworzStrone, wpiszWSzukanie, zaczekajNaZdrowsze } from "./strona-w-tescie.js";

// Główne ścieżki użytkownika na prawdziwej stronie i prawdziwych przepisach (udawana przeglądarka).

function tytulyNaStarcie(strona) {
  return [...strona.dokument.querySelectorAll(".pozycja:not([hidden]) h2")].map((h) =>
    h.textContent.trim(),
  );
}

test("start: przepisy od A do Z, kategorie w kolejności ze spisu", async () => {
  const strona = await otworzStrone();
  try {
    const wybrane = [
      "Chleb ziołowy do odrywania",
      "Curry z batatów i kalafiora",
      "Jagodzianki z kruszonką",
      "Kasza manna na mleku",
      "Zupa massaman z ciecierzycą",
    ];
    assert.deepEqual(
      tytulyNaStarcie(strona).filter((tytul) => wybrane.includes(tytul)),
      wybrane,
    );
    const filtry = [...strona.dokument.querySelectorAll(".filtr__pastylka")];
    assert.deepEqual(
      filtry.slice(0, 3).map((przycisk) => przycisk.textContent),
      ["Wszystkie", "Wypieki", "Obiady"],
    );
  } finally {
    await strona.zamknij();
  }
});

test("start: przełącznik w stopce zmienia motyw i zapamiętuje wybór", async () => {
  const strona = await otworzStrone();
  try {
    const przelacznik = strona.element('.stopka [role="switch"]');
    assert.equal(przelacznik.getAttribute("aria-label"), "Ciemny motyw");
    assert.equal(przelacznik.getAttribute("aria-checked"), "false");
    for (const [ciemny, motyw] of [
      ["true", "ciemny"],
      ["false", "jasny"],
    ]) {
      przelacznik.click();
      assert.equal(przelacznik.getAttribute("aria-checked"), ciemny);
      assert.equal(strona.dokument.documentElement.dataset.motyw, motyw);
      assert.equal(strona.okno.localStorage.getItem("przepisy:motyw"), motyw);
    }
  } finally {
    await strona.zamknij();
  }
});

test("start: stopka prowadzi do repozytorium i podaje autora", async () => {
  const strona = await otworzStrone();
  try {
    assert.equal(
      strona.element(".stopka a").getAttribute("href"),
      "https://github.com/piotrszostak/przepisy",
    );
    assert.equal(strona.element(".stopka a").textContent, "Zobacz przepisy w repozytorium");
    assert.match(strona.element(".stopka").textContent, /© 2026 Piotr Szostak/);
  } finally {
    await strona.zamknij();
  }
});

test("start: spis z README, filtr kategorii i szukanie po składniku", async () => {
  const strona = await otworzStrone();
  try {
    const wszystkie = tytulyNaStarcie(strona);
    assert.ok(wszystkie.includes("Chleb ziołowy do odrywania"));
    assert.ok(wszystkie.includes("Curry z batatów i kalafiora"));

    strona.przycisk("Obiady").click();
    await strona.czekajNa(() => tytulyNaStarcie(strona).length < wszystkie.length, "filtr");
    assert.deepEqual(tytulyNaStarcie(strona), ["Curry z batatów i kalafiora"]);

    strona.przycisk("Wszystkie").click();
    await zaczekajNaZdrowsze(strona);
    wpiszWSzukanie(strona, "twaróg");
    assert.deepEqual(tytulyNaStarcie(strona), ["Serniczki"]);
  } finally {
    await strona.zamknij();
  }
});

test("przepis: „odznacz wszystkie” działa dopiero po zaznaczeniu i zdejmuje wszystkie", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/wypieki/chleb-ziolowy" });
  try {
    await strona.czekajNa(() => strona.przycisk("Odznacz wszystkie"), "lista składników");
    const odznacz = strona.przycisk("Odznacz wszystkie");
    assert.equal(odznacz.disabled, true, "nic nie zaznaczone");
    const pola = [...strona.dokument.querySelectorAll(".skladnik__pole")];
    pola[0].click();
    pola[1].click();
    assert.equal(odznacz.disabled, false);
    odznacz.click();
    assert.ok(pola.every((pole) => !pole.checked));
    assert.equal(odznacz.disabled, true);
  } finally {
    await strona.zamknij();
  }
});

test("przepis: więcej porcji przelicza składniki, także linię z „+ trochę”", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/wypieki/chleb-ziolowy" });
  try {
    await strona.czekajNa(() => strona.przycisk("Więcej porcji"), "przycisk porcji");
    assert.match(strona.tekst(), /600 g mąki pszennej typ 450–550 \+ trochę/);
    const pole = strona.element('.skladnik input[type="checkbox"]');
    assert.match(pole.getAttribute("aria-label") ?? "", /\S/, "pole składnika bez nazwy");
    strona.przycisk("Więcej porcji").click();
    await strona.czekajNa(() => strona.tekst().includes("21 kawałków"), "21 kawałków");
    assert.match(strona.tekst(), /630 g mąki pszennej typ 450–550 \+ trochę/);
    assert.match(strona.tekst(), /Ilości w krokach są na 20 kawałków/);
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: przepis dodany z ekranu przepisu daje składniki do kupienia", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/sniadania-i-desery/placki-owsiane" });
  try {
    await strona.czekajNa(() => strona.przycisk("+ Do zakupów"), "przycisk do zakupów");
    strona.przycisk("+ Do zakupów").click();
    await strona.czekajNa(() => strona.przycisk("✓ Na liście · otwórz →"), "potwierdzenie");

    await strona.przejdz("#/zakupy");
    await strona.czekajNa(() => strona.tekst().includes("Lista zakupów"), "lista zakupów");
    const tekst = strona.tekst();
    assert.match(tekst, /Płatki owsiane/);
    assert.match(tekst, /Sprawdź w domu[\s\S]*Olej rzepakowy/);
    assert.doesNotMatch(tekst, /Masło klarowane/);
    const pola = [...strona.dokument.querySelectorAll('.dzial input[type="checkbox"]')];
    assert.ok(pola.length > 0);
    for (const pole of pola) {
      const nazwa = pole.closest("label").querySelector(".zakup__nazwa").textContent;
      assert.match(pole.getAttribute("aria-label") ?? "", new RegExp(nazwa), "pole bez nazwy");
    }
    assert.match(tekst, /Banany/);
    assert.doesNotMatch(tekst, /Jabłka/);

    strona.element(".pastylka-przepisu__tytul").click();
    strona.przycisk("Jabłkowy").click();
    await strona.czekajNa(() => strona.tekst().includes("Jabłka"), "jabłka na liście");
    assert.doesNotMatch(strona.tekst(), /Banany/);
    assert.equal(strona.przycisk("Jabłkowy").getAttribute("aria-pressed"), "true");

    const zapis = JSON.parse(strona.okno.localStorage.getItem("przepisy:lista"));
    assert.deepEqual(
      zapis.przepisy.map((p) => [p.plik, p.wariant]),
      [["sniadania-i-desery/placki-owsiane.md", "Wariant jabłkowy"]],
    );
  } finally {
    await strona.zamknij();
  }
});

test("minutnik: po upływie czasu alarm, „ok” go kończy i usuwa minutnik", async () => {
  const minutnik = { id: 1, nazwa: "pieczenie", koniec: Date.now() - 1000 };
  const strona = await otworzStrone();
  try {
    // Jak minutnik nastawiony wcześniej: wpis w pamięci, a minutnik czyta ją przy powrocie na start.
    strona.okno.localStorage.setItem("przepisy:minutniki", JSON.stringify([minutnik]));
    await strona.przejdz("#/");
    const alarm = await strona.czekajNa(() => strona.element("dialog.alarm[open]"), "alarm");
    assert.match(alarm.textContent, /Pieczenie – czas!/);
    [...alarm.querySelectorAll("button")].find((b) => b.textContent === "OK").click();
    assert.equal(strona.element("dialog.alarm").open, false);
    assert.deepEqual(JSON.parse(strona.okno.localStorage.getItem("przepisy:minutniki")), []);
  } finally {
    await strona.zamknij();
  }
});

test("okno minutnika: najbliższy w dużym kółku, „dalej” przenosi do kółka, „+1 min” wydłuża", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/wypieki/chleb-ziolowy" });
  try {
    const wyrastanie = "Uruchom minutnik 30 min: Wyrastanie";
    await strona.czekajNa(() => strona.przycisk(wyrastanie), "czas w kroku");
    strona.przycisk(wyrastanie).click();
    strona.przycisk("Uruchom minutnik 15 min: Pieczenie").click();
    strona.przycisk("Minutniki").click();

    const okno = strona.element("dialog.okno-minutnika[open]");
    const wKolku = () => okno.querySelector(".okno-minutnika__nazwa").textContent;
    assert.equal(wKolku(), "Pieczenie");
    assert.match(okno.querySelector(".okno-minutnika__z").textContent, /z 15 min/);
    assert.ok(strona.przycisk("Pokaż w kółku: Wyrastanie"));

    strona.przycisk("Pokaż w kółku: Wyrastanie").click();
    assert.equal(wKolku(), "Wyrastanie");
    assert.ok(strona.przycisk("Pokaż w kółku: Pieczenie"));

    strona.przycisk("Dodaj minutę: Wyrastanie").click();
    assert.equal(wKolku(), "Wyrastanie");
    assert.match(okno.querySelector(".okno-minutnika__z").textContent, /z 31 min/);

    // Dotknięcie nazwy w kółku: nazwę pisze się w tym samym miejscu, Enter zapisuje nową.
    strona.przycisk("Zmień nazwę: Wyrastanie").click();
    const pole = okno.querySelector(".okno-minutnika__nazwa-pole");
    assert.equal(pole.textContent, "Wyrastanie");
    pole.textContent = "drugie wyrastanie";
    pole.dispatchEvent(new strona.okno.KeyboardEvent("keydown", { key: "Enter" }));
    assert.equal(wKolku(), "drugie wyrastanie");
    // Pozostałe minutniki bez napisu „dalej”: widać, że to inne minutniki.
    const etykiety = [...okno.querySelectorAll(".okno-minutnika__etykieta")];
    assert.deepEqual(
      etykiety.map((e) => e.textContent),
      ["Nowy"],
    );
  } finally {
    await strona.zamknij();
  }
});

test("alarm: na dole minutniki, które liczą dalej", async () => {
  const teraz = Date.now();
  const strona = await otworzStrone();
  try {
    strona.okno.localStorage.setItem(
      "przepisy:minutniki",
      JSON.stringify([
        { id: 1, nazwa: "pieczenie", koniec: teraz - 1000, calosc: 15 * 60_000 },
        { id: 2, nazwa: "wyrastanie", koniec: teraz + 10 * 60_000, calosc: 30 * 60_000 },
        { id: 3, nazwa: "ryż", koniec: teraz + 600, calosc: 10 * 60_000 },
      ]),
    );
    await strona.przejdz("#/");
    const alarm = await strona.czekajNa(() => strona.element("dialog.alarm[open]"), "alarm");
    assert.match(alarm.textContent, /Minęło 15 min/);
    // Po czasie: ile minęło od końca, liczone dalej (po odblokowaniu telefonu widać, kiedy się skończył).
    assert.match(alarm.querySelector(".alarm__po-czasie").textContent, /^\+0:0\d$/);
    const dalej = alarm.querySelector(".alarm__dalej");
    assert.match(dalej.textContent, /wyrastanie\s*\d+:\d\d/);
    assert.doesNotMatch(dalej.textContent, /dalej liczą/);
    assert.doesNotMatch(dalej.textContent, /pieczenie/);

    // „ryż” kończy się w trakcie alarmu: kafelek zostaje, w kolorze alarmu, z licznikiem po czasie.
    const kafelRyzu = () =>
      [...dalej.querySelectorAll(".alarm__kafel")].find((k) => k.textContent.includes("ryż"));
    await strona.czekajNa(
      () => /\+0:0\d/.test(kafelRyzu()?.textContent ?? ""),
      "licznik po czasie na kafelku ryżu",
    );
    assert.ok(kafelRyzu().classList.contains("alarm__kafel--koniec"));
    assert.match(kafelRyzu().querySelector(".alarm__czas").textContent, /^\+\d+:\d\d$/);
    // Pigułka: liczące „wyrastanie”, a nie minięte „pieczenie” („⏲️ 0:00 +1”).
    const pigulka = strona.element(".pigulka-minutnika").textContent;
    // „+1” to „ryż”: skończony, ale na liście do swojego „ok”.
    assert.match(pigulka, /^⏲️ \d+:\d\d \+1$/);
    assert.doesNotMatch(pigulka, /⏲️ 0:00/);
  } finally {
    await strona.zamknij();
  }
});

test("złe adresy: zepsuty prowadzi na start, nieznany przepis – komunikat bez internetu", async () => {
  const strona = await otworzStrone({ adres: "#/%" });
  try {
    assert.ok(tytulyNaStarcie(strona).length > 0);
    await strona.przejdz("#/przepis/nie/ma");
    await strona.czekajNa(() => strona.tekst().includes("Nie ma takiego przepisu"), "komunikat");
    assert.doesNotMatch(strona.tekst(), /połączenie z internetem/);
  } finally {
    await strona.zamknij();
  }
});

async function otworzZakupy(przepisy) {
  const strona = await otworzStrone();
  // Pamięć przeglądarki dopiero po wczytaniu: znika przy przejściu na adres.
  strona.okno.localStorage.setItem(
    "przepisy:lista",
    JSON.stringify({ wersja: 1, przepisy, odhaczone: [], dopisane: [] }),
  );
  await strona.przejdz("#/zakupy");
  await strona.czekajNa(() => strona.element(".zakup"), "składniki na liście");
  const wiersz = (nazwa) =>
    [...strona.dokument.querySelectorAll(".zakup")].find(
      (jeden) => jeden.querySelector(".zakup__nazwa").textContent === nazwa,
    );
  return { strona, wiersz };
}

const OMLET_CESARSKI = {
  plik: "sniadania-i-desery/omlet-cesarski.md",
  porcje: 2,
  zdrowsza: false,
};

test("lista zakupów: składniki opcjonalne są oznaczone przy ilości", async () => {
  const { strona, wiersz } = await otworzZakupy([OMLET_CESARSKI]);
  try {
    const ilosc = (nazwa) => wiersz(nazwa).querySelector(".zakup__ilosc").textContent;
    assert.equal(ilosc("Rum"), "30 ml · opcjonalnie");
    assert.equal(ilosc("Rodzynki"), "20 g · opcjonalnie");
    assert.doesNotMatch(ilosc("Jajka"), /opcjonalnie/);
    assert.equal(strona.element(".zakup__przepisy"), null, "jeden przepis – bez dopisku");
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: odhaczony produkt zostaje na miejscu, także po ponownym wejściu", async () => {
  const { strona, wiersz } = await otworzZakupy([OMLET_CESARSKI]);
  try {
    const kolejnosc = () =>
      [...strona.dokument.querySelectorAll(".zakup__nazwa")].map((nazwa) => nazwa.textContent);
    const pole = (nazwa) => wiersz(nazwa).querySelector("input");
    const przed = kolejnosc();
    const pierwszy = strona.element(".dzial__lista:has(.zakup + .zakup) .zakup__nazwa").textContent;

    const klikniete = pole(pierwszy);
    klikniete.click();
    assert.equal(pole(pierwszy), klikniete, "to samo pole, więc fokus nie ginie");
    assert.equal(klikniete.checked, true);
    assert.deepEqual(kolejnosc(), przed);

    await strona.przejdz("#/");
    await strona.czekajNa(() => !strona.element(".zakup"), "ekran startowy");
    await strona.przejdz("#/zakupy");
    await strona.czekajNa(() => strona.element(".zakup"), "składniki na liście");
    assert.equal(pole(pierwszy).checked, true);
    assert.deepEqual(kolejnosc(), przed);
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: przy dwóch przepisach dopisek, z którego jest składnik", async () => {
  const { strona, wiersz } = await otworzZakupy([
    OMLET_CESARSKI,
    { plik: "sniadania-i-desery/nalesniki.md", porcje: 4, zdrowsza: false },
  ]);
  try {
    const zPrzepisow = (nazwa) => wiersz(nazwa).querySelector(".zakup__przepisy").textContent;
    assert.equal(zPrzepisow("Rum"), "Omlet cesarski");
    assert.equal(zPrzepisow("Jajka"), "Omlet cesarski, Naleśniki");
  } finally {
    await strona.zamknij();
  }
});

test("zdrowsza wersja: zwinięta linia z listą zmian, w obu wersjach i z porcjami", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/obiady/curry-bataty-kalafior" });
  const linia = () => strona.element(".roznice summary")?.textContent;
  const pozycje = () =>
    [...strona.dokument.querySelectorAll(".roznice li")].map((li) =>
      li.textContent.replaceAll("\u00a0", " "),
    );
  try {
    await strona.czekajNa(() => /\d/.test(linia() ?? ""), "liczba zmian");
    assert.equal(linia(), "Co się zmienia: 6 składników");
    assert.equal(strona.element(".roznice").open, false);
    assert.ok(pozycje().includes("Orzechy nerkowca70 → 40 g"), pozycje().join("; "));
    assert.ok(pozycje().includes("+ Ciecierzyca1 puszka"), pozycje().join("; "));

    strona.przycisk("Więcej porcji").click();
    assert.ok(pozycje().includes("Orzechy nerkowca88 → 50 g"), pozycje().join("; "));

    strona.element(".roznice").open = true;
    strona.element(".roznice").dispatchEvent(new strona.okno.Event("toggle"));
    strona.przycisk("Zdrowsza").click();
    await strona.czekajNa(
      () => strona.tekst().includes("125 g świeżego szpinaku"),
      "zdrowsza wersja",
    );
    await strona.czekajNa(() => /\d/.test(linia() ?? ""), "liczba zmian w zdrowszej");
    assert.equal(strona.element(".roznice").open, true, "otwarta lista zostaje otwarta");
    assert.ok(pozycje().includes("Orzechy nerkowca88 → 50 g"), pozycje().join("; "));
  } finally {
    await strona.zamknij();
  }
});

test("przepis bez zdrowszej wersji nie ma linii zmian", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/sniadania-i-desery/placki-owsiane" });
  try {
    await strona.czekajNa(() => strona.przycisk("+ Do zakupów"), "przepis");
    assert.equal(strona.element(".roznice"), null);
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: pasek „W koszyku” liczy rzeczy do kupienia, bez „Sprawdź w domu”", async () => {
  const { strona } = await otworzZakupy([OMLET_CESARSKI]);
  try {
    const pasek = () => strona.element(".w-koszyku").textContent;
    const doKupienia = [...strona.dokument.querySelectorAll(".dzial--sklep .skladnik__pole")];
    const ile = doKupienia.length;
    assert.ok(ile > 1);
    assert.equal(pasek(), `W koszyku 0 z ${ile}`);

    strona.element(".dzial--dom .skladnik__pole").click();
    assert.equal(pasek(), `W koszyku 0 z ${ile}`);
    doKupienia[0].click();
    assert.equal(pasek(), `W koszyku 1 z ${ile}`);
    assert.equal(strona.element(".w-koszyku progress").value, 1);
    doKupienia[0].click();
    assert.equal(pasek(), `W koszyku 0 z ${ile}`);
    for (const pole of doKupienia) pole.click();
    assert.equal(pasek(), "Wszystko kupione 🎉");

    strona.przycisk("Nowa lista").click();
    await strona.czekajNa(() => strona.tekst().includes("Lista jest pusta"), "pusta lista");
    assert.equal(strona.element(".w-koszyku"), null, "pusta lista bez paska");
  } finally {
    await strona.zamknij();
  }
});

test("start: ikonka 🛒 na karcie przepisu z listy zakupów, znika po usunięciu z listy", async () => {
  const { strona } = await otworzZakupy([{ ...OMLET_CESARSKI, zdrowsza: true }]);
  const zeZnaczkiem = () =>
    [...strona.dokument.querySelectorAll(".pozycja:has(.karta__na-liscie) h2")].map((h) =>
      h.textContent.trim(),
    );
  try {
    await strona.przejdz("#/");
    assert.deepEqual(zeZnaczkiem(), ["Omlet cesarski (Kaiserschmarrn)"]);
    assert.equal(
      strona.element(".karta__na-liscie").getAttribute("aria-label"),
      "Na liście zakupów",
    );
    await strona.przejdz("#/zakupy");
    await strona.czekajNa(() => strona.element(".pastylka-przepisu__usun"), "lista zakupów");
    strona.element(".pastylka-przepisu__usun").click();
    await strona.przejdz("#/");
    assert.deepEqual(zeZnaczkiem(), []);
  } finally {
    await strona.zamknij();
  }
});

const kartaPrzepisu = (strona, tytul) =>
  [...strona.dokument.querySelectorAll(".pozycja:not([hidden])")].find(
    (pozycja) => pozycja.querySelector("h2").textContent === tytul,
  );

test("szukanie: składnik tylko ze zdrowszej wersji daje kartę z dopiskiem, która ją otwiera", async () => {
  const strona = await otworzStrone();
  const curry = () => kartaPrzepisu(strona, "Curry z batatów i kalafiora");
  const adres = () => curry().querySelector("a").getAttribute("href");
  try {
    wpiszWSzukanie(strona, "ciecierzyca");
    await strona.czekajNa(curry, "curry w wynikach");
    assert.match(curry().textContent, /w zdrowszej wersji/);
    assert.equal(adres(), "#/przepis/obiady/curry-bataty-kalafior-zdrowsze");
    // Zupa ma ciecierzycę w zwykłej wersji, więc jej karta się nie zmienia.
    const zupa = kartaPrzepisu(strona, "Zupa massaman z ciecierzycą");
    assert.doesNotMatch(zupa.textContent, /w zdrowszej wersji/);
    assert.equal(zupa.querySelector("a").getAttribute("href"), "#/przepis/zupy/zupa-massaman");

    wpiszWSzukanie(strona, "kalafior");
    assert.doesNotMatch(curry().textContent, /w zdrowszej wersji/);
    assert.equal(adres(), "#/przepis/obiady/curry-bataty-kalafior");
  } finally {
    await strona.zamknij();
  }
});

test("szukanie: słowo zostaje po zajrzeniu do przepisu, znika po dodaniu do zakupów i rozpoczęciu gotowania", async () => {
  const strona = await otworzStrone();
  const pole = () => strona.element('input[type="search"]');
  const otworzNalesniki = async () => {
    await strona.przejdz("#/przepis/sniadania-i-desery/nalesniki");
    await strona.czekajNa(() => strona.element(".przepis"), "przepis");
  };
  const wrocNaStart = async () => {
    await strona.przejdz("#/");
    await strona.czekajNa(pole, "ekran startowy");
  };
  try {
    const wszystkie = tytulyNaStarcie(strona).length;
    await zaczekajNaZdrowsze(strona);
    wpiszWSzukanie(strona, "naleśniki");
    await otworzNalesniki();
    await wrocNaStart();
    assert.equal(pole().value, "naleśniki");
    assert.ok(tytulyNaStarcie(strona).length < wszystkie);

    await otworzNalesniki();
    strona.element(".skladniki .do-zakupow").click();
    await wrocNaStart();
    assert.equal(pole().value, "");
    assert.equal(tytulyNaStarcie(strona).length, wszystkie);

    wpiszWSzukanie(strona, "naleśniki");
    await otworzNalesniki();
    strona.element(".gotuj").click();
    await strona.czekajNa(() => strona.element(".gotowanie"), "gotowanie");
    await wrocNaStart();
    assert.equal(pole().value, "");
    assert.equal(tytulyNaStarcie(strona).length, wszystkie);
  } finally {
    await strona.zamknij();
  }
});

test("szukanie: bez zdrowszych wersji (brak sieci) „Nic nie pasuje” mówi, czego nie sprawdzono", async () => {
  const strona = await otworzStrone();
  const brak = () => strona.element(".szukaj__brak").textContent;
  try {
    const pobierz = strona.okno.fetch;
    strona.okno.fetch = () => Promise.reject(new TypeError("Failed to fetch"));
    wpiszWSzukanie(strona, "xyzxyz");
    await strona.czekajNa(() => /Nic nie pasuje do „xyzxyz”/.test(brak()), "brak wyników");
    assert.match(brak(), /Nie udało się sprawdzić zdrowszych wersji/);

    // Sieć wróciła: następna litera próbuje jeszcze raz.
    strona.okno.fetch = pobierz;
    wpiszWSzukanie(strona, "xyzxyzx");
    await strona.czekajNa(() => brak() === "Nic nie pasuje do „xyzxyzx”.", "ponowne pobranie");
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: przepis zwinięty do nazwy, porcji i wersji, rozwinięcie zostaje po zmianie", async () => {
  const { strona } = await otworzZakupy([OMLET_CESARSKI]);
  const naglowek = () => strona.element(".pastylka-przepisu__tytul");
  const sterowanie = () => strona.element(".pastylka-przepisu__dol");
  try {
    assert.match(naglowek().textContent, /Omlet cesarski.*2 porcje · zwykła/);
    assert.equal(naglowek().getAttribute("aria-expanded"), "false");
    assert.equal(sterowanie().hidden, true);
    assert.ok(strona.element(".pastylka-przepisu__usun"), "✕ widać bez rozwijania");

    naglowek().click();
    assert.equal(naglowek().getAttribute("aria-expanded"), "true");
    assert.equal(sterowanie().hidden, false);
    strona.przycisk("Więcej porcji").click();
    await strona.czekajNa(() => /3 porcje · zwykła/.test(naglowek().textContent), "3 porcje");
    assert.equal(sterowanie().hidden, false, "zmiana porcji nie zwija przepisu");

    strona.przycisk("Zdrowsza").click();
    await strona.czekajNa(() => /3 porcje · zdrowsza/.test(naglowek().textContent), "zdrowsza");
    assert.equal(
      strona.przycisk("Otwórz przepis").getAttribute("href"),
      "#/przepis/sniadania-i-desery/omlet-cesarski-zdrowsze",
    );

    naglowek().click();
    assert.equal(sterowanie().hidden, true);
  } finally {
    await strona.zamknij();
  }
});
