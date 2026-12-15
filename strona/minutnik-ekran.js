// Minutnik ⏲️ na ekranie: miejsce w górnym pasku (⏲️ albo pigułka „⏲️ 4:12 +1”), okno nastawiania,
// alarm po upływie czasu i klikalne czasy w krokach przygotowania. Logika i zapis: minutnik.js.

import { formatujPozostaly, nazwaZKroku, znajdzCzasy } from "./minutnik.js";
import { odswiezPrzyciskBlokady } from "./blokada-ekranu.js";
import { pokazDymek } from "./pasek.js";
import { utworzDzwonek } from "./dzwonek.js";

const SZYBKIE_MINUTY = [5, 10, 15, 20, 30];
const DZWIEK = "strona/dzwiek/alarm.mp3";
const CO_ILE_ALARM = 2000;

function element(nazwa, klasa, tekst) {
  const nowy = document.createElement(nazwa);
  if (klasa) nowy.className = klasa;
  if (tekst) nowy.textContent = tekst;
  return nowy;
}

function przycisk(klasa, tekst, etykieta) {
  const nowy = element("button", klasa, tekst);
  nowy.type = "button";
  if (etykieta) nowy.setAttribute("aria-label", etykieta);
  return nowy;
}

export function utworzMinutnikEkran({ minutniki, blokadaEkranu }) {
  let licznik = null;
  let alarmDla = null;
  let powtarzanie = null;
  const dzwiek = new Audio(DZWIEK);
  dzwiek.preload = "none";
  // Dzwonki zaplanowane z góry grają też przy uśpionej stronie (zgaszony ekran w Firefoksie).
  const dzwonek = utworzDzwonek({
    Kontekst: window.AudioContext ?? window.webkitAudioContext,
    pobierzDzwiek: () => fetch(DZWIEK).then((odpowiedz) => odpowiedz.arrayBuffer()),
  });

  function zaplanujDzwonki() {
    dzwonek.zaplanuj(
      minutniki.lista().map((minutnik) => minutnik.koniec),
      Date.now(),
    );
  }

  // --- okno nastawiania ---
  const okno = element("dialog", "okno-minutnika");
  okno.setAttribute("aria-label", "Minutnik");
  const lista = element("ul", "okno-minutnika__lista");
  const pole = element("input", "okno-minutnika__pole");
  pole.type = "number";
  pole.inputMode = "numeric";
  pole.min = "1";
  pole.placeholder = "min";
  pole.setAttribute("aria-label", "Minuty");
  {
    const szybkie = element("div", "okno-minutnika__szybkie");
    for (const minuty of SZYBKIE_MINUTY) {
      const szybki = przycisk("filtr__pastylka", `${minuty} min`);
      szybki.addEventListener("click", () => uruchom("minutnik", minuty));
      szybkie.append(szybki);
    }
    const reczny = element("form", "okno-minutnika__reczny");
    const start = element("button", "do-zakupow", "start");
    start.type = "submit";
    reczny.append(pole, start);
    reczny.addEventListener("submit", (zdarzenie) => {
      zdarzenie.preventDefault();
      const minuty = Number(pole.value);
      if (minuty > 0) {
        uruchom("minutnik", minuty);
        pole.value = "";
      }
    });
    const zamknij = przycisk("skladniki__wyczysc", "zamknij");
    zamknij.addEventListener("click", () => okno.close());
    const dol = element("div", "okno-minutnika__dol");
    dol.append(zamknij);
    okno.append(element("h2", "okno-minutnika__tytul", "⏲️ Minutnik"), szybkie, reczny, lista, dol);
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
  {
    const ok = element("button", "do-zakupow", "ok");
    ok.type = "button";
    const odloz = przycisk("skladniki__wyczysc", "+5 min");
    ok.addEventListener("click", () => zakonczAlarm((id) => minutniki.usun(id)));
    odloz.addEventListener("click", () => {
      dzwonek.odblokuj();
      zakonczAlarm((id) => minutniki.odloz(id));
    });
    const przyciski = element("div", "alarm__przyciski");
    przyciski.append(ok, odloz);
    alarm.append(alarmTytul, przyciski);
    // Escape nie zamyka alarmu bez decyzji: ok albo +5 min.
    alarm.addEventListener("cancel", (zdarzenie) => zdarzenie.preventDefault());
  }
  document.body.append(okno, alarm);

  function zadzwon() {
    dzwiek.currentTime = 0;
    dzwiek.play().catch(() => {});
    navigator.vibrate?.([300, 150, 300]);
  }

  function pokazAlarm(minutnik) {
    alarmDla = minutnik.id;
    const nazwa = minutnik.nazwa.charAt(0).toUpperCase() + minutnik.nazwa.slice(1);
    alarmTytul.textContent = `⏲️ ${nazwa} – czas!`;
    if (okno.open) okno.close();
    alarm.showModal();
    // Strona znów działa: dzwonki z planu dla tego minutnika ustępują dzwonieniu okienka.
    zaplanujDzwonki();
    zadzwon();
    powtarzanie = setInterval(zadzwon, CO_ILE_ALARM);
  }

  function zakonczAlarm(akcja) {
    clearInterval(powtarzanie);
    dzwiek.pause();
    navigator.vibrate?.(0);
    akcja(alarmDla);
    alarmDla = null;
    alarm.close();
    odswiez();
  }

  // Przeglądarki telefonów grają dźwięk dopiero po geście: ciche odtworzenie przy starcie
  // minutnika pozwala alarmowi zagrać później bez dotknięcia.
  function odblokujDzwiek() {
    dzwiek.muted = true;
    dzwiek
      .play()
      .then(() => dzwiek.pause())
      .catch(() => {})
      .finally(() => (dzwiek.muted = false));
  }

  function uruchom(nazwa, minuty) {
    odblokujDzwiek();
    dzwonek.odblokuj();
    minutniki.dodaj(nazwa, minuty);
    pokazDymek(`Liczy ${minuty} min: ${nazwa}`);
    odswiez();
  }

  function rysujListe() {
    const wszystkie = minutniki.lista();
    if (!wszystkie.length) {
      lista.replaceChildren(element("li", "okno-minutnika__pusto", "Nic nie liczy."));
      return;
    }
    lista.replaceChildren(
      ...wszystkie.map((minutnik) => {
        const wiersz = element("li", "okno-minutnika__wiersz");
        const plus = przycisk("przycisk-ikony", "+1", `Dodaj minutę: ${minutnik.nazwa}`);
        plus.addEventListener("click", () => {
          dzwonek.odblokuj();
          minutniki.dodajMinute(minutnik.id);
          odswiez();
        });
        const usun = przycisk("przycisk-ikony", "✕", `Usuń minutnik: ${minutnik.nazwa}`);
        usun.addEventListener("click", () => {
          minutniki.usun(minutnik.id);
          odswiez();
        });
        const czas = element("span", "okno-minutnika__czas", formatujPozostaly(minutnik.pozostalo));
        czas.dataset.minutnik = String(minutnik.id);
        wiersz.append(element("span", "okno-minutnika__nazwa", minutnik.nazwa), czas, plus, usun);
        return wiersz;
      }),
    );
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

  // Co sekundę: same cyfry; pełne przerysowanie tylko po zmianie listy (odswiez).
  function tik() {
    const najblizszy = minutniki.najblizszy();
    for (const czas of document.querySelectorAll(".pigulka-minutnika__czas")) {
      czas.textContent = formatujPozostaly(najblizszy?.minutnik.pozostalo ?? 0);
    }
    const pozostale = new Map(minutniki.lista().map((m) => [String(m.id), m.pozostalo]));
    for (const czas of document.querySelectorAll(".okno-minutnika__czas")) {
      czas.textContent = formatujPozostaly(pozostale.get(czas.dataset.minutnik) ?? 0);
    }
    const minione = minutniki.minione();
    if (minione.length && alarmDla === null) pokazAlarm(minione[0]);
  }

  function odswiez() {
    const najblizszy = minutniki.najblizszy();
    for (const miejsce of document.querySelectorAll(".minutnik-miejsce")) {
      rysujMiejsce(miejsce, najblizszy);
    }
    rysujListe();
    zaplanujDzwonki();
    const liczy = Boolean(najblizszy);
    if (liczy !== blokadaEkranu.wymuszona) {
      blokadaEkranu.ustawWymuszenie(liczy).then(() => {
        for (const kawa of document.querySelectorAll(".naglowek__przyciski .przycisk-blokady")) {
          odswiezPrzyciskBlokady(kawa, blokadaEkranu);
        }
      });
    }
    clearInterval(licznik);
    licznik = liczy ? setInterval(tik, 1000) : null;
    tik();
  }

  function otworzOkno() {
    rysujListe();
    okno.showModal();
  }

  return {
    // Miejsce na lewo od ☕; w przepisie (zegar) bez liczenia pokazuje ⏲️.
    miejsceWPasku({ zegar = false } = {}) {
      const miejsce = element("span", "minutnik-miejsce");
      if (zegar) miejsce.dataset.zegar = "tak";
      rysujMiejsce(miejsce, minutniki.najblizszy());
      return miejsce;
    },
    // Czasy w krokach przygotowania (lista numerowana) jako przyciski startu.
    oznaczCzasyWKrokach(tresc) {
      for (const krok of tresc.querySelectorAll("ol > li")) {
        const nazwa = nazwaZKroku(krok.querySelector("strong")?.textContent);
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
    },
    odswiez,
  };
}
