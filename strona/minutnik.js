// Minutnik ⏲️: czasy w krokach przygotowania, kilka minutników naraz zapisanych w pamięci
// przeglądarki (godzina końca, więc po odświeżeniu liczą dalej) i zapis pozostałego czasu.
// Bez DOM: pamięć i zegar przychodzą z zewnątrz.

export const KLUCZ_MINUTNIKOW = "przepisy:minutniki";
const MINUTA = 60_000;
const DOMYSLNA_NAZWA = "minutnik";

const LICZBA = String.raw`\d+(?:[.,]\d+)?½?|½|półtorej|półtora|pół`;
const GODZINY = String.raw`godzin(?:ach|ami|ę|y|a)?|godz\.?|h`;
const MINUTY = String.raw`min(?:ut(?:ach|ami|ę|y|a)?)?`;
// Liczba (albo zakres „8–10”) i jednostka jako osobne słowo. Sekund, „°C”, „g” i „obr.” nie łapie,
// bo nie ma ich wśród jednostek.
const WZOR_CZASU = new RegExp(
  String.raw`(?<![\p{L}\p{N}.,])(${LICZBA})(?:\s*[–—-]\s*(?:${LICZBA}))?\s*(?:(${GODZINY})|(${MINUTY}))(?!\p{L})`,
  "gu",
);

function wartoscLiczby(zapis) {
  if (zapis === "pół") return 0.5;
  if (zapis === "półtora" || zapis === "półtorej") return 1.5;
  const polowa = zapis.endsWith("½") ? 0.5 : 0;
  const calosc = zapis.replace("½", "").replace(",", ".");
  return (calosc ? Number(calosc) : 0) + polowa;
}

// Zakres liczy dolną granicę (krótszy czas), godziny zamienia na minuty.
export function znajdzCzasy(tekst) {
  if (!tekst) return [];
  const trafienia = [];
  for (const dopasowanie of tekst.matchAll(WZOR_CZASU)) {
    const [fragment, liczba, godziny] = dopasowanie;
    const minuty = Math.round(wartoscLiczby(liczba) * (godziny ? 60 : 1));
    if (minuty < 1) continue;
    trafienia.push({
      poczatek: dopasowanie.index,
      koniec: dopasowanie.index + fragment.length,
      tekst: fragment,
      minuty,
    });
  }
  return trafienia;
}

// „**Drugie wyrastanie.**” → „drugie wyrastanie”.
export function nazwaZKroku(tytul) {
  const nazwa = (tytul ?? "")
    .replaceAll("*", "")
    .trim()
    .replace(/[.:]+$/, "")
    .trim()
    .toLowerCase();
  return nazwa || DOMYSLNA_NAZWA;
}

// Część sekundy liczy jako pełną, żeby „0:00” pokazało się dopiero na końcu.
export function formatujPozostaly(ms) {
  const sekundy = Math.ceil(Math.max(0, ms) / 1000);
  const godziny = Math.floor(sekundy / 3600);
  const minuty = Math.floor((sekundy % 3600) / 60);
  const ss = String(sekundy % 60).padStart(2, "0");
  if (godziny > 0) return `${godziny}:${String(minuty).padStart(2, "0")}:${ss}`;
  return `${minuty}:${ss}`;
}

function poprawnyWpis(wpis) {
  return (
    wpis !== null &&
    typeof wpis === "object" &&
    Number.isFinite(wpis.id) &&
    typeof wpis.nazwa === "string" &&
    Number.isFinite(wpis.koniec)
  );
}

// magazyn: obiekt z getItem/setItem (localStorage); zegar: funkcja zwracająca ms (Date.now).
export function utworzMinutniki({ magazyn, zegar = Date.now }) {
  // Gdy pamięć przeglądarki jest niedostępna, minutniki żyją tylko do zamknięcia strony.
  let zapasowe = [];

  function wczytaj() {
    let zapis;
    try {
      zapis = magazyn.getItem(KLUCZ_MINUTNIKOW);
    } catch {
      return zapasowe;
    }
    try {
      const dane = JSON.parse(zapis);
      return Array.isArray(dane)
        ? dane.filter(poprawnyWpis).map(({ id, nazwa, koniec }) => ({ id, nazwa, koniec }))
        : [];
    } catch {
      return [];
    }
  }

  function zapisz(minutniki) {
    zapasowe = minutniki;
    try {
      magazyn.setItem(KLUCZ_MINUTNIKOW, JSON.stringify(minutniki));
    } catch {
      // Pełna albo zablokowana pamięć: zostaje kopia w `zapasowe`.
    }
  }

  function zmien(id, nowyKoniec) {
    const minutniki = wczytaj();
    const minutnik = minutniki.find((m) => m.id === id);
    if (!minutnik) return null;
    minutnik.koniec = nowyKoniec(minutnik.koniec);
    zapisz(minutniki);
    return { ...minutnik };
  }

  function lista() {
    const teraz = zegar();
    return wczytaj()
      .map((m) => ({ ...m, pozostalo: Math.max(0, m.koniec - teraz) }))
      .sort((a, b) => a.koniec - b.koniec);
  }

  return {
    dodaj(nazwa, minuty) {
      const minutniki = wczytaj();
      const teraz = zegar();
      // Godzina dodania jako id; przy dwóch w tej samej milisekundzie – następna liczba.
      const id = Math.max(teraz, ...minutniki.map((m) => m.id + 1));
      const nowy = { id, nazwa: nazwa || DOMYSLNA_NAZWA, koniec: teraz + minuty * MINUTA };
      zapisz([...minutniki, nowy]);
      return { ...nowy };
    },
    lista,
    // Do pigułki „⏲️ 4:12 +1”: najbliższy koniec i ile jeszcze poza nim.
    najblizszy() {
      const wszystkie = lista();
      if (wszystkie.length === 0) return null;
      return { minutnik: wszystkie[0], wiecej: wszystkie.length - 1 };
    },
    minione() {
      const teraz = zegar();
      return lista().filter((m) => m.koniec <= teraz);
    },
    // „+1” w liście; minięty liczy minutę od teraz.
    dodajMinute(id) {
      return zmien(id, (koniec) => Math.max(koniec, zegar()) + MINUTA);
    },
    // „+5 min” w alarmie.
    odloz(id, minuty = 5) {
      return zmien(id, () => zegar() + minuty * MINUTA);
    },
    // ✕ w liście i „ok” w alarmie.
    usun(id) {
      zapisz(wczytaj().filter((m) => m.id !== id));
    },
  };
}
