import { test } from "node:test";
import assert from "node:assert/strict";
import {
  znajdzCzasy,
  nazwaZKroku,
  formatujPozostaly,
  formatujPoCzasie,
  dzwoniWTle,
  trzebaOdblokowacDzwiek,
  utworzMinutniki,
  KLUCZ_MINUTNIKOW,
} from "../strona/minutnik.js";

const MINUTA = 60_000;

// Udaje localStorage: trzyma napisy w Map.
function magazynTestowy(poczatek = {}) {
  const dane = new Map(Object.entries(poczatek));
  return {
    dane,
    getItem: (klucz) => (dane.has(klucz) ? dane.get(klucz) : null),
    setItem: (klucz, wartosc) => dane.set(klucz, String(wartosc)),
  };
}

// Zegar, który przesuwamy ręcznie.
function zegarTestowy(start = 1_000_000) {
  const zegar = () => zegar.teraz;
  zegar.teraz = start;
  zegar.przesun = (ms) => (zegar.teraz += ms);
  return zegar;
}

function skrot(trafienia) {
  return trafienia.map((t) => [t.tekst, t.minuty]);
}

// --- odczyt czasów z tekstu kroku ---

test("czasy: zakres z półpauzą liczy krótszy czas, pozycja wskazuje fragment", () => {
  const tekst = "Wyrabiaj naoliwionymi dłońmi przez pełne 8–10 minut. Gotowe.";
  const [trafienie] = znajdzCzasy(tekst);
  assert.deepEqual(trafienie, {
    poczatek: 41,
    koniec: 51,
    tekst: "8–10 minut",
    minuty: 8,
  });
  assert.equal(tekst.slice(trafienie.poczatek, trafienie.koniec), "8–10 minut");
});

test("czasy: kilka czasów w kroku ciasta, w kolejności z tekstu", () => {
  const tekst =
    "Wyrabiaj mikserem z hakiem przez pełne 8–10 minut. W Thermomixie: tryb ciasta, 2 min. " +
    "Jeśli ciasto jest potem jeszcze lepkie, zostaw je na 5 minut pod przykryciem, " +
    "i włącz tryb ciasta jeszcze na 1–2 minuty. Zostaw ciasto na ok. 10 minut.";
  assert.deepEqual(skrot(znajdzCzasy(tekst)), [
    ["8–10 minut", 8],
    ["2 min", 2],
    ["5 minut", 5],
    ["1–2 minuty", 1],
    ["10 minut", 10],
  ]);
});

test("czasy: zakres ze zwykłym łącznikiem i ze spacjami", () => {
  assert.deepEqual(skrot(znajdzCzasy("Piecz 30-35 minut.")), [["30-35 minut", 30]]);
  assert.deepEqual(skrot(znajdzCzasy("Piecz 30 – 35 minut.")), [["30 – 35 minut", 30]]);
});

test("czasy: minutę i minutach", () => {
  assert.deepEqual(skrot(znajdzCzasy("Dodaj czosnek, smaż 1 minutę, mieszając.")), [
    ["1 minutę", 1],
  ]);
  assert.deepEqual(
    skrot(znajdzCzasy("Piecz dłużej, 35–40 minut, i po ok. 20 minutach przykryj wierzch.")),
    [
      ["35–40 minut", 35],
      ["20 minutach", 20],
    ],
  );
});

test("czasy: godziny w różnych formach", () => {
  assert.deepEqual(skrot(znajdzCzasy("odstaw na ok. 2 godziny, aż ciasto podwoi objętość")), [
    ["2 godziny", 120],
  ]);
  assert.deepEqual(skrot(znajdzCzasy("zostaw na ok. 1 godzinę, aż urosną")), [["1 godzinę", 60]]);
  assert.deepEqual(skrot(znajdzCzasy("Wyrastanie: 1 h.")), [["1 h", 60]]);
  assert.deepEqual(skrot(znajdzCzasy("Wyrastanie: 2h w cieple.")), [["2h", 120]]);
  assert.deepEqual(skrot(znajdzCzasy("Odstaw na 1,5 godziny.")), [["1,5 godziny", 90]]);
  assert.deepEqual(skrot(znajdzCzasy("Odstaw na 1.5 godz. w lodówce.")), [["1.5 godz.", 90]]);
  assert.deepEqual(skrot(znajdzCzasy("Marynuj 1–2 godz. w chłodzie.")), [["1–2 godz.", 60]]);
  assert.deepEqual(skrot(znajdzCzasy("Gotuj 3 godzin.")), [["3 godzin", 180]]);
});

test("czasy: pół i półtorej godziny", () => {
  assert.deepEqual(skrot(znajdzCzasy("Odstaw na pół godziny.")), [["pół godziny", 30]]);
  assert.deepEqual(skrot(znajdzCzasy("Odstaw na półtorej godziny.")), [["półtorej godziny", 90]]);
  assert.deepEqual(skrot(znajdzCzasy("Odstaw na 1½ godziny.")), [["1½ godziny", 90]]);
});

test("czasy: nie łapie sekund, temperatur, ilości ani obrotów", () => {
  const tekst =
    "Posiekaj (w Thermomixie: 8 s/obr. 5, zgarnij ze ścianek). Utrzyj z 80 g masła " +
    "(15 s/obr. 6). Smaż 30–60 sekund. Nagrzej piekarnik do 190°C. Połącz 600 g mąki " +
    "i 120 ml mleka, w temperaturze 24–28°C. Kostka ok. 2 cm.";
  assert.deepEqual(znajdzCzasy(tekst), []);
});

test("czasy: nie łapie słów zaczynających się jak jednostka ani liczby w środku słowa", () => {
  assert.deepEqual(znajdzCzasy("Nastaw 2 minutniki i 3 hamburgery."), []);
  assert.deepEqual(znajdzCzasy("Typ A5 minut nie ma."), []);
  assert.deepEqual(znajdzCzasy("Mąka 5 minimum."), []);
});

test("czasy: prawdziwe kroki z przepisów", () => {
  assert.deepEqual(
    skrot(
      znajdzCzasy(
        "Przykryj formę ściereczką i zostaw w ciepłym miejscu na 30–40 minut, aż ciasto " +
          "wyraźnie urośnie. W tym czasie nagrzej piekarnik do 190°C (góra–dół).",
      ),
    ),
    [["30–40 minut", 30]],
  );
  assert.deepEqual(
    skrot(
      znajdzCzasy(
        "Piecz w nagrzanym piekarniku przez 20–22 minuty. W środku ciasta termometr pokazuje ok. 90°C.",
      ),
    ),
    [["20–22 minuty", 20]],
  );
  assert.deepEqual(
    skrot(
      znajdzCzasy(
        "Dodaj czosnek i imbir, smaż 1 minutę, mieszając. Dodaj kmin i smaż 30–60 sekund.",
      ),
    ),
    [["1 minutę", 1]],
  );
  assert.deepEqual(skrot(znajdzCzasy("Wmieszaj szpinak i gotuj 1–2 minuty, aż zwiędnie.")), [
    ["1–2 minuty", 1],
  ]);
});

test("czasy: pusty albo brakujący tekst daje pustą listę", () => {
  assert.deepEqual(znajdzCzasy(""), []);
  assert.deepEqual(znajdzCzasy(undefined), []);
});

// --- nazwa minutnika z nazwy kroku ---

test("nazwa z kroku: małe litery, bez kropki i gwiazdek", () => {
  assert.equal(nazwaZKroku("Pieczenie."), "pieczenie");
  assert.equal(nazwaZKroku("**Drugie wyrastanie.**"), "drugie wyrastanie");
  assert.equal(nazwaZKroku(""), "minutnik");
  assert.equal(nazwaZKroku(undefined), "minutnik");
});

// --- formatowanie pozostałego czasu ---

test("format: minuty i sekundy, od godziny z godzinami", () => {
  assert.equal(formatujPozostaly((4 * 60 + 12) * 1000), "4:12");
  assert.equal(formatujPozostaly(5000), "0:05");
  assert.equal(formatujPozostaly(59 * MINUTA + 59_000), "59:59");
  assert.equal(formatujPozostaly(60 * MINUTA), "1:00:00");
  assert.equal(formatujPozostaly(65 * MINUTA), "1:05:00");
  assert.equal(formatujPozostaly(2 * 60 * MINUTA + 3 * MINUTA + 4000), "2:03:04");
});

test("format: część sekundy zaokrągla w górę, nigdy ujemne", () => {
  assert.equal(formatujPozostaly(4100), "0:05");
  assert.equal(formatujPozostaly(0), "0:00");
  assert.equal(formatujPozostaly(-3000), "0:00");
});

// --- minutniki ---

test("minutniki: dodaj zwraca minutnik z godziną końca i zapisuje go w pamięci", () => {
  const magazyn = magazynTestowy();
  const zegar = zegarTestowy(1_000_000);
  const minutniki = utworzMinutniki({ magazyn, zegar });

  const nowy = minutniki.dodaj("pieczenie", 30);
  assert.equal(nowy.nazwa, "pieczenie");
  assert.equal(nowy.koniec, 1_000_000 + 30 * MINUTA);
  assert.ok(nowy.id !== undefined);

  assert.equal(KLUCZ_MINUTNIKOW, "przepisy:minutniki");
  const zapis = JSON.parse(magazyn.dane.get("przepisy:minutniki"));
  assert.deepEqual(zapis, [
    { id: nowy.id, nazwa: "pieczenie", koniec: 1_000_000 + 30 * MINUTA, calosc: 30 * MINUTA },
  ]);
});

test("minutniki: pełna długość do kółka – lista podaje ją obok pozostałego czasu", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  minutniki.dodaj("pieczenie", 15);
  zegar.przesun(5 * MINUTA);
  const [pieczenie] = minutniki.lista();
  assert.equal(pieczenie.calosc, 15 * MINUTA);
  assert.equal(pieczenie.pozostalo, 10 * MINUTA);
});

test("minutniki: +1 wydłuża też pełną długość; minięty liczy nową minutę", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  const ryz = minutniki.dodaj("ryż", 5);
  minutniki.dodajMinute(ryz.id);
  assert.equal(minutniki.lista()[0].calosc, 6 * MINUTA);

  zegar.przesun(10 * MINUTA);
  minutniki.dodajMinute(ryz.id);
  const [poKoncu] = minutniki.lista();
  assert.equal(poKoncu.pozostalo, MINUTA);
  assert.equal(poKoncu.calosc, MINUTA);
});

test("minutniki: „+5 min” w alarmie to nowe 5 minut pełnej długości", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  const ryz = minutniki.dodaj("ryż", 15);
  zegar.przesun(16 * MINUTA);
  minutniki.odloz(ryz.id);
  assert.equal(minutniki.lista()[0].calosc, 5 * MINUTA);
});

test("minutniki: stały przykład zapisu bez pełnej długości dalej się wczytuje, kółko liczy od wczytania", () => {
  const zegar = zegarTestowy(1_000_000);
  const magazyn = magazynTestowy({
    "przepisy:minutniki":
      '[{"id":900000,"nazwa":"pieczenie","koniec":2200000},{"id":900001,"nazwa":"ryż","koniec":990000}]',
  });
  const minutniki = utworzMinutniki({ magazyn, zegar });
  assert.deepEqual(
    minutniki.lista().map((m) => [m.nazwa, m.pozostalo, m.calosc]),
    [
      ["ryż", 0, MINUTA],
      ["pieczenie", 20 * MINUTA, 20 * MINUTA],
    ],
  );

  zegar.przesun(5 * MINUTA);
  const pieczenie = minutniki.lista().find((m) => m.nazwa === "pieczenie");
  assert.equal(pieczenie.pozostalo, 15 * MINUTA);
  assert.equal(pieczenie.calosc, 20 * MINUTA);
});

test("minutniki: zła pełna długość w zapisie traktowana jak brak", () => {
  const zegar = zegarTestowy(1_000_000);
  const magazyn = magazynTestowy({
    "przepisy:minutniki":
      '[{"id":1,"nazwa":"a","koniec":1600000,"calosc":-5},{"id":2,"nazwa":"b","koniec":1600000,"calosc":"x"}]',
  });
  const minutniki = utworzMinutniki({ magazyn, zegar });
  assert.deepEqual(
    minutniki.lista().map((m) => m.calosc),
    [10 * MINUTA, 10 * MINUTA],
  );
});

test("minutniki: bez nazwy dostaje „minutnik”", () => {
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar: zegarTestowy() });
  assert.equal(minutniki.dodaj("", 5).nazwa, "minutnik");
  assert.equal(minutniki.dodaj(undefined, 5).nazwa, "minutnik");
});

test("minutniki: każdy ma inne id", () => {
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar: zegarTestowy() });
  const a = minutniki.dodaj("a", 5);
  const b = minutniki.dodaj("b", 5);
  minutniki.usun(b.id);
  const c = minutniki.dodaj("c", 5);
  assert.notEqual(a.id, b.id);
  assert.notEqual(a.id, c.id);
});

test("minutniki: lista od najbliższego końca, z pozostałym czasem", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  minutniki.dodaj("pieczenie", 30);
  minutniki.dodaj("ryż", 15);
  minutniki.dodaj("studzenie", 45);
  zegar.przesun(MINUTA);

  const lista = minutniki.lista();
  assert.deepEqual(
    lista.map((m) => [m.nazwa, m.pozostalo]),
    [
      ["ryż", 14 * MINUTA],
      ["pieczenie", 29 * MINUTA],
      ["studzenie", 44 * MINUTA],
    ],
  );
});

test("minutniki: najbliższy i liczba pozostałych do pigułki", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  assert.equal(minutniki.najblizszy(), null);

  minutniki.dodaj("pieczenie", 30);
  const ryz = minutniki.dodaj("ryż", 5);
  zegar.przesun(48_000);

  const { minutnik, wiecej } = minutniki.najblizszy();
  assert.equal(minutnik.id, ryz.id);
  assert.equal(formatujPozostaly(minutnik.pozostalo), "4:12");
  assert.equal(wiecej, 1);
});

test("minutniki: przy alarmie pigułka pokazuje najbliższy, który jeszcze liczy", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  minutniki.dodaj("ciasto", 2);
  minutniki.dodaj("pieczenie", 15);
  minutniki.dodaj("wyrastanie", 30);
  zegar.przesun(3 * MINUTA);

  const { minutnik, wiecej } = minutniki.najblizszy();
  assert.equal(minutnik.nazwa, "pieczenie");
  assert.equal(wiecej, 1);

  zegar.przesun(60 * MINUTA);
  const wszystkieMiniete = minutniki.najblizszy();
  assert.equal(wszystkieMiniete.minutnik.nazwa, "ciasto");
  assert.equal(wszystkieMiniete.minutnik.pozostalo, 0);
});

test("minutniki: +1 dodaje minutę do końca", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  const m = minutniki.dodaj("ryż", 5);
  minutniki.dodajMinute(m.id);
  assert.equal(minutniki.lista()[0].pozostalo, 6 * MINUTA);
});

test("minutniki: ✕ usuwa tylko wskazany", () => {
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar: zegarTestowy() });
  const a = minutniki.dodaj("a", 5);
  minutniki.dodaj("b", 10);
  minutniki.usun(a.id);
  assert.deepEqual(
    minutniki.lista().map((m) => m.nazwa),
    ["b"],
  );
});

test("minutniki: minione (koniec ≤ teraz) idą do alarmu, pozostały czas 0", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  minutniki.dodaj("ryż", 5);
  minutniki.dodaj("pieczenie", 30);
  assert.deepEqual(minutniki.minione(), []);

  zegar.przesun(5 * MINUTA);
  assert.deepEqual(
    minutniki.minione().map((m) => [m.nazwa, m.pozostalo]),
    [["ryż", 0]],
  );
  zegar.przesun(MINUTA);
  assert.equal(minutniki.lista()[0].pozostalo, 0);
});

test("minutniki: „+5 min” w alarmie liczy od teraz, „ok” usuwa", () => {
  const zegar = zegarTestowy();
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar });
  const ryz = minutniki.dodaj("ryż", 5);
  zegar.przesun(7 * MINUTA);

  minutniki.odloz(ryz.id);
  assert.deepEqual(minutniki.minione(), []);
  assert.equal(minutniki.lista()[0].pozostalo, 5 * MINUTA);

  zegar.przesun(5 * MINUTA);
  assert.equal(minutniki.minione().length, 1);
  minutniki.usun(ryz.id);
  assert.deepEqual(minutniki.lista(), []);
});

test("minutniki: po odświeżeniu liczą dalej, minięty od razu w minionych", () => {
  const magazyn = magazynTestowy();
  const zegar = zegarTestowy();
  const przed = utworzMinutniki({ magazyn, zegar });
  przed.dodaj("ryż", 5);
  przed.dodaj("pieczenie", 30);

  zegar.przesun(10 * MINUTA);
  const po = utworzMinutniki({ magazyn, zegar });
  assert.deepEqual(
    po.lista().map((m) => [m.nazwa, m.pozostalo]),
    [
      ["ryż", 0],
      ["pieczenie", 20 * MINUTA],
    ],
  );
  assert.deepEqual(
    po.minione().map((m) => m.nazwa),
    ["ryż"],
  );
});

test("minutniki: uszkodzony albo brakujący zapis daje pustą listę", () => {
  const zegar = zegarTestowy();
  for (const zapis of [
    "{nie json",
    "null",
    '{"a":1}',
    "42",
    '[{"id":1,"nazwa":"ryż"}]',
    '[null, {"id":2,"nazwa":"x","koniec":"jutro"}]',
  ]) {
    const minutniki = utworzMinutniki({
      magazyn: magazynTestowy({ "przepisy:minutniki": zapis }),
      zegar,
    });
    assert.deepEqual(minutniki.lista(), [], zapis);
    assert.equal(minutniki.najblizszy(), null, zapis);
  }
  assert.deepEqual(utworzMinutniki({ magazyn: magazynTestowy(), zegar }).lista(), []);
});

test("minutniki: z uszkodzonego zapisu zostają poprawne wpisy, a dodawanie działa", () => {
  const zegar = zegarTestowy(0);
  const magazyn = magazynTestowy({
    "przepisy:minutniki": JSON.stringify([
      { id: 3, nazwa: "ryż", koniec: 5 * MINUTA },
      { id: 4, koniec: 1 },
      "śmieć",
    ]),
  });
  const minutniki = utworzMinutniki({ magazyn, zegar });
  assert.deepEqual(
    minutniki.lista().map((m) => m.nazwa),
    ["ryż"],
  );
  const nowy = minutniki.dodaj("pieczenie", 30);
  assert.notEqual(nowy.id, 3);
  assert.equal(minutniki.lista().length, 2);
});

test("minutniki: pamięć, która rzuca wyjątkiem, nie psuje działania", () => {
  const magazyn = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };
  const minutniki = utworzMinutniki({ magazyn, zegar: zegarTestowy() });
  assert.deepEqual(minutniki.lista(), []);
  assert.doesNotThrow(() => minutniki.dodaj("ryż", 5));
  // Bez pamięci przeglądarki liczy dalej do zamknięcia strony.
  assert.deepEqual(
    minutniki.lista().map((m) => m.nazwa),
    ["ryż"],
  );
});

test("po czasie: pełne sekundy od końca, z plusem", () => {
  assert.equal(formatujPoCzasie(0), "+0:00");
  assert.equal(formatujPoCzasie(999), "+0:00");
  assert.equal(formatujPoCzasie(133_500), "+2:13");
  assert.equal(formatujPoCzasie(-5000), "+0:00");
});

test("dzwonienie w tle: Firefox na Androidzie usypia stronę, reszta dzwoni", () => {
  const firefoxAndroid = "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0";
  const braveAndroid =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
  const firefoxKomputer = "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
  assert.equal(dzwoniWTle(firefoxAndroid), false);
  assert.equal(dzwoniWTle(braveAndroid), true);
  assert.equal(dzwoniWTle(firefoxKomputer), true);
});

test("minutniki: zmiana nazwy – bez spacji na brzegach; pusta zostawia starą", () => {
  const minutniki = utworzMinutniki({ magazyn: magazynTestowy(), zegar: zegarTestowy() });
  const ryz = minutniki.dodaj("minutnik", 5);
  minutniki.zmienNazwe(ryz.id, "  ryż ");
  assert.equal(minutniki.lista()[0].nazwa, "ryż");
  minutniki.zmienNazwe(ryz.id, "   ");
  assert.equal(minutniki.lista()[0].nazwa, "ryż");
  assert.equal(minutniki.lista()[0].pozostalo, 5 * MINUTA);
});

test("odblokowanie dźwięku przy starcie: tylko iPhone i iPad (Android i komputer grają po wcześniejszym dotknięciu)", () => {
  const iphone =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";
  const ipad =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15";
  const brave =
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36";
  assert.equal(trzebaOdblokowacDzwiek(iphone, 5), true);
  assert.equal(trzebaOdblokowacDzwiek(ipad, 5), true);
  assert.equal(trzebaOdblokowacDzwiek(ipad, 0), false);
  assert.equal(trzebaOdblokowacDzwiek(brave, 5), false);
});
