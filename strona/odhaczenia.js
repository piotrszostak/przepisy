// Odhaczone składniki przepisu, zapamiętane w przeglądarce telefonu.
// Zapis: { wersja: 1, zmienione: <ms>, odhaczone: [tekst linii składnika] }.
// Tekst linii zamiast numeru, żeby poprawka przepisu nie przesuwała odhaczeń.

const WAZNOSC_MS = 12 * 60 * 60 * 1000;

function klucz(plik) {
  return `przepisy:odhaczone:${plik}`;
}

export function wczytajOdhaczone(magazyn, plik, teraz) {
  let zapis;
  try {
    zapis = JSON.parse(magazyn.getItem(klucz(plik)));
  } catch {
    return new Set();
  }
  if (!zapis || !Array.isArray(zapis.odhaczone)) return new Set();
  if (teraz - zapis.zmienione > WAZNOSC_MS) {
    magazyn.removeItem(klucz(plik));
    return new Set();
  }
  return new Set(zapis.odhaczone);
}

export function zapiszOdhaczone(magazyn, plik, odhaczone, teraz) {
  if (odhaczone.size === 0) {
    magazyn.removeItem(klucz(plik));
    return;
  }
  const zapis = { wersja: 1, zmienione: teraz, odhaczone: [...odhaczone] };
  magazyn.setItem(klucz(plik), JSON.stringify(zapis));
}

export function wyczyscOdhaczone(magazyn, plik) {
  magazyn.removeItem(klucz(plik));
}
