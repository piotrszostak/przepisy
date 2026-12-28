import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  czytajPrzepis,
  czytajSkladnik,
  maOdmiane,
  opisPorcji,
  porcjeZMetryczki,
  przeliczSkladnik,
  rodzajNazwy,
} from "../strona/przepisy.js";
import { plikiPrzepisow } from "./pliki-przepisow.js";

const czytajPlik = (sciezka) => readFileSync(sciezka, "utf8");

const SZTUKI = ["sztuka", "sztuki", "sztuk"];

test("porcjeZMetryczki: metryczki z repozytorium", () => {
  const metryczka = (sciezka) => czytajPrzepis(czytajPlik(sciezka), sciezka).metryczka;
  assert.deepEqual(porcjeZMetryczki(metryczka("wypieki/jagodzianki.md")), {
    liczba: 16,
    slowa: SZTUKI,
  });
  assert.deepEqual(porcjeZMetryczki(metryczka("wypieki/chleb-ziolowy.md")), {
    liczba: 20,
    slowa: ["kawałek", "kawałki", "kawałków"],
  });
  assert.deepEqual(porcjeZMetryczki(metryczka("obiady/curry-bataty-kalafior.md")), {
    liczba: 4,
    slowa: ["porcja", "porcje", "porcji"],
  });
});

test("porcjeZMetryczki: brak liczby porcji", () => {
  assert.equal(porcjeZMetryczki(null), null);
  assert.equal(porcjeZMetryczki("trudność łatwa · ok. 50 min"), null);
  assert.equal(porcjeZMetryczki("2 blachy · trudność łatwa"), null);
});

test("porcjeZMetryczki: każdy przepis z repozytorium ma liczbę porcji", () => {
  for (const sciezka of plikiPrzepisow) {
    const { metryczka } = czytajPrzepis(czytajPlik(sciezka), sciezka);
    assert.ok(porcjeZMetryczki(metryczka), sciezka);
  }
});

test("opisPorcji: polska odmiana", () => {
  assert.equal(opisPorcji(1, SZTUKI), "1 sztuka");
  assert.equal(opisPorcji(3, SZTUKI), "3 sztuki");
  assert.equal(opisPorcji(12, SZTUKI), "12 sztuk");
  assert.equal(opisPorcji(16, SZTUKI), "16 sztuk");
  assert.equal(opisPorcji(22, SZTUKI), "22 sztuki");
  assert.equal(opisPorcji(5, ["porcja", "porcje", "porcji"]), "5 porcji");
});

const MNOZNIKI = [0.5, 2, 15 / 16, 1 / 4];

function sprawdzMnozniki(linia, oczekiwane) {
  MNOZNIKI.forEach((mnoznik, i) => {
    assert.equal(przeliczSkladnik(linia, mnoznik), oczekiwane[i], `${linia} × ${mnoznik}`);
  });
}

test("przeliczSkladnik: mnożnik 1 zwraca dokładnie oryginał w każdym przepisie", () => {
  for (const sciezka of plikiPrzepisow) {
    for (const { tekst } of czytajPrzepis(czytajPlik(sciezka), sciezka).skladniki) {
      assert.equal(przeliczSkladnik(tekst, 1), tekst);
    }
  }
});

test("przeliczSkladnik: każda linia z repozytorium daje się przeliczyć", () => {
  for (const sciezka of plikiPrzepisow) {
    for (const { tekst } of czytajPrzepis(czytajPlik(sciezka), sciezka).skladniki) {
      for (const mnoznik of MNOZNIKI) {
        const wynik = przeliczSkladnik(tekst, mnoznik);
        assert.equal(typeof wynik, "string");
        assert.doesNotMatch(wynik, /NaN|undefined|\b0 /, `${tekst} × ${mnoznik}`);
      }
    }
  }
});

test("przeliczSkladnik: gramy z dopiskiem bez liczb", () => {
  sprawdzMnozniki("800 g jagód (mogą być mrożone, bez rozmrażania)", [
    "400 g jagód (mogą być mrożone, bez rozmrażania)",
    "1600 g jagód (mogą być mrożone, bez rozmrażania)",
    "750 g jagód (mogą być mrożone, bez rozmrażania)",
    "200 g jagód (mogą być mrożone, bez rozmrażania)",
  ]);
});

test("przeliczSkladnik: kursywa z gramami, typ mąki w nazwie zostaje", () => {
  sprawdzMnozniki("560 g mąki pszennej typ 450 *(500 g do ciasta + 60 g do kruszonki)*", [
    "280 g mąki pszennej typ 450 *(250 g do ciasta + 30 g do kruszonki)*",
    "1120 g mąki pszennej typ 450 *(1000 g do ciasta + 120 g do kruszonki)*",
    "525 g mąki pszennej typ 450 *(469 g do ciasta + 56 g do kruszonki)*",
    "140 g mąki pszennej typ 450 *(125 g do ciasta + 15 g do kruszonki)*",
  ]);
});

test("przeliczSkladnik: jajka do całych, także w dopisku; nazwa odmieniona", () => {
  sprawdzMnozniki("3 jajka w temperaturze pokojowej *(2 do ciasta + 1 do smarowania)*", [
    "2 jajka w temperaturze pokojowej *(1 do ciasta + 1 do smarowania)*",
    "6 jajek w temperaturze pokojowej *(4 do ciasta + 2 do smarowania)*",
    "3 jajka w temperaturze pokojowej *(2 do ciasta + 1 do smarowania)*",
    "1 jajko w temperaturze pokojowej *(1 do ciasta + 1 do smarowania)*",
  ]);
});

test("przeliczSkladnik: przymiotnik i rzeczownik odmienione razem", () => {
  assert.equal(przeliczSkladnik("1 średnia cebula", 0.5), "1 średnia cebula");
  assert.equal(przeliczSkladnik("1 średnia cebula", 2), "2 średnie cebule");
  assert.equal(przeliczSkladnik("1 średnia cebula", 5), "5 średnich cebul");
  assert.equal(przeliczSkladnik("½ cytryny (skórka)", 2), "1 cytryna (skórka)");
  assert.equal(przeliczSkladnik("½ cytryny (skórka)", 4), "2 cytryny (skórka)");
  assert.equal(przeliczSkladnik("½ cytryny (skórka)", 3), "1½ cytryny (skórka)");
});

// Sztuki zaokrąglają się do całych, więc waga w nawiasie idzie za nimi, a nie za porcjami.
test("przeliczSkladnik: waga w nawiasie zgodna z liczbą sztuk", () => {
  const cebula = "1 średnia cebula *(ok. 100 g)*";
  assert.equal(przeliczSkladnik(cebula, 0.5), "1 średnia cebula *(ok. 100 g)*");
  assert.equal(przeliczSkladnik(cebula, 2), "2 średnie cebule *(ok. 200 g)*");
  assert.equal(
    przeliczSkladnik("½ limonki *(sok, ok. 15 ml)*", 0.5),
    "½ limonki *(sok, ok. 15 ml)*",
  );
  assert.equal(
    przeliczSkladnik("3 ząbki czosnku *(ok. 15 g)*", 0.5),
    "2 ząbki czosnku *(ok. 10 g)*",
  );
});

test("przeliczSkladnik: każdy składnik w sztukach z repozytorium ma odmianę w słowniku", () => {
  for (const sciezka of plikiPrzepisow) {
    for (const skladnik of czytajPrzepis(czytajPlik(sciezka), sciezka).skladniki) {
      if (!skladnik.rozpoznana || skladnik.ilosc === null || skladnik.jednostka) continue;
      const pierwszeSlowo = skladnik.nazwa.split(" ")[0];
      assert.ok(maOdmiane(pierwszeSlowo), `${sciezka}: brak odmiany „${pierwszeSlowo}”`);
      assert.ok(rodzajNazwy(skladnik.nazwa), `${sciezka}: brak rzeczownika w „${skladnik.nazwa}”`);
    }
  }
});

test("przeliczSkladnik: zakres ząbków z odmianą, równe końce scalone", () => {
  sprawdzMnozniki("2–3 ząbki czosnku", [
    "1–2 ząbki czosnku",
    "4–6 ząbków czosnku",
    "2–3 ząbki czosnku",
    "1 ząbek czosnku",
  ]);
});

test("przeliczSkladnik: przyprawy w sztukach i ziarnach, zawsze całe", () => {
  sprawdzMnozniki("4 ziarna ziela angielskiego", [
    "2 ziarna ziela angielskiego",
    "8 ziaren ziela angielskiego",
    "4 ziarna ziela angielskiego",
    "1 ziarno ziela angielskiego",
  ]);
  assert.equal(przeliczSkladnik("1 gwiazdka anyżu", 0.5), "1 gwiazdka anyżu");
  assert.equal(przeliczSkladnik("1 gwiazdka anyżu", 5), "5 gwiazdek anyżu");
  assert.equal(przeliczSkladnik("3 sztuki liści laurowych", 2), "6 sztuk liści laurowych");
  assert.equal(
    przeliczSkladnik("1 kawałek kory cynamonu *(ok. 5 cm)*", 2),
    "2 kawałki kory cynamonu *(ok. 10 cm)*",
  );
});

test("przeliczSkladnik: odmiana jednostki dla 12 i 22", () => {
  assert.equal(przeliczSkladnik("3 ząbki czosnku", 4), "12 ząbków czosnku");
  assert.equal(przeliczSkladnik("2 ząbki czosnku", 11), "22 ząbki czosnku");
});

test("przeliczSkladnik: bez jednostki ułamek z przepisu zaokrąglany do ½, minimum ½", () => {
  sprawdzMnozniki("½ limonki (sok)", [
    "½ limonki (sok)",
    "1 limonka (sok)",
    "½ limonki (sok)",
    "½ limonki (sok)",
  ]);
});

test("przeliczSkladnik: „ok.” zostaje, dopisek w gramach", () => {
  sprawdzMnozniki("ok. 1 łyżeczka soli (6 g) i pieprz", [
    "ok. ½ łyżeczki soli (3 g) i pieprz",
    "ok. 2 łyżeczki soli (12 g) i pieprz",
    "ok. 1 łyżeczka soli (6 g) i pieprz",
    "ok. ¼ łyżeczki soli (2 g) i pieprz",
  ]);
  assert.equal(przeliczSkladnik("1 łyżeczka soli (ok. 6 g)", 2), "2 łyżeczki soli (ok. 12 g)");
});

test("przeliczSkladnik: puszka zawsze cała, gramy w nawiasie za liczbą puszek", () => {
  sprawdzMnozniki("1 puszka krojonych pomidorów (400 g)", [
    "1 puszka krojonych pomidorów (400 g)",
    "2 puszki krojonych pomidorów (800 g)",
    "1 puszka krojonych pomidorów (400 g)",
    "1 puszka krojonych pomidorów (400 g)",
  ]);
  const pomidory = "1 puszka krojonych pomidorów (400 g)";
  assert.equal(przeliczSkladnik(pomidory, 5 / 4), "1 puszka krojonych pomidorów (400 g)");
  assert.equal(przeliczSkladnik(pomidory, 7 / 4), "2 puszki krojonych pomidorów (800 g)");
  assert.equal(przeliczSkladnik(pomidory, 9 / 4), "2 puszki krojonych pomidorów (800 g)");
  assert.equal(
    przeliczSkladnik("1 puszka ciecierzycy (ok. 240 g po odsączeniu)", 7 / 4),
    "2 puszki ciecierzycy (ok. 480 g po odsączeniu)",
  );
});

test("przeliczSkladnik: zakresy łyżeczek w linii i dopisku bez jednostki", () => {
  sprawdzMnozniki("2–2,5 łyżeczki soli *(1½–2 do ciasta + ½–1 do masła)*", [
    "1–1¼ łyżeczki soli *(¾–1 do ciasta + ¼–½ do masła)*",
    "4–5 łyżeczek soli *(3–4 do ciasta + 1–2 do masła)*",
    "2–2¼ łyżeczki soli *(1½–2 do ciasta + ½–1 do masła)*",
    "½–¾ łyżeczki soli *(½ do ciasta + ¼ do masła)*",
  ]);
});

test("przeliczSkladnik: jednostka w dopisku z odmianą", () => {
  sprawdzMnozniki("16 g cukru z wanilią (1 opakowanie)", [
    "8 g cukru z wanilią (½ opakowania)",
    "32 g cukru z wanilią (2 opakowania)",
    "15 g cukru z wanilią (1 opakowanie)",
    "4 g cukru z wanilią (½ opakowania)",
  ]);
  assert.equal(
    przeliczSkladnik("100 g świeżego szpinaku (2 garście)", 0.5),
    "50 g świeżego szpinaku (1 garść)",
  );
  assert.equal(
    przeliczSkladnik("100 g świeżego szpinaku (2 garście)", 4),
    "400 g świeżego szpinaku (8 garści)",
  );
});

// Jak na liście zakupów: przeliczana tylko część przed „+”, dodatek („trochę”, „1 łyżka”) zostaje.
test("przeliczSkladnik: linie z „+” – przeliczona część przed plusem", () => {
  sprawdzMnozniki("600 g mąki pszennej typ 450–550 + trochę do podsypania blatu", [
    "300 g mąki pszennej typ 450–550 + trochę do podsypania blatu",
    "1200 g mąki pszennej typ 450–550 + trochę do podsypania blatu",
    "563 g mąki pszennej typ 450–550 + trochę do podsypania blatu",
    "150 g mąki pszennej typ 450–550 + trochę do podsypania blatu",
  ]);
  assert.equal(
    przeliczSkladnik(
      "120 ml mleka + 1 łyżka *(letnie, ok. 37°C, do ciasta + łyżka do smarowania)*",
      2,
    ),
    "240 ml mleka + 1 łyżka *(letnie, ok. 37°C, do ciasta + łyżka do smarowania)*",
  );
  assert.equal(
    przeliczSkladnik("1¼ łyżeczki soli + szczypta *(1¼ do ciasta + szczypta do masła)*", 2),
    "2½ łyżeczki soli + szczypta *(2½ do ciasta + szczypta do masła)*",
  );
  assert.equal(
    przeliczSkladnik("1¼ łyżeczki soli + szczypta *(1¼ do ciasta + szczypta do masła)*", 0.5),
    "¾ łyżeczki soli + szczypta *(¾ do ciasta + szczypta do masła)*",
  );
});

test("przeliczSkladnik: przymiotnik w nawiasie zgodny z rzeczownikiem z linii", () => {
  const banan = "120 g dojrzałego banana bez skórki *(1 duży, z plamkami)*";
  assert.equal(
    przeliczSkladnik(banan, 1.5),
    "180 g dojrzałego banana bez skórki *(2 duże, z plamkami)*",
  );
  assert.equal(
    przeliczSkladnik(banan, 5),
    "600 g dojrzałego banana bez skórki *(5 dużych, z plamkami)*",
  );
  assert.equal(przeliczSkladnik("240 g bananów *(2 duże)*", 0.5), "120 g bananów *(1 duży)*");
  assert.equal(przeliczSkladnik("300 g jabłek *(2 średnie)*", 0.5), "150 g jabłek *(1 średnie)*");
  assert.equal(przeliczSkladnik("180 g jabłka *(1 duże)*", 2), "360 g jabłka *(2 duże)*");
});

test("przeliczSkladnik: przymiotnik przed jednostką w nawiasie", () => {
  const maka = "40–50 g mąki *(30 g, czyli 2 płaskie łyżki, do masy)*";
  assert.equal(przeliczSkladnik(maka, 0.5), "20–25 g mąki *(15 g, czyli 1 płaska łyżka, do masy)*");
  assert.equal(
    przeliczSkladnik(maka, 1.25),
    "50–63 g mąki *(38 g, czyli 2½ płaskiej łyżki, do masy)*",
  );
  assert.equal(
    przeliczSkladnik(maka, 3),
    "120–150 g mąki *(90 g, czyli 6 płaskich łyżek, do masy)*",
  );
});

test("przeliczSkladnik: sam przymiotnik w nawiasie zgodny z ilością w linii", () => {
  const proszek = "1 łyżeczka proszku do pieczenia *(płaska)*";
  assert.equal(przeliczSkladnik(proszek, 2), "2 łyżeczki proszku do pieczenia *(płaskie)*");
  assert.equal(przeliczSkladnik(proszek, 0.5), "½ łyżeczki proszku do pieczenia *(płaskiej)*");
});

// „1 czubata łyżka” bez odmiany dałaby po zmianie porcji „2 czubata łyżka”.
test("przeliczSkladnik: każde słowo po liczbie w nawiasach z repozytorium ma odmianę", () => {
  const PO_LICZBIE = /[\d¼½¾⅓⅔]\s+(\p{L}+)(?:\s+(\p{L}+))?/gu;
  const jestJednostka = (slowo) => czytajSkladnik(`1 ${slowo} mąki`).jednostka !== null;
  for (const sciezka of plikiPrzepisow) {
    for (const { tekst, nazwa, dopisek } of czytajPrzepis(czytajPlik(sciezka), sciezka).skladniki) {
      for (const [, slowo, nastepne = ""] of (dopisek ?? "").matchAll(PO_LICZBIE)) {
        if (slowo === "do" || jestJednostka(slowo)) continue;
        assert.ok(maOdmiane(slowo), `${sciezka}: brak odmiany „${slowo}” w „${tekst}”`);
        assert.ok(
          jestJednostka(nastepne) || rodzajNazwy(`${nastepne} ${nazwa}`),
          `${sciezka}: nieznany rodzaj dla „${slowo}” w „${tekst}”`,
        );
      }
    }
  }
});

test("przeliczSkladnik: linia bez ilości bez zmian", () => {
  sprawdzMnozniki(
    "świeża kolendra",
    MNOZNIKI.map(() => "świeża kolendra"),
  );
});

test("przeliczSkladnik: łyżeczki i łyżki do ćwiartek, minimum ¼", () => {
  sprawdzMnozniki("¼ łyżeczki garam masali", [
    "¼ łyżeczki garam masali",
    "½ łyżeczki garam masali",
    "¼ łyżeczki garam masali",
    "¼ łyżeczki garam masali",
  ]);
  sprawdzMnozniki("1 łyżka oleju roślinnego", [
    "½ łyżki oleju roślinnego",
    "2 łyżki oleju roślinnego",
    "1 łyżka oleju roślinnego",
    "¼ łyżki oleju roślinnego",
  ]);
  assert.equal(przeliczSkladnik("1 łyżka oleju roślinnego", 1.5), "1½ łyżki oleju roślinnego");
});

test("przeliczSkladnik: szklanki zgodnie z ml w dopisku", () => {
  assert.equal(
    przeliczSkladnik("1½ szklanki wody gazowanej *(375 ml)*", 0.5),
    "¾ szklanki wody gazowanej *(188 ml)*",
  );
  assert.equal(
    przeliczSkladnik("2 szklanki mleka *(500 ml)*", 0.75),
    "1½ szklanki mleka *(375 ml)*",
  );
  assert.equal(przeliczSkladnik("1 szklanka mleka", 0.25), "¼ szklanki mleka");
});

test("przeliczSkladnik: szklanki także do ⅓ i ⅔, do najbliższej", () => {
  assert.equal(przeliczSkladnik("⅔ szklanki mąki", 0.5), "⅓ szklanki mąki");
  assert.equal(przeliczSkladnik("⅓ szklanki mąki", 2), "⅔ szklanki mąki");
  assert.equal(przeliczSkladnik("⅓ szklanki mąki", 3), "1 szklanka mąki");
  assert.equal(przeliczSkladnik("1⅓ szklanki mąki", 2), "2⅔ szklanki mąki");
  assert.equal(przeliczSkladnik("½ szklanki mąki", 0.1), "¼ szklanki mąki");
  assert.equal(przeliczSkladnik("1¼ szklanki mąki", 1.5), "2 szklanki mąki", "remis w górę");
  assert.equal(przeliczSkladnik("1½ szklanki wody", 0.75), "1¼ szklanki wody", "remis w górę");
  assert.equal(przeliczSkladnik("1 szklanka mąki", 1.95), "2 szklanki mąki");
  assert.equal(
    przeliczSkladnik("100 g mąki pszennej typ 450 *(⅔ szklanki)*", 0.5),
    "50 g mąki pszennej typ 450 *(⅓ szklanki)*",
  );
  assert.equal(przeliczSkladnik("1 łyżka oleju", 1 / 3), "¼ łyżki oleju");
});

test("przeliczSkladnik: temperatura i procenty nie są przeliczane", () => {
  assert.equal(
    przeliczSkladnik("300 g letniej wody (ok. 37°C)", 2),
    "600 g letniej wody (ok. 37°C)",
  );
  assert.equal(przeliczSkladnik("65 g kwaśnej śmietany 18%", 2), "130 g kwaśnej śmietany 18%");
});

test("przeliczSkladnik: kilogramy do 0,1 z przecinkiem", () => {
  assert.equal(przeliczSkladnik("1,5 kg ziemniaków", 0.5), "0,8 kg ziemniaków");
  assert.equal(przeliczSkladnik("0,5 kg ziemniaków", 3), "1,5 kg ziemniaków");
  assert.equal(przeliczSkladnik("1 kg ziemniaków", 2), "2 kg ziemniaków");
});
