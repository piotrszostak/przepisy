// Minutnik ⏲️ na ekranie: miejsce w górnym pasku (⏲️ albo pigułka „⏲️ 4:12 +1”), okno minutnika
// (najbliższy w dużym kółku, pozostałe w „dalej”, gotowe czasy w „nowy”), alarm na cały ekran
// i klikalne czasy w krokach przygotowania. Logika i zapis: minutnik.js.

import {
  dzwoniWTle,
  formatujPoCzasie,
  formatujPozostaly,
  nazwaZKroku,
  przytnijDoMiejsca,
  znajdzCzasy,
} from "./minutnik.js";
import { odswiezPrzyciskiBlokady } from "./blokada-ekranu.js";
import { pokazDymek } from "./pasek.js";
import { utworzDzwonek } from "./dzwonek.js";
import { element } from "./element.js";

const SZYBKIE_MINUTY = [5, 10, 15, 20, 30];
const DZWIEK = "strona/dzwiek/alarm.mp3";
const CO_ILE_ALARM = 2000;
const MINUTA = 60_000;
const SVG = "http://www.w3.org/2000/svg";

function naAndroidzie() {
  return /Android/.test(navigator.userAgent);
}

function przycisk(klasa, tekst, etykieta) {
  const nowy = element("button", klasa, tekst);
  nowy.type = "button";
  if (etykieta) nowy.setAttribute("aria-label", etykieta);
  return nowy;
}

// Na komputerze bez głośności multimediów: to osobny suwak tylko w telefonie.
function trescPomocy() {
  const krotkiDzwiek = "Przy włączeniu minutnika zagra krótki dźwięk – tak głośno zadzwoni alarm.";
  return naAndroidzie() ? `Alarm gra głośnością multimediów. ${krotkiDzwiek}` : krotkiDzwiek;
}

function minutyCalosci(minutnik) {
  return Math.max(1, Math.round(minutnik.calosc / MINUTA));
}

// Najmniejszy ruch łuku (z 100 długości kółka), który warto przerysować: ok. 0,8 px w oknie minutnika.
// Przerysowanie w każdej klatce (120 Hz) zjadało na telefonie cały rdzeń procesora.
const NAJMNIEJSZY_RUCH_LUKU = 0.05;
const ostatniUlamek = new WeakMap();

// Łuk kółka: ile z pełnej długości jeszcze zostało (kółko opróżnia się z upływem czasu).
// Z `pomijajDrobne` łuk zmienia się dopiero przy widocznym ruchu (przy końcu odliczania zawsze).
function ustawPostep(luk, teraz = Date.now(), { pomijajDrobne = false } = {}) {
  const koniec = Number(luk.getAttribute("data-koniec"));
  const calosc = Number(luk.getAttribute("data-calosc"));
  const ulamek = calosc > 0 ? Math.min(1, Math.max(0, koniec - teraz) / calosc) : 0;
  const dlugosc = ulamek * 100;
  const poprzednia = ostatniUlamek.get(luk);
  if (pomijajDrobne && poprzednia !== undefined && dlugosc > 0) {
    if (Math.abs(dlugosc - poprzednia) < NAJMNIEJSZY_RUCH_LUKU) return;
  }
  ostatniUlamek.set(luk, dlugosc);
  luk.setAttribute("stroke-dasharray", `${dlugosc.toFixed(2)} 100`);
}

function okrag(klasa) {
  const nowy = document.createElementNS(SVG, "circle");
  nowy.setAttribute("class", klasa);
  nowy.setAttribute("cx", "50");
  nowy.setAttribute("cy", "50");
  nowy.setAttribute("r", "44");
  return nowy;
}

// Kółko postępu; bez minutnika – sam pusty tor.
function kolo(minutnik) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "kolo-minutnika");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.append(okrag("kolo-minutnika__tor"));
  if (minutnik) {
    const luk = okrag("kolo-minutnika__postep");
    luk.setAttribute("pathLength", "100");
    luk.setAttribute("transform", "rotate(-90 50 50)");
    luk.setAttribute("data-minutnik", String(minutnik.id));
    luk.setAttribute("data-koniec", String(minutnik.koniec));
    luk.setAttribute("data-calosc", String(minutnik.calosc));
    ustawPostep(luk);
    svg.append(luk);
  }
  return svg;
}

// Cyfry odświeżane co sekundę przez tik().
function czasMinutnika(klasa, minutnik) {
  const czas = element("span", `${klasa} minutnik-czas`, formatujPozostaly(minutnik.pozostalo));
  czas.dataset.minutnik = String(minutnik.id);
  return czas;
}

export function utworzMinutnikEkran({ minutniki, blokadaEkranu }) {
  let licznik = null;
  let alarmDla = null;
  let powtarzanie = null;
  let poCzasie = null;
  let klatka = null;
  // Minutnik wybrany z „dalej” do dużego kółka; po zamknięciu okna wraca najbliższy.
  let bohaterId = null;
  const dzwiek = new Audio();
  dzwiek.preload = "none";
  // Jedno odtwarzanie w pętli (plik ma 2 s: bip i cisza): Android ścisza muzykę raz na cały
  // alarm, a nie przy każdym bipie.
  dzwiek.loop = true;
  // Bipy zaplanowane z góry grają przy zgaszonym ekranie (Brave); Firefox na Androidzie usypia
  // silnik dźwięku, więc tam gra tylko bip przy starcie.
  const dzwonek = utworzDzwonek({
    Kontekst: window.AudioContext ?? window.webkitAudioContext,
    wTle: dzwoniWTle(navigator.userAgent),
    pobierzDzwiek: () => fetch(DZWIEK).then((odpowiedz) => odpowiedz.arrayBuffer()),
  });

  function zaplanujDzwonki() {
    dzwonek.zaplanuj(
      minutniki.lista().map((minutnik) => minutnik.koniec),
      Date.now(),
    );
  }

  // --- okno minutnika ---
  const okno = element("dialog", "okno-minutnika");
  okno.setAttribute("aria-label", "Minutnik");
  const tytul = element("h2", "okno-minutnika__tytul");
  const tresc = element("div", "okno-minutnika__tresc");
  const pole = element("input", "okno-minutnika__pole");
  pole.type = "number";
  pole.inputMode = "numeric";
  pole.min = "1";
  pole.placeholder = "min";
  pole.setAttribute("aria-label", "Minuty");
  // Pole z przyciskiem żyje przez całe życie okna, żeby przerysowanie nie gubiło wpisanej liczby.
  const reczny = element("form", "okno-minutnika__reczny");
  {
    const start = element("button", "do-zakupow", "Start");
    start.type = "submit";
    start.setAttribute("aria-label", "Uruchom minutnik na wpisaną liczbę minut");
    reczny.append(pole, start);
    reczny.addEventListener("submit", (zdarzenie) => {
      zdarzenie.preventDefault();
      const minuty = Number(pole.value);
      if (minuty > 0) {
        uruchom("minutnik", minuty);
        pole.value = "";
      }
    });
    const zamknij = przycisk("przycisk-ikony okno-minutnika__zamknij", "✕", "Zamknij minutniki");
    zamknij.addEventListener("click", () => okno.close());
    const glowa = element("div", "okno-minutnika__glowa");
    const ikonaPomocy = przycisk("przycisk-ikony", "⏲️", "Pomoc: dźwięk alarmu");
    const pomoc = element("p", "przepis__uwaga okno-minutnika__pomoc", trescPomocy());
    pomoc.id = "pomoc-minutnika";
    ikonaPomocy.setAttribute("aria-controls", pomoc.id);
    const pokazPomoc = (widoczna) => {
      pomoc.hidden = !widoczna;
      ikonaPomocy.setAttribute("aria-expanded", String(widoczna));
    };
    pokazPomoc(false);
    ikonaPomocy.addEventListener("click", () => pokazPomoc(pomoc.hidden));
    okno.addEventListener("close", () => pokazPomoc(false));
    glowa.append(ikonaPomocy, tytul, zamknij);
    okno.append(glowa, pomoc, tresc);
    // Dotknięcie tła poza oknem zamyka je.
    okno.addEventListener("click", (zdarzenie) => {
      if (zdarzenie.target === okno) okno.close();
    });
  }

  // --- alarm ---
  const alarm = element("dialog", "alarm");
  alarm.setAttribute("role", "alertdialog");
  const alarmTytul = element("h2", "alarm__tytul");
  alarm.setAttribute("aria-labelledby", "alarm-tytul");
  alarmTytul.id = "alarm-tytul";
  const alarmOpis = element("p", "alarm__opis");
  // Ile minęło od końca, liczone dalej: po odblokowaniu telefonu widać, kiedy się skończył.
  const alarmPoCzasie = element("p", "alarm__po-czasie");
  const alarmDalej = element("div", "alarm__dalej");
  {
    const ok = przycisk("alarm__ok", "OK");
    const odloz = przycisk("alarm__wiecej", "+5 min");
    ok.addEventListener("click", () => zakonczAlarm((id) => minutniki.usun(id)));
    odloz.addEventListener("click", () => {
      dzwonek.odblokuj();
      zakonczAlarm((id) => minutniki.odloz(id));
    });
    const przyciski = element("div", "alarm__przyciski");
    przyciski.append(ok, odloz);
    const ikona = element("span", "alarm__ikona", "⏲️");
    ikona.setAttribute("aria-hidden", "true");
    const srodek = element("div", "alarm__srodek");
    srodek.append(ikona, alarmTytul, alarmPoCzasie, alarmOpis, przyciski);
    alarm.append(srodek, alarmDalej);
    // Escape nie zamyka alarmu bez decyzji: ok albo +5 min.
    alarm.addEventListener("cancel", (zdarzenie) => zdarzenie.preventDefault());
  }
  document.body.append(okno, alarm);

  function zawibruj() {
    navigator.vibrate?.([300, 150, 300]);
  }

  // Pozostałe minutniki pod alarmem; te, które skończyły się w trakcie, liczą „+m:ss” (tik()).
  function rysujDalejWAlarmie() {
    const pozostale = minutniki.lista().filter((m) => m.id !== alarmDla);
    if (!pozostale.length) {
      alarmDalej.replaceChildren();
      return;
    }
    const kafle = element("div", "alarm__kafle");
    for (const minutnik of pozostale) {
      const kafel = element("div", "alarm__kafel");
      const opis = element("span", "", minutnik.nazwa);
      const czas = czasMinutnika("alarm__czas", minutnik);
      opis.append(czas);
      kafel.append(kolo(minutnik), opis);
      kafle.append(kafel);
      pokazKoniecNaKaflu(czas, minutnik);
    }
    alarmDalej.replaceChildren(kafle);
  }

  function pokazKoniecNaKaflu(czas, minutnik) {
    const kafel = czas.closest(".alarm__kafel");
    if (!kafel || minutnik.pozostalo > 0) return;
    kafel.classList.add("alarm__kafel--koniec");
    czas.textContent = formatujPoCzasie(Date.now() - minutnik.koniec);
  }

  function pokazAlarm(minutnik) {
    alarmDla = minutnik.id;
    const nazwa = minutnik.nazwa.charAt(0).toUpperCase() + minutnik.nazwa.slice(1);
    alarmTytul.textContent = `${nazwa} – czas!`;
    alarmOpis.textContent = `Minęło ${minutyCalosci(minutnik)} min`;
    rysujDalejWAlarmie();
    const odswiezPoCzasie = () => {
      alarmPoCzasie.textContent = formatujPoCzasie(Date.now() - minutnik.koniec);
    };
    odswiezPoCzasie();
    poCzasie = setInterval(odswiezPoCzasie, 1000);
    if (okno.open) okno.close();
    alarm.showModal();
    wlaczPlynneKola();
    // Pigułka przechodzi na najbliższy, który jeszcze liczy.
    rysujMiejsca(minutniki.najblizszy());
    // Strona znów działa: bipy z planu dla tego minutnika ustępują dźwiękowi okienka.
    zaplanujDzwonki();
    dzwiek.src = DZWIEK;
    dzwiek.play().catch(() => {});
    zawibruj();
    powtarzanie = setInterval(zawibruj, CO_ILE_ALARM);
  }

  function zakonczAlarm(akcja) {
    clearInterval(powtarzanie);
    clearInterval(poCzasie);
    dzwiek.pause();
    // Po samej pauzie Brave dalej każe Androidowi ściszać muzykę; oddaje dźwięk bez pliku.
    dzwiek.removeAttribute("src");
    dzwiek.load();
    navigator.vibrate?.(0);
    akcja(alarmDla);
    alarmDla = null;
    alarm.close();
    odswiez();
  }

  function uruchom(nazwa, minuty) {
    dzwonek.bip();
    minutniki.dodaj(nazwa, minuty);
    const odliczanie = `Odliczanie – ${minuty} min – ${nazwa}`;
    // Android wycisza i zamraża stronę w tle (docs/decyzje.md, 2026-12-26).
    if (naAndroidzie())
      pokazDymek(`${odliczanie}\nAlarm zadzwoni tylko przy otwartej stronie`, 5000);
    else pokazDymek(odliczanie);
    odswiez();
  }

  function gotoweCzasy(duze) {
    const gotowe = element(
      "div",
      duze ? "okno-minutnika__gotowe okno-minutnika__gotowe--duze" : "okno-minutnika__gotowe",
    );
    for (const minuty of SZYBKIE_MINUTY) {
      const szybki = przycisk("filtr__pastylka", `${minuty} `, `Uruchom minutnik ${minuty} min`);
      szybki.append(element("small", "", "min"));
      szybki.dataset.klucz = `gotowe-${minuty}`;
      szybki.addEventListener("click", () => uruchom("minutnik", minuty));
      gotowe.append(szybki);
    }
    return gotowe;
  }

  // Nazwa w kole: najwyżej dwa rzędy, górny węższy (wcięcia po bokach), jak cięciwy okręgu.
  function ksztaltNazwy(znacznik) {
    const ksztalt = element(znacznik, "okno-minutnika__nazwa");
    for (const strona of ["lewe", "prawe"]) {
      const wciecie = element("span", `okno-minutnika__wciecie okno-minutnika__wciecie--${strona}`);
      wciecie.setAttribute("aria-hidden", "true");
      ksztalt.append(wciecie);
    }
    return ksztalt;
  }

  // Rząd może się składać z kilku prostokątów: liczy różne wysokości.
  const rzedy = (tekst) =>
    new Set([...tekst.getClientRects()].map((prostokat) => Math.round(prostokat.top))).size;

  // Za długa nazwa kończy się „…”; mierzy dopiero okno na ekranie (zamknięte nie ma wymiarów).
  function dopasujNazwe() {
    const tekst = tresc.querySelector(".okno-minutnika__nazwa-tekst");
    if (!tekst || !okno.open) return;
    tekst.textContent = przytnijDoMiejsca(tekst.dataset.pelna, (proba) => {
      tekst.textContent = proba;
      return rzedy(tekst) <= 2;
    });
  }

  // Nazwa w dużym kółku: dotknięcie pozwala ją pisać w tym samym miejscu, bez pola;
  // Enter albo wyjście zapisuje, Escape wraca.
  function nazwaDoZmiany(minutnik) {
    const nazwa = ksztaltNazwy("button");
    nazwa.type = "button";
    nazwa.setAttribute("aria-label", `Zmień nazwę: ${minutnik.nazwa}`);
    const tekst = element("span", "okno-minutnika__nazwa-tekst", minutnik.nazwa);
    tekst.dataset.pelna = minutnik.nazwa;
    nazwa.append(tekst);
    nazwa.addEventListener("click", () => {
      const edycja = ksztaltNazwy("div");
      edycja.classList.add("okno-minutnika__nazwa--edycja");
      const pole = element("span", "okno-minutnika__nazwa-pole", minutnik.nazwa);
      pole.contentEditable = "plaintext-only";
      pole.enterKeyHint = "done";
      pole.setAttribute("role", "textbox");
      pole.setAttribute("aria-label", "Nazwa minutnika");
      edycja.append(pole);
      // Więcej niż dwa rzędy albo 40 znaków: ostatni znak nie wchodzi. Dawną dłuższą nazwę da się skracać.
      let ostatnia = minutnik.nazwa;
      pole.addEventListener("input", () => {
        const krotsza = pole.textContent.length < ostatnia.length;
        if (krotsza || (pole.textContent.length <= 40 && rzedy(pole) <= 2)) {
          ostatnia = pole.textContent;
          return;
        }
        pole.textContent = ostatnia;
        getSelection().collapse(pole, pole.childNodes.length);
      });
      let gotowe = false;
      const zakoncz = (zapisac) => {
        if (gotowe) return;
        gotowe = true;
        if (zapisac) minutniki.zmienNazwe(minutnik.id, pole.textContent);
        odswiez();
        tresc.querySelector(`[data-klucz="nazwa-${minutnik.id}"]`)?.focus();
      };
      pole.addEventListener("keydown", (zdarzenie) => {
        if (zdarzenie.key === "Enter") {
          // Bez tego Enter trafia jeszcze w przycisk nazwy (fokus wraca na niego) i otwiera pole znowu.
          zdarzenie.preventDefault();
          zakoncz(true);
        }
        if (zdarzenie.key === "Escape") {
          // Escape zamknąłby całe okno: tu tylko porzuca zmianę nazwy.
          zdarzenie.preventDefault();
          zakoncz(false);
        }
      });
      pole.addEventListener("blur", () => zakoncz(true));
      nazwa.replaceWith(edycja);
      pole.focus();
      getSelection().selectAllChildren(pole);
    });
    nazwa.dataset.klucz = `nazwa-${minutnik.id}`;
    return nazwa;
  }

  function tarcza(minutnik) {
    const srodek = element("div", "okno-minutnika__srodek");
    srodek.append(
      nazwaDoZmiany(minutnik),
      czasMinutnika("okno-minutnika__cyfry", minutnik),
      element("span", "okno-minutnika__z", `z ${minutyCalosci(minutnik)} min`),
    );
    const kolko = element("div", "okno-minutnika__tarcza");
    kolko.append(kolo(minutnik), srodek);

    const plus = przycisk("skladniki__wyczysc", "+1 min", `Dodaj minutę: ${minutnik.nazwa}`);
    plus.dataset.klucz = `plus-${minutnik.id}`;
    plus.addEventListener("click", () => {
      dzwonek.odblokuj();
      minutniki.dodajMinute(minutnik.id);
      odswiez();
    });
    const usun = przycisk("skladniki__wyczysc", "✕ Usuń", `Usuń minutnik: ${minutnik.nazwa}`);
    usun.addEventListener("click", () => {
      minutniki.usun(minutnik.id);
      odswiez();
    });
    const akcje = element("div", "okno-minutnika__akcje");
    akcje.append(plus, usun);

    const lewa = element("div", "okno-minutnika__lewa");
    lewa.append(kolko, akcje);
    return lewa;
  }

  function dalej(pozostale) {
    const lista = element("div", "okno-minutnika__dalej");
    for (const minutnik of pozostale) {
      const pozycja = przycisk("okno-minutnika__pozycja", "", `Pokaż w kółku: ${minutnik.nazwa}`);
      pozycja.dataset.klucz = `dalej-${minutnik.id}`;
      const opis = element("span", "");
      opis.append(
        element("span", "okno-minutnika__pozycja-nazwa", minutnik.nazwa),
        czasMinutnika("okno-minutnika__pozycja-czas", minutnik),
      );
      pozycja.append(kolo(minutnik), opis);
      pozycja.addEventListener("click", () => {
        bohaterId = minutnik.id;
        rysujOkno();
        // Dotknięta pozycja znika z „dalej”: fokus idzie do „+1 min” minutnika w kółku.
        tresc.querySelector(`[data-klucz="plus-${minutnik.id}"]`)?.focus();
      });
      lista.append(pozycja);
    }
    return lista;
  }

  function rysujOkno() {
    const wszystkie = minutniki.lista();
    // Przerysowanie podmienia przyciski: fokus wraca na odpowiednik (np. „+1 min” tego samego minutnika).
    const klucz = document.activeElement?.dataset?.klucz;
    if (!wszystkie.length) {
      tytul.textContent = "Minutnik";
      const srodek = element("div", "okno-minutnika__srodek");
      srodek.append(element("span", "", "Nic nie odlicza."));
      const pusta = element("div", "okno-minutnika__tarcza okno-minutnika__tarcza--pusta");
      pusta.append(kolo(null), srodek);
      tresc.classList.remove("okno-minutnika__tresc--dwie");
      tresc.replaceChildren(pusta, gotoweCzasy(true), reczny);
    } else {
      if (wszystkie.length === 1) {
        tytul.textContent = "Minutnik";
      } else {
        tytul.replaceChildren(
          "Minutniki ",
          element("small", "", `· odliczają ${wszystkie.length}`),
        );
      }
      const bohater = wszystkie.find((m) => m.id === bohaterId) ?? wszystkie[0];
      const pozostale = wszystkie.filter((m) => m !== bohater);
      const prawa = element("div", "okno-minutnika__prawa");
      if (pozostale.length) {
        prawa.append(dalej(pozostale));
      }
      const nowy = element("div", "okno-minutnika__nowy");
      nowy.append(element("p", "okno-minutnika__etykieta", "Nowy"), gotoweCzasy(false), reczny);
      prawa.append(nowy);
      tresc.classList.add("okno-minutnika__tresc--dwie");
      tresc.replaceChildren(tarcza(bohater), prawa);
    }
    dopasujNazwe();
    if (klucz) tresc.querySelector(`[data-klucz="${klucz}"]`)?.focus();
  }

  function rysujMiejsce(miejsce, najblizszy) {
    if (najblizszy) {
      const pigulka = przycisk("pigulka-minutnika", "", "Minutniki");
      const czas = formatujPozostaly(najblizszy.minutnik.pozostalo);
      pigulka.append("⏲️ ", element("span", "pigulka-minutnika__czas", czas));
      if (najblizszy.wiecej) {
        pigulka.append(" ", element("small", "", `+${najblizszy.wiecej}`));
      }
      pigulka.addEventListener("click", otworzOkno);
      miejsce.replaceChildren(pigulka);
    } else if (miejsce.dataset.zegar) {
      const zegar = przycisk("przycisk-ikony", "⏲️", "Minutnik");
      zegar.addEventListener("click", otworzOkno);
      miejsce.replaceChildren(zegar);
    } else {
      miejsce.replaceChildren();
    }
  }

  function rysujMiejsca(najblizszy) {
    for (const miejsce of document.querySelectorAll(".minutnik-miejsce")) {
      rysujMiejsce(miejsce, najblizszy);
    }
  }

  // Co sekundę: same cyfry i kółka; pełne przerysowanie tylko po zmianie listy (odswiez).
  function tik() {
    const najblizszy = minutniki.najblizszy();
    for (const czas of document.querySelectorAll(".pigulka-minutnika__czas")) {
      czas.textContent = formatujPozostaly(najblizszy?.minutnik.pozostalo ?? 0);
    }
    const wedlugId = new Map(minutniki.lista().map((m) => [String(m.id), m]));
    for (const czas of document.querySelectorAll(".minutnik-czas[data-minutnik]")) {
      const minutnik = wedlugId.get(czas.dataset.minutnik);
      czas.textContent = formatujPozostaly(minutnik?.pozostalo ?? 0);
      if (minutnik) pokazKoniecNaKaflu(czas, minutnik);
    }
    // Z płynnym ruchem kółka przesuwa plynneKola(); tu co sekundę, gdy ruch wyłączony.
    if (klatka === null) {
      for (const luk of document.querySelectorAll(".kolo-minutnika__postep")) ustawPostep(luk);
    }
    const minione = minutniki.minione();
    if (minione.length && alarmDla === null) pokazAlarm(minione[0]);
  }

  function odswiez() {
    const najblizszy = minutniki.najblizszy();
    rysujMiejsca(najblizszy);
    rysujOkno();
    zaplanujDzwonki();
    const liczy = Boolean(najblizszy);
    if (liczy !== blokadaEkranu.wymuszonaPrzez("minutnik")) {
      blokadaEkranu
        .ustawWymuszenie("minutnik", liczy)
        .then(() => odswiezPrzyciskiBlokady(blokadaEkranu));
    }
    clearInterval(licznik);
    licznik = liczy ? setInterval(tik, 1000) : null;
    wlaczPlynneKola();
    tik();
  }

  // Kółka przesuwane w każdej klatce: odliczanie co sekundę nie trafia równo i ruch by szarpał.
  // Tylko przy otwartym oknie albo alarmie i gdy coś liczy; bez ruchu (ustawienie systemu) – co sekundę.
  function wlaczPlynneKola() {
    const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (klatka === null && ruch && minutniki.najblizszy() && (okno.open || alarm.open)) {
      plynneKola();
    }
  }

  function plynneKola() {
    if (!minutniki.najblizszy() || !(okno.open || alarm.open)) {
      klatka = null;
      return;
    }
    const teraz = Date.now();
    for (const luk of document.querySelectorAll(".kolo-minutnika__postep")) {
      ustawPostep(luk, teraz, { pomijajDrobne: true });
    }
    klatka = requestAnimationFrame(plynneKola);
  }

  function otworzOkno() {
    bohaterId = null;
    rysujOkno();
    okno.showModal();
    dopasujNazwe();
    wlaczPlynneKola();
  }

  // Czasy w treści kroku („10 minut”) jako przyciski startu minutnika o podanej nazwie.
  function oznaczCzasy(krok, tytulKroku) {
    const nazwa = nazwaZKroku(tytulKroku);
    const spacer = document.createTreeWalker(krok, NodeFilter.SHOW_TEXT);
    const wezly = [];
    while (spacer.nextNode()) wezly.push(spacer.currentNode);
    for (const wezel of wezly) {
      const czasy = znajdzCzasy(wezel.data);
      if (!czasy.length || wezel.parentElement.closest("button, a")) continue;
      const czesci = [];
      let od = 0;
      for (const czas of czasy) {
        czesci.push(wezel.data.slice(od, czas.poczatek));
        const start = przycisk("czas-kroku", `⏲ ${czas.tekst}`);
        start.setAttribute("aria-label", `Uruchom minutnik ${czas.minuty} min: ${nazwa}`);
        start.addEventListener("click", () => uruchom(nazwa, czas.minuty));
        czesci.push(start);
        od = czas.koniec;
      }
      czesci.push(wezel.data.slice(od));
      wezel.replaceWith(...czesci);
    }
  }

  return {
    // Miejsce na lewo od ☕; w przepisie (zegar) bez liczenia pokazuje ⏲️.
    miejsceWPasku({ zegar = false } = {}) {
      const miejsce = element("span", "minutnik-miejsce");
      if (zegar) miejsce.dataset.zegar = "tak";
      rysujMiejsce(miejsce, minutniki.najblizszy());
      return miejsce;
    },
    oznaczCzasy,
    // Wszystkie kroki przygotowania (lista numerowana) w całym przepisie.
    oznaczCzasyWKrokach(tresc) {
      for (const krok of tresc.querySelectorAll("ol > li")) {
        oznaczCzasy(krok, krok.querySelector("strong")?.textContent);
      }
    },
    odswiez,
  };
}
