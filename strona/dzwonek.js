// Dzwonek minutnika zaplanowany z góry w silniku dźwięku przeglądarki (Web Audio).
// Brave na Androidzie wstrzymuje stronę przy zgaszonym ekranie, więc odliczanie w stronie staje,
// a silnik dźwięku pracuje dalej i gra bipy o zaplanowanej chwili (sprawdzone na telefonie przez
// adb 2026-12-15). Silnik dźwięku nie prosi Androida o ściszenie muzyki – bipy grają na jej tle.
// Po 30 s samej ciszy Brave wyłącza silnik, więc dopóki coś liczy, gra pętla niesłyszalnego szumu
// (cyfrowa cisza nie wystarcza – też sprawdzone na telefonie).
// Firefox na Androidzie usypia także silnik dźwięku, więc tam (`wTle: false`) gra tylko bip przy starcie.
// Okienko alarmu i wibracja zostają w minutnik-ekran.js (po odblokowaniu).

const CO_ILE = 2000;
const PRZEZ = 5 * 60_000;
// Ok. -80 dB: niesłyszalne, ale nie „cisza” dla przeglądarki.
const GLOSNOSC_SZUMU = 0.0001;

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
export function utworzDzwonek({ Kontekst, pobierzDzwiek, wTle = true }) {
  let kontekst = null;
  let dzwiek = null;
  let wczytywanie = null;
  let zaplanowane = [];
  let ostatniPlan = null;
  let szum = null;
  let bip = null;
  let bipCzeka = false;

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

  function wlaczSzum() {
    if (szum) return;
    const bufor = kontekst.createBuffer(1, kontekst.sampleRate, kontekst.sampleRate);
    const probki = bufor.getChannelData(0);
    for (let i = 0; i < probki.length; i++) probki[i] = (Math.random() * 2 - 1) * GLOSNOSC_SZUMU;
    szum = kontekst.createBufferSource();
    szum.buffer = bufor;
    szum.loop = true;
    szum.connect(kontekst.destination);
    szum.start();
  }

  function wylaczSzum() {
    if (!szum) return;
    zatrzymaj(szum);
    szum = null;
  }

  function uspij() {
    kontekst.suspend().catch(() => {});
  }

  function zatrzymajBip() {
    const poprzedni = bip;
    bip = null;
    if (poprzedni) zatrzymaj(poprzedni);
  }

  async function przygotuj() {
    if (!Kontekst) return;
    try {
      kontekst ??= new Kontekst();
      await kontekst.resume();
      wczytywanie ??= pobierzDzwiek()
        .then((dane) => kontekst.decodeAudioData(dane))
        .then((zdekodowany) => {
          dzwiek = zdekodowany;
          // Od nowa z bieżącym czasem: wczytywanie mogło trwać.
          if (ostatniPlan) zaplanuj(ostatniPlan, Date.now());
        });
      await wczytywanie;
    } catch {
      // Bez Web Audio zostaje dźwięk okienka alarmu (po odblokowaniu).
      wczytywanie = null;
    }
  }

  // Po każdej zmianie listy minutników: stary plan znika, nowy z końców przyszłych minutników.
  function zaplanuj(konce, teraz) {
    ostatniPlan = konce;
    const chwile = planDzwonkow(konce, teraz);
    if (!chwile.length) bipCzeka = false;
    if (!kontekst) return;
    wyczyscPlan();
    if (!chwile.length) {
      wylaczSzum();
      // Uśpiony w połowie bip dograłby się przy następnym minutniku.
      zatrzymajBip();
      uspij();
      return;
    }
    if (!wTle) return;
    // Po uśpieniu (nic nie liczyło) silnik trzeba obudzić, inaczej plan by nie zagrał.
    kontekst.resume().catch(() => {});
    wlaczSzum();
    if (!dzwiek) return;
    graj(chwile);
  }

  return {
    // Przy dotknięciu (+1, +5 min): przeglądarki pozwalają włączyć dźwięk tylko po geście.
    async odblokuj() {
      if (wTle) await przygotuj();
    },

    // Przy starcie minutnika (także odblokowuje dźwięk): jeden dźwięk alarmu od razu, żeby było
    // słychać, czy telefon nie ma wyciszonych multimediów. Strona nie może tego odczytać.
    async bip() {
      bipCzeka = true;
      await przygotuj();
      if (!dzwiek || !bipCzeka) return;
      bipCzeka = false;
      zatrzymajBip();
      const zrodlo = kontekst.createBufferSource();
      zrodlo.buffer = dzwiek;
      zrodlo.connect(kontekst.destination);
      if (!wTle) {
        zrodlo.onended = () => {
          if (bip === zrodlo) uspij();
        };
      }
      bip = zrodlo;
      zrodlo.start();
    },

    zaplanuj,
  };
}
