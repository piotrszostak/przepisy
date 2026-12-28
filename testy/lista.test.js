import { test } from "node:test";
import assert from "node:assert/strict";
import { czytajPrzepis, opisIlosci, warianty } from "../strona/przepisy.js";
import {
  ustawPrzepis,
  dopisz,
  pustaLista,
  przelaczOdhaczenie,
  usunPrzepis,
  wczytajListe,
  wpisPrzepisu,
  zapiszListe,
  zlozListe,
  zmienPorcje,
  zmienWariant,
  zmienWersje,
} from "../strona/lista.js";

function magazyn(poczatek = {}) {
  const dane = new Map(Object.entries(poczatek));
  return {
    getItem: (klucz) => dane.get(klucz) ?? null,
    setItem: (klucz, wartosc) => dane.set(klucz, String(wartosc)),
    removeItem: (klucz) => dane.delete(klucz),
    dane,
  };
}

function przepis(metryczka, ...linie) {
  const md = `# Test\n\n**${metryczka}**\n\n## Składniki\n\n${linie
    .map((linia) => `- [ ] ${linia}`)
    .join("\n")}\n`;
  return czytajPrzepis(md, "x.md");
}

const SLOWNIK = [
  { frazy: ["mąki pszennej"], naLiscie: "Mąka pszenna", emoji: "🌾", dzial: "Suche", wDomu: false },
  { frazy: ["mleka"], naLiscie: "Mleko", emoji: "🥛", dzial: "Nabiał", wDomu: false },
  { frazy: ["oleju"], naLiscie: "Olej", emoji: "🫒", dzial: "Przyprawy", wDomu: true },
  {
    frazy: ["ząbki czosnku", "czosnku"],
    naLiscie: "Czosnek",
    emoji: "🧄",
    dzial: "Warzywa",
    wDomu: false,
  },
  { frazy: ["jajka"], naLiscie: "Jajka", emoji: "🥚", dzial: "Nabiał", wDomu: false },
];

function dopasuj(nazwa) {
  return SLOWNIK.find((wpis) => wpis.frazy.some((fraza) => nazwa.includes(fraza))) ?? null;
}

const CIASTO = przepis(
  "4 porcje · trudność łatwa",
  "500 g mąki pszennej",
  "120 ml mleka + 1 łyżka *(letnie)*",
  "2–3 ząbki czosnku",
  "2 jajka",
  "1 łyżka oleju",
);
const PLACEK = przepis(
  "8 kawałków · trudność łatwa",
  "1 kg mąki pszennej typ 650",
  "0,5 l mleka",
  "50 ml oleju",
  "garść rodzynek",
);
const PLACEK_ZDROWSZY = przepis("8 kawałków · trudność łatwa", "300 g mąki pszennej");

const OMLET = czytajPrzepis(
  [
    "# Omlet",
    "",
    "**2 porcje · trudność łatwa**",
    "",
    "## Składniki",
    "",
    "- [ ] 2 jajka",
    "",
    "### Wariant mleczny",
    "",
    "- [ ] 100 ml mleka",
    "",
    "### Wariant czosnkowy",
    "",
    "- [ ] 2 ząbki czosnku",
    "- [ ] 50 ml mleka",
    "",
  ].join("\n"),
  "omlet.md",
);

const PRZEPISY = new Map([
  ["ciasto.md", { przepis: CIASTO, zdrowszy: null }],
  ["placek.md", { przepis: PLACEK, zdrowszy: PLACEK_ZDROWSZY }],
  ["omlet.md", { przepis: OMLET, zdrowszy: null }],
]);

function pozycje(zlozona) {
  return Object.fromEntries(
    [...zlozona.dzialy, { nazwa: "Sprawdź w domu", pozycje: zlozona.wDomu }].flatMap(
      ({ pozycje: lista }) => lista.map((pozycja) => [pozycja.nazwa, pozycja.ilosc]),
    ),
  );
}

test("opisIlosci: zaokrąglenie, odmiana i zamiana na kg i l", () => {
  assert.equal(opisIlosci(860, "g"), "860 g");
  assert.equal(opisIlosci(1250, "g"), "1,3 kg");
  assert.equal(opisIlosci(1000, "ml"), "1 l");
  assert.equal(opisIlosci(2, "łyżeczka"), "2 łyżeczki");
  assert.equal(opisIlosci(0.5, "łyżeczka"), "½ łyżeczki");
  assert.equal(opisIlosci(5, "ząbek"), "5 ząbków");
  assert.equal(opisIlosci(2.4, null), "3");
});

test("opisIlosci: suma szklanek do ⅓ i ⅔", () => {
  assert.equal(opisIlosci(1 / 3 + 1 / 3, "szklanka"), "⅔ szklanki");
  assert.equal(opisIlosci(4 / 3, "szklanka"), "1⅓ szklanki");
});

test("opisIlosci: puszki zawsze całe, do najbliższej", () => {
  assert.equal(opisIlosci(1.25, "puszka"), "1 puszka");
  assert.equal(opisIlosci(1.5, "puszka"), "2 puszki");
  assert.equal(opisIlosci(0.25, "puszka"), "1 puszka");
});

test("lista: przepis z ekranu przepisu – drugi raz zastępuje porcje i wersję, miejsce zostaje", () => {
  let lista = ustawPrzepis(pustaLista(), "ciasto.md", 4);
  assert.deepEqual(lista.przepisy, [{ plik: "ciasto.md", porcje: 4, zdrowsza: false }]);
  lista = ustawPrzepis(lista, "placek.md", 8, true);
  lista = ustawPrzepis(lista, "ciasto.md", 6, true);
  assert.deepEqual(lista.przepisy, [
    { plik: "ciasto.md", porcje: 6, zdrowsza: true },
    { plik: "placek.md", porcje: 8, zdrowsza: true },
  ]);
  assert.deepEqual(wpisPrzepisu(lista, "placek.md"), {
    plik: "placek.md",
    porcje: 8,
    zdrowsza: true,
  });
  assert.equal(wpisPrzepisu(lista, "brak.md"), null);
  lista = usunPrzepis(lista, "placek.md");
  lista = zmienPorcje(lista, "ciasto.md", 2);
  lista = zmienWersje(lista, "ciasto.md", true);
  assert.deepEqual(lista.przepisy, [{ plik: "ciasto.md", porcje: 2, zdrowsza: true }]);
  assert.deepEqual(usunPrzepis(lista, "ciasto.md").przepisy, []);
});

test("lista: porcje co najmniej 1", () => {
  const lista = zmienPorcje(ustawPrzepis(pustaLista(), "ciasto.md", 4), "ciasto.md", 0);
  assert.equal(lista.przepisy[0].porcje, 1);
});

test("zlozListe: przeliczenie porcji, górna wartość zakresu, pierwsza ilość z linii z „+”", () => {
  const lista = ustawPrzepis(pustaLista(), "ciasto.md", 8);
  const zlozona = zlozListe(lista, PRZEPISY, dopasuj);
  assert.deepEqual(pozycje(zlozona), {
    "Mąka pszenna": "1 kg",
    Mleko: "240 ml",
    Czosnek: "6 ząbków",
    Jajka: "4",
    Olej: "2 łyżki",
  });
});

test("zlozListe: sumowanie g z kg i ml z l, różne jednostki obok siebie, nieznane do Inne", () => {
  let lista = ustawPrzepis(pustaLista(), "ciasto.md", 4);
  lista = ustawPrzepis(lista, "placek.md", 8);
  const zlozona = zlozListe(lista, PRZEPISY, dopasuj);
  const wynik = pozycje(zlozona);
  assert.equal(wynik["Mąka pszenna"], "1,5 kg");
  assert.equal(wynik.Mleko, "620 ml");
  assert.equal(wynik.Olej, "50 ml + 1 łyżka");
  assert.equal(wynik["garść rodzynek"], "");
  assert.deepEqual(
    zlozona.dzialy.map(({ nazwa }) => nazwa),
    ["Suche", "Nabiał", "Warzywa", "Inne"],
  );
  assert.deepEqual(
    zlozona.wDomu.map(({ nazwa }) => nazwa),
    ["Olej"],
  );
});

test("zlozListe: kolejność działów według słownika, gdy podana", () => {
  const lista = ustawPrzepis(pustaLista(), "ciasto.md", 4);
  const zlozona = zlozListe(lista, PRZEPISY, dopasuj, ["Warzywa", "Nabiał", "Suche"]);
  assert.deepEqual(
    zlozona.dzialy.map(({ nazwa }) => nazwa),
    ["Warzywa", "Nabiał", "Suche"],
  );
});

test("zlozListe: zdrowsza wersja bierze składniki z drugiego pliku", () => {
  const lista = zmienWersje(ustawPrzepis(pustaLista(), "placek.md", 4), "placek.md", true);
  assert.deepEqual(pozycje(zlozListe(lista, PRZEPISY, dopasuj)), { "Mąka pszenna": "150 g" });
});

test("warianty: grupy „Wariant …” w kolejności z przepisu; przepis bez nich nie ma wariantów", () => {
  assert.deepEqual(warianty(OMLET), ["Wariant mleczny", "Wariant czosnkowy"]);
  assert.deepEqual(warianty(CIASTO), []);
});

test("zlozListe: bez wyboru pierwszy wariant, baza zawsze", () => {
  const lista = ustawPrzepis(pustaLista(), "omlet.md", 2);
  assert.deepEqual(pozycje(zlozListe(lista, PRZEPISY, dopasuj)), {
    Jajka: "2",
    Mleko: "100 ml",
  });
});

test("zlozListe: wybrany wariant zastępuje składniki pozostałych", () => {
  const lista = zmienWariant(
    ustawPrzepis(pustaLista(), "omlet.md", 2),
    "omlet.md",
    "Wariant czosnkowy",
  );
  assert.deepEqual(pozycje(zlozListe(lista, PRZEPISY, dopasuj)), {
    Jajka: "2",
    Czosnek: "2 ząbki",
    Mleko: "50 ml",
  });
});

test("zlozListe: nieznany wariant (np. po zmianie przepisu) liczy się jak pierwszy", () => {
  const lista = zmienWariant(ustawPrzepis(pustaLista(), "omlet.md", 2), "omlet.md", "Wariant x");
  assert.deepEqual(pozycje(zlozListe(lista, PRZEPISY, dopasuj)), {
    Jajka: "2",
    Mleko: "100 ml",
  });
});

const RUM = przepis("4 porcje · trudność łatwa", "30 ml rumu *(2 łyżki; opcjonalnie)*", "3 jajka");
const PONCZ = przepis(
  "4 porcje · trudność łatwa",
  "100 ml rumu",
  "1 jajka *(Opcjonalnie, do piany)*",
);
const Z_RUMEM = new Map([
  ["rum.md", { tytul: "Omlet z rumem", przepis: RUM, zdrowszy: null }],
  ["poncz.md", { tytul: "Poncz", przepis: PONCZ, zdrowszy: null }],
]);
const opcjonalne = (zlozona) =>
  Object.fromEntries(
    zlozona.dzialy.flatMap(({ pozycje: lista }) =>
      lista.map(({ nazwa, opcjonalna }) => [nazwa, opcjonalna]),
    ),
  );

test("zlozListe: składnik z dopiskiem „opcjonalnie” jest oznaczony", () => {
  const lista = ustawPrzepis(pustaLista(), "rum.md", 4);
  assert.deepEqual(opcjonalne(zlozListe(lista, Z_RUMEM, dopasuj)), { rumu: true, Jajka: false });
});

test("zlozListe: opcjonalny w jednym przepisie i wymagany w drugim jest wymagany", () => {
  for (const kolejnosc of [
    ["rum.md", "poncz.md"],
    ["poncz.md", "rum.md"],
  ]) {
    const lista = kolejnosc.reduce((l, plik) => ustawPrzepis(l, plik, 4), pustaLista());
    const zlozona = zlozListe(lista, Z_RUMEM, dopasuj);
    assert.deepEqual(opcjonalne(zlozona), { rumu: false, Jajka: false });
    assert.equal(pozycje(zlozona).rumu, "130 ml");
  }
});

const zrodla = (zlozona) =>
  Object.fromEntries(
    [...zlozona.dzialy.flatMap(({ pozycje: lista }) => lista), ...zlozona.wDomu].map(
      ({ nazwa, zPrzepisow }) => [nazwa, zPrzepisow],
    ),
  );

test("zlozListe: przy kilku przepisach pozycja mówi, z których jest", () => {
  let lista = ustawPrzepis(pustaLista(), "rum.md", 4);
  assert.deepEqual(zrodla(zlozListe(lista, Z_RUMEM, dopasuj)), { rumu: [], Jajka: [] });

  lista = ustawPrzepis(lista, "poncz.md", 4);
  assert.deepEqual(zrodla(zlozListe(lista, Z_RUMEM, dopasuj)), {
    rumu: ["Omlet z rumem", "Poncz"],
    Jajka: ["Omlet z rumem", "Poncz"],
  });
});

test("zlozListe: przepis z tym samym składnikiem w dwóch liniach liczy się raz", () => {
  const DWA_RAZY = przepis("4 porcje · trudność łatwa", "100 ml mleka", "50 ml mleka", "1 jajka");
  const przepisy = new Map([
    ["dwa.md", { tytul: "Dwa razy", przepis: DWA_RAZY, zdrowszy: null }],
    ["poncz.md", { tytul: "Poncz", przepis: PONCZ, zdrowszy: null }],
  ]);
  const lista = ustawPrzepis(ustawPrzepis(pustaLista(), "dwa.md", 4), "poncz.md", 4);
  assert.deepEqual(zrodla(zlozListe(lista, przepisy, dopasuj)), {
    Mleko: ["Dwa razy"],
    Jajka: ["Dwa razy", "Poncz"],
    rumu: ["Poncz"],
  });
});

test("zlozListe: przepis usunięty ze spisu nie liczy się jako drugi", () => {
  const lista = ustawPrzepis(ustawPrzepis(pustaLista(), "rum.md", 4), "usuniety.md", 4);
  assert.deepEqual(zrodla(zlozListe(lista, Z_RUMEM, dopasuj)), { rumu: [], Jajka: [] });
});

test("lista: ponowne dodanie z ekranu przepisu zostawia wybrany wariant", () => {
  let lista = zmienWariant(
    ustawPrzepis(pustaLista(), "omlet.md", 2),
    "omlet.md",
    "Wariant czosnkowy",
  );
  lista = ustawPrzepis(lista, "omlet.md", 4);
  assert.equal(wpisPrzepisu(lista, "omlet.md").wariant, "Wariant czosnkowy");
});

test("zapis: wybrany wariant przetrwa zapis i odczyt, zły typ jest pomijany", () => {
  const pamiec = magazyn();
  zapiszListe(
    pamiec,
    zmienWariant(ustawPrzepis(pustaLista(), "omlet.md", 2), "omlet.md", "Wariant czosnkowy"),
  );
  assert.equal(wczytajListe(pamiec).przepisy[0].wariant, "Wariant czosnkowy");

  const zly = magazyn({
    "przepisy:lista": JSON.stringify({ przepisy: [{ plik: "omlet.md", porcje: 2, wariant: 7 }] }),
  });
  assert.equal("wariant" in wczytajListe(zly).przepisy[0], false);
});

test("zlozListe: przepis spoza spisu pominięty", () => {
  const lista = ustawPrzepis(pustaLista(), "usuniety.md", 4);
  assert.deepEqual(zlozListe(lista, PRZEPISY, dopasuj).dzialy, []);
});

test("zlozListe: odhaczone zostaje na miejscu, dopisane do Inne", () => {
  let lista = ustawPrzepis(pustaLista(), "ciasto.md", 4);
  lista = dopisz(lista, "  papier do pieczenia ");
  lista = dopisz(lista, "");
  const przed = zlozListe(lista, PRZEPISY, dopasuj);
  const nabial = przed.dzialy.find(({ nazwa }) => nazwa === "Nabiał");
  assert.deepEqual(
    nabial.pozycje.map(({ nazwa }) => nazwa),
    ["Mleko", "Jajka"],
  );
  lista = przelaczOdhaczenie(lista, nabial.pozycje[0].klucz);
  const po = zlozListe(lista, PRZEPISY, dopasuj);
  const nabialPo = po.dzialy.find(({ nazwa }) => nazwa === "Nabiał").pozycje;
  assert.deepEqual(
    nabialPo.map(({ nazwa, odhaczona }) => [nazwa, odhaczona]),
    [
      ["Mleko", true],
      ["Jajka", false],
    ],
  );
  const inne = po.dzialy.find(({ nazwa }) => nazwa === "Inne").pozycje;
  assert.deepEqual(
    inne.map(({ nazwa }) => nazwa),
    ["papier do pieczenia"],
  );
  lista = przelaczOdhaczenie(lista, nabial.pozycje[0].klucz);
  assert.deepEqual(lista.odhaczone, []);
});

test("zapis: lista przetrwa zapis i odczyt", () => {
  const pamiec = magazyn();
  let lista = ustawPrzepis(pustaLista(), "ciasto.md", 4);
  lista = przelaczOdhaczenie(dopisz(lista, "folia"), "dopisane:folia");
  zapiszListe(pamiec, lista);
  assert.deepEqual(wczytajListe(pamiec), lista);
});

test("zapis: stały przykład wersji 1 dalej się wczytuje", () => {
  const pamiec = magazyn({
    "przepisy:lista": JSON.stringify({
      wersja: 1,
      przepisy: [{ plik: "wypieki/jagodzianki.md", porcje: 8, zdrowsza: true }],
      odhaczone: ["Mleko"],
      dopisane: ["folia"],
    }),
  });
  assert.deepEqual(wczytajListe(pamiec), {
    wersja: 1,
    przepisy: [{ plik: "wypieki/jagodzianki.md", porcje: 8, zdrowsza: true }],
    odhaczone: ["Mleko"],
    dopisane: ["folia"],
  });
});

test("zapis: pełna albo zablokowana pamięć nie psuje strony", () => {
  const zablokowany = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };
  assert.doesNotThrow(() => zapiszListe(zablokowany, ustawPrzepis(pustaLista(), "ciasto.md", 4)));
  assert.deepEqual(wczytajListe(zablokowany), pustaLista());
});

test("zapis: uszkodzone dane dają pustą listę", () => {
  assert.deepEqual(wczytajListe(magazyn({ "przepisy:lista": "{zepsute" })), pustaLista());
  assert.deepEqual(
    wczytajListe(magazyn({ "przepisy:lista": JSON.stringify({ przepisy: "nie lista" }) })),
    pustaLista(),
  );
  assert.deepEqual(
    wczytajListe(
      magazyn({
        "przepisy:lista": JSON.stringify({ przepisy: [{ plik: 3 }, { plik: "a.md", porcje: 2 }] }),
      }),
    ).przepisy,
    [{ plik: "a.md", porcje: 2, zdrowsza: false }],
  );
});
