// Gotowanie krok po kroku, zapamiętane w przeglądarce telefonu: jedno na danie (zwykłe albo zdrowsze).
// Klucz: plik zwykłej wersji. Zapis: { wersja: 1, plik, krok, porcje, zmienione: <ms> }.
// plik: gotowana wersja; krok: 0 to „Przygotuj składniki”, dalej numery kroków; porcje: null, gdy
// przepis ich nie podaje; zmienione: ostatnia zmiana kroku.

const WAZNOSC_MS = 12 * 60 * 60 * 1000;

function klucz(danie) {
  return `przepisy:gotowanie:${danie}`;
}

function odczytaj(tekst) {
  let zapis;
  try {
    zapis = JSON.parse(tekst);
  } catch {
    return null;
  }
  const { plik, krok, porcje, zmienione } = zapis ?? {};
  if (typeof plik !== "string" || !Number.isFinite(zmienione)) return null;
  if (!Number.isInteger(krok) || krok < 0) return null;
  return { plik, krok, porcje: Number.isInteger(porcje) && porcje > 0 ? porcje : null, zmienione };
}

export function utworzGotowania({ magazyn, teraz = Date.now }) {
  // Pełna albo zablokowana pamięć: gotowanie działa do odświeżenia strony.
  const bezMagazynu = new Map();

  function zapisz(danie, zapis) {
    try {
      magazyn.setItem(klucz(danie), JSON.stringify({ wersja: 1, ...zapis }));
      bezMagazynu.delete(danie);
    } catch {
      bezMagazynu.set(danie, zapis);
    }
  }

  function usun(danie) {
    bezMagazynu.delete(danie);
    try {
      magazyn.removeItem(klucz(danie));
    } catch {
      // Zablokowana pamięć: nie ma czego usuwać.
    }
  }

  function zapamietane(danie) {
    if (bezMagazynu.has(danie)) return bezMagazynu.get(danie);
    try {
      return odczytaj(magazyn.getItem(klucz(danie)));
    } catch {
      return null;
    }
  }

  function wczytaj(danie) {
    const zapis = zapamietane(danie);
    if (zapis && teraz() - zapis.zmienione > WAZNOSC_MS) {
      usun(danie);
      return null;
    }
    return zapis;
  }

  return {
    wczytaj,
    // Początek albo zmiana kroku: odnawia 12 godzin.
    ustaw(danie, { plik, krok, porcje }) {
      zapisz(danie, { plik, krok, porcje, zmienione: teraz() });
    },
    zmienPorcje(danie, porcje) {
      const zapis = wczytaj(danie);
      if (zapis) zapisz(danie, { ...zapis, porcje });
    },
    usun,
    przywroc: zapisz,
  };
}
