import { Browser } from "happy-dom";

// Strona w udawanej przeglądarce (happy-dom): prawdziwe index.html, skrypty i przepisy z dysku,
// podawane pod adresem jak z serwera podglądu. Bez sieci i bez okna, więc działa w sandboxie i bramce.
const ADRES = "http://localhost:8123/";

// wakeLock: udawana blokada ekranu (happy-dom jej nie ma).
// telefon: udawana przeglądarka telefonu (userAgent, maxTouchPoints), np. Brave na Androidzie.
export async function otworzStrone({ adres = "", telefon, wakeLock } = {}) {
  const przegladarka = new Browser({
    settings: {
      // Wykonujemy tylko własne skrypty strony z folderu projektu, nie obcy kod.
      enableJavaScriptEvaluation: true,
      suppressInsecureJavaScriptEnvironmentWarning: true,
      // Styl nie jest potrzebny do sprawdzania działania.
      handleDisabledFileLoadingAsSuccess: true,
      fetch: { virtualServers: [{ url: ADRES, directory: process.cwd() }] },
      ...(telefon && { navigator: telefon }),
    },
  });
  const karta = przegladarka.newPage();
  await karta.goto(ADRES + adres, {
    beforeContentCallback(okno) {
      if (wakeLock) Object.defineProperty(okno.navigator, "wakeLock", { value: wakeLock });
    },
  });
  const okno = karta.mainFrame.window;
  const strona = {
    okno,
    dokument: okno.document,
    tekst: () => okno.document.querySelector("main").textContent,
    // Czeka, aż warunek się spełni (strona wczytuje przepisy i przerysowuje się asynchronicznie).
    async czekajNa(warunek, opis = "warunek") {
      for (let proba = 0; proba < 100; proba++) {
        const wynik = warunek();
        if (wynik) return wynik;
        await new Promise((gotowe) => setTimeout(gotowe, 20));
      }
      throw new Error(`Nie doczekano się: ${opis}`);
    },
    // Bez waitUntilComplete: czeka ono też na liczniki czasu, a minutnik liczy co sekundę bez końca.
    // Zmiana ekranu po „#” jest synchroniczna; na resztę czeka czekajNa w teście.
    async przejdz(hash) {
      okno.location.hash = hash;
      await new Promise((gotowe) => setTimeout(gotowe, 0));
    },
    element(selektor) {
      return okno.document.querySelector(selektor);
    },
    przycisk(nazwa) {
      return [...okno.document.querySelectorAll("button, a")].find(
        (el) => (el.getAttribute("aria-label") ?? el.textContent.trim()) === nazwa,
      );
    },
    zamknij: () => przegladarka.close(),
  };
  await strona.czekajNa(() => !strona.tekst().includes("Wczytuję przepisy"), "wczytanie strony");
  return strona;
}

export function wpiszWSzukanie(strona, slowo) {
  const pole = strona.element('input[type="search"]');
  pole.value = slowo;
  pole.dispatchEvent(new strona.okno.Event("input", { bubbles: true }));
}

// „Nic nie pasuje” pojawia się dopiero po wczytaniu zdrowszych wersji.
export async function zaczekajNaZdrowsze(strona) {
  wpiszWSzukanie(strona, "xyzxyz");
  const brak = () => strona.element(".szukaj__brak").textContent;
  await strona.czekajNa(() => brak().startsWith("Nic nie pasuje"), "zdrowsze wersje");
}
