// Dzwonek minutnika zaplanowany z góry w silniku dźwięku przeglądarki (Web Audio).
// Firefox na Androidzie usypia stronę przy zgaszonym ekranie, więc odliczanie w stronie staje;
// dźwięk ustawiony na konkretną chwilę w silniku dźwięku gra mimo to. Cicha pętla nie pozwala
// silnikowi zasnąć. Okienko i wibracja zostają w minutnik-ekran.js (po zapaleniu ekranu).

const CO_ILE = 2000;
const PRZEZ = 5 * 60_000;

// Chwile dzwonków (ms od „teraz”): od końca każdego przyszłego minutnika co 2 s przez 5 minut.
export function planDzwonkow(konce, teraz, { co = CO_ILE, przez = PRZEZ } = {}) {
  const chwile = new Set();
  for (const koniec of konce) {
    const za = koniec - teraz;
    if (za <= 0) continue;
    for (let krok = 0; krok < przez; krok += co) chwile.add(za + krok);
  }
  return [...chwile].sort((a, b) => a - b);
}

// Kontekst: konstruktor AudioContext (brak = przeglądarka bez Web Audio, dzwonek nic nie robi).
// pobierzDzwiek: funkcja zwracająca ArrayBuffer pliku dźwięku.
export function utworzDzwonek({ Kontekst, pobierzDzwiek }) {
  let kontekst = null;
  let dzwiek = null;
  let wczytywanie = null;
  let cisza = null;
  let zaplanowane = [];
  let ostatniPlan = null;

  function zatrzymaj(zrodlo) {
    try {
      zrodlo.stop();
    } catch {
      // Jeszcze nie wystartowało albo już skończyło.
    }
  }

  function wyczyscPlan() {
    for (const zrodlo of zaplanowane) zatrzymaj(zrodlo);
    zaplanowane = [];
  }

  function graj(chwile) {
    const start = kontekst.currentTime;
    for (const ms of chwile) {
      const zrodlo = kontekst.createBufferSource();
      zrodlo.buffer = dzwiek;
      zrodlo.connect(kontekst.destination);
      zrodlo.start(start + ms / 1000);
      zaplanowane.push(zrodlo);
    }
  }

  function wlaczCisze() {
    if (cisza) return;
    cisza = kontekst.createBufferSource();
    cisza.buffer = kontekst.createBuffer(1, kontekst.sampleRate, kontekst.sampleRate);
    cisza.loop = true;
    cisza.connect(kontekst.destination);
    cisza.start();
  }

  function wylaczCisze() {
    if (!cisza) return;
    zatrzymaj(cisza);
    cisza = null;
  }

  return {
    // Przy starcie minutnika (dotknięcie): przeglądarki pozwalają włączyć dźwięk tylko po geście.
    async odblokuj() {
      if (!Kontekst) return;
      try {
        kontekst ??= new Kontekst();
        const wznowienie = kontekst.resume();
        wlaczCisze();
        await wznowienie;
        wczytywanie ??= pobierzDzwiek()
          .then((dane) => kontekst.decodeAudioData(dane))
          .then((zdekodowany) => {
            dzwiek = zdekodowany;
            // Od nowa z bieżącym czasem: wczytywanie mogło trwać.
            if (ostatniPlan) this.zaplanuj(ostatniPlan, Date.now());
          });
        await wczytywanie;
      } catch {
        // Bez Web Audio zostaje dźwięk okienka alarmu (po zapaleniu ekranu).
        wczytywanie = null;
      }
    },

    // Po każdej zmianie listy minutników: stary plan znika, nowy z końców przyszłych minutników.
    zaplanuj(konce, teraz) {
      ostatniPlan = konce;
      if (!kontekst) return;
      wyczyscPlan();
      const chwile = planDzwonkow(konce, teraz);
      if (!chwile.length) {
        wylaczCisze();
        kontekst.suspend().catch(() => {});
        return;
      }
      // Po uśpieniu (nic nie liczyło) silnik trzeba obudzić, inaczej plan by nie zagrał.
      kontekst.resume().catch(() => {});
      wlaczCisze();
      if (!dzwiek) return;
      graj(chwile);
    },
  };
}
