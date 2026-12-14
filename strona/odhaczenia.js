// Odhaczone składniki przepisu, zapamiętane w przeglądarce telefonu.
// Zapis: { wersja: 1, zmienione: <ms>, odhaczone: [tekst linii składnika] }.
// Tekst linii zamiast numeru, żeby poprawka przepisu nie przesuwała odhaczeń.

const WAZNOSC_MS = 12 * 60 * 60 * 1000;

function klucz(plik) {
  return `przepisy:odhaczone:${plik}`;
}

// Pełna albo zablokowana pamięć: odhaczenia działają do odświeżenia strony.
function zapisz(magazyn, plik, zapis) {
  try {
    magazyn.setItem(klucz(plik), JSON.stringify(zapis));
  } catch {
    // Zostaje stan na ekranie.
  }
}

function usun(magazyn, plik) {
  try {
    magazyn.removeItem(klucz(plik));
  } catch {
    // Jak przy zapisie.
  }
}

export function wczytajOdhaczone(magazyn, plik, teraz) {
  let zapis;
  try {
    zapis = JSON.parse(magazyn.getItem(klucz(plik)));
  } catch {
    return new Set();
  }
  if (!zapis || !Array.isArray(zapis.odhaczone)) return new Set();
  // Zapis bez daty liczy się od pierwszego wczytania, żeby kiedyś wygasł.
  if (!Number.isFinite(zapis.zmienione)) {
    zapis = { ...zapis, zmienione: teraz };
    zapisz(magazyn, plik, zapis);
  }
  if (teraz - zapis.zmienione > WAZNOSC_MS) {
    usun(magazyn, plik);
    return new Set();
  }
  return new Set(zapis.odhaczone);
}

export function zapiszOdhaczone(magazyn, plik, odhaczone, teraz) {
  if (odhaczone.size === 0) {
    usun(magazyn, plik);
    return;
  }
  zapisz(magazyn, plik, { wersja: 1, zmienione: teraz, odhaczone: [...odhaczone] });
}

export function wyczyscOdhaczone(magazyn, plik) {
  usun(magazyn, plik);
}
