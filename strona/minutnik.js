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

// Ile minęło od końca (w alarmie): pełne sekundy, żeby „+0:00” stało przez pierwszą sekundę.
export function formatujPoCzasie(ms) {
  return `+${formatujPozostaly(Math.floor(Math.max(0, ms) / 1000) * 1000)}`;
}

// Firefox na Androidzie usypia stronę poza ekranem (zgaszony ekran, inna aplikacja):
// odliczanie staje i alarm zadzwoni dopiero po powrocie. Inne przeglądarki dzwonią w tle.
export function dzwoniWTle(userAgent) {
  return !(/Android/.test(userAgent) && /Firefox\//.test(userAgent));
}

// Safari na iPhonie i iPadzie gra dźwięk elementu dopiero, gdy ten raz zagrał po dotknięciu:
// tam ciche odtworzenie przy starcie minutnika. Gdzie indziej go nie ma, bo Android (np. Brave)
// ścisza wtedy muzykę; dźwięk alarmu i tak zagra po wcześniejszym dotknięciu strony.
// iPad podaje się za komputer Mac – rozpoznaje go ekran dotykowy.
export function trzebaOdblokowacDzwiek(userAgent, punktyDotyku) {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && punktyDotyku > 1);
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
    let dane;
    try {
      dane = JSON.parse(zapis);
    } catch {
      return [];
    }
    if (!Array.isArray(dane)) return [];
    // Zapis sprzed pełnej długości (albo z błędną): kółko liczy od chwili wczytania,
    // a uzupełniona długość od razu trafia do pamięci, żeby kółko dalej się opróżniało.
    let uzupelnione = false;
    const minutniki = dane.filter(poprawnyWpis).map(({ id, nazwa, koniec, calosc }) => {
      if (Number.isFinite(calosc) && calosc > 0) return { id, nazwa, koniec, calosc };
      uzupelnione = true;
      return { id, nazwa, koniec, calosc: Math.max(koniec - zegar(), MINUTA) };
    });
    if (uzupelnione) zapisz(minutniki);
    return minutniki;
  }

  function zapisz(minutniki) {
    zapasowe = minutniki;
    try {
      magazyn.setItem(KLUCZ_MINUTNIKOW, JSON.stringify(minutniki));
    } catch {
      // Pełna albo zablokowana pamięć: zostaje kopia w `zapasowe`.
    }
  }

  function zmien(id, zmiana) {
    const minutniki = wczytaj();
    const minutnik = minutniki.find((m) => m.id === id);
    if (!minutnik) return null;
    Object.assign(minutnik, zmiana(minutnik));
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
      const calosc = minuty * MINUTA;
      const nowy = { id, nazwa: nazwa || DOMYSLNA_NAZWA, koniec: teraz + calosc, calosc };
      zapisz([...minutniki, nowy]);
      return { ...nowy };
    },
    lista,
    // Do pigułki „⏲️ 4:12 +1”: najbliższy koniec i ile jeszcze poza nim. Minione czekają
    // w alarmie, więc pigułka pokazuje te, które jeszcze liczą (gdy żaden – minięty, „0:00”).
    najblizszy() {
      const wszystkie = lista();
      if (wszystkie.length === 0) return null;
      const liczace = wszystkie.filter((m) => m.pozostalo > 0);
      const pokazywane = liczace.length ? liczace : wszystkie;
      return { minutnik: pokazywane[0], wiecej: pokazywane.length - 1 };
    },
    minione() {
      const teraz = zegar();
      return lista().filter((m) => m.koniec <= teraz);
    },
    // „+1” w oknie: minuta więcej, także pełnej długości; minięty liczy nową minutę od teraz.
    dodajMinute(id) {
      const teraz = zegar();
      return zmien(id, ({ koniec, calosc }) =>
        koniec > teraz
          ? { koniec: koniec + MINUTA, calosc: calosc + MINUTA }
          : { koniec: teraz + MINUTA, calosc: MINUTA },
      );
    },
    // „+5 min” w alarmie: nowe odliczanie od teraz.
    odloz(id, minuty = 5) {
      return zmien(id, () => ({ koniec: zegar() + minuty * MINUTA, calosc: minuty * MINUTA }));
    },
    // Dotknięcie nazwy w dużym kółku; pusta nazwa nic nie zmienia.
    zmienNazwe(id, nazwa) {
      const nowa = nazwa.trim();
      if (!nowa) return null;
      return zmien(id, () => ({ nazwa: nowa }));
    },
    // ✕ w liście i „ok” w alarmie.
    usun(id) {
      zapisz(wczytaj().filter((m) => m.id !== id));
    },
  };
}
