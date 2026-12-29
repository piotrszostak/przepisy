import {
  czytajIlosci,
  czytajSkladnik,
  porcjeZMetryczki,
  skladnikiWariantu,
  warianty,
} from "../strona/przepisy.js";
import { dopasujSkladnik } from "../strona/slownik.js";

const POLA = ["kcal", "bialko", "tluszcz", "weglowodany"];
const WIERSZE = [
  { pole: "kcal", wiersz: "Energia", miara: "kcal", minimum: 0 },
  { pole: "bialko", wiersz: "Białko", miara: "g", minimum: 2 },
  { pole: "tluszcz", wiersz: "Tłuszcz", miara: "g", minimum: 2 },
  { pole: "weglowodany", wiersz: "Węglowodany", miara: "g", minimum: 2 },
];
const TOLERANCJA = 0.1;
const MNOZNIK_WAGI = { g: 1, kg: 1000 };
const MNOZNIK_OBJETOSCI = { ml: 1, l: 1000 };
const WAGA_SZCZYPTY = 0.5;

const zawieraSlowo = (tekst, slowo) => new RegExp(`(?<!\\p{L})${slowo}`, "iu").test(tekst);

// „490 kcal/porcję (bez ryżu)” → ["ryżu"]
function wykluczone(metryczka) {
  return [...metryczka.matchAll(/\(bez ([^)]+)\)/g)].map(([, nazwa]) => nazwa);
}

function wagaWGramach(skladnik, wartosc) {
  if (/^szczypta |^mała szczypta /.test(skladnik.tekst)) return WAGA_SZCZYPTY;
  // Także waga z ciągiem dalszym: „(ok. 240 g po odsączeniu)”.
  const zDopisku = czytajSkladnik(skladnik.dopisek ?? "");
  const ilosci = [...czytajIlosci(skladnik.tekst), zDopisku].map(
    ({ ilosc, iloscDo, jednostka }) => ({
      ile: (ilosc + (iloscDo ?? ilosc)) / 2,
      jednostka: jednostka ?? "sztuka",
    }),
  );
  for (const { ile, jednostka } of ilosci) {
    if (MNOZNIK_WAGI[jednostka]) return ile * MNOZNIK_WAGI[jednostka];
    if (MNOZNIK_OBJETOSCI[jednostka]) {
      return ile * MNOZNIK_OBJETOSCI[jednostka] * (wartosc.gestosc ?? 1);
    }
  }
  const [{ ile, jednostka }] = ilosci;
  const waga = wartosc.waga?.[jednostka];
  if (!waga) {
    throw new Error(
      `„${skladnik.tekst}”: podaj gramy w przepisie albo wagę („${jednostka}”) w testy/wartosci-odzywcze.js`,
    );
  }
  return ile * waga;
}

function wartoscSkladnika(skladnik, slownik, wartosci) {
  const nazwa = dopasujSkladnik(slownik, skladnik.nazwa)?.naLiscie;
  if (!nazwa) throw new Error(`„${skladnik.tekst}”: nie ma go w SKLADNIKI.md`);
  const wpis = wartosci[nazwa];
  if (!wpis) throw new Error(`„${nazwa}”: dopisz wartości w testy/wartosci-odzywcze.js`);
  const odmiana = Object.keys(wpis.odmiany ?? {}).find((o) => zawieraSlowo(skladnik.nazwa, o));
  return odmiana ? { ...wpis, ...wpis.odmiany[odmiana] } : wpis;
}

export function sumaNaPorcje(przepis, slownik, wartosci, wariant) {
  const porcje = porcjeZMetryczki(przepis.metryczka);
  if (!porcje) throw new Error("w metryczce brakuje liczby porcji");
  const suma = Object.fromEntries(POLA.map((pole) => [pole, 0]));
  const bez = wykluczone(przepis.metryczka);
  for (const skladnik of skladnikiWariantu(przepis, wariant)) {
    if (skladnik.dopisek?.includes("opcjonalnie")) continue;
    if (bez.some((nazwa) => zawieraSlowo(skladnik.nazwa, nazwa))) continue;
    // Bez ilości („świeża kolendra”) nie ma czego policzyć.
    if (!skladnik.tekst.includes("szczypta") && !czytajIlosci(skladnik.tekst).length) continue;
    const wartosc = wartoscSkladnika(skladnik, slownik, wartosci);
    if (wartosc.pomijany) continue;
    const czesc = wagaWGramach(skladnik, wartosc) / 100 / porcje.liczba;
    for (const pole of POLA) suma[pole] += wartosc[pole] * czesc;
  }
  return suma;
}

const zgodne = (podane, policzone, minimum) =>
  Math.abs(podane - policzone) <= Math.max(podane * TOLERANCJA, minimum) + 1e-9;

function bledyWariantu(wariant, md, policzone) {
  const kcal = Math.round(policzone);
  const podane = md.match(new RegExp(`${wariant}[^.]*?ok\\. (\\d+) kcal`))?.[1];
  if (!podane) return [`${wariant}: pod tabelą brakuje „${wariant}…: ok. ${kcal} kcal”`];
  if (zgodne(Number(podane), policzone, 0)) return [];
  return [`${wariant}: w przepisie ${podane} kcal, ze składników ${kcal} kcal`];
}

// Porównuje tabelę „Na porcję”, metryczkę i warianty z sumą składników; [] = wszystko się zgadza.
export function bledyWartosci(przepis, slownik, wartosci) {
  const md = przepis.sekcje.find(({ tytul }) => tytul === "Wartości odżywcze")?.md ?? "";
  const suma = sumaNaPorcje(przepis, slownik, wartosci);
  const bledy = [];
  for (const { pole, wiersz, miara, minimum } of WIERSZE) {
    const podane = md.match(new RegExp(`^\\| ${wiersz} \\|[^|]*\\| (\\d+) ${miara} \\|`, "m"))?.[1];
    if (!podane) {
      bledy.push(`tabela wartości odżywczych: brak wiersza „${wiersz}”`);
      continue;
    }
    if (!zgodne(Number(podane), suma[pole], minimum)) {
      bledy.push(
        `${wiersz.toLowerCase()}: w przepisie ${podane} ${miara}, ze składników ${Math.round(suma[pole])} ${miara}`,
      );
    }
    const wMetryczce = przepis.metryczka.match(/(\d+) kcal/)?.[1];
    if (pole === "kcal" && wMetryczce !== podane) {
      bledy.push(`metryczka: ${wMetryczce ?? "brak"} kcal, a w tabeli ${podane} kcal`);
    }
  }
  for (const wariant of warianty(przepis).slice(1)) {
    bledy.push(
      ...bledyWariantu(wariant, md, sumaNaPorcje(przepis, slownik, wartosci, wariant).kcal),
    );
  }
  return bledy;
}
