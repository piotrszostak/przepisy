// Zrzuty strony do README (telefon, oba motywy). Użycie: node skrypty/zrzuty-readme.js

import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, sep } from "node:path";
import { setTimeout as czekaj } from "node:timers/promises";

const PROJEKT = await realpath(join(import.meta.dirname, ".."));
const ZRZUTY = "docs/zrzuty";
const PRZEGLADARKI = ["/usr/bin/chromium", "/usr/bin/brave"];
const PRZEPIS = "#/przepis/wypieki/chleb-ziolowy";
// Wyrastanie: krótki krok z minutnikiem, mieści się cały na ekranie.
const KROK = 6;
const MOTYWY = ["jasny", "ciemny"];
const LIMIT_MS = 20_000;
const PAUZA_NA_ANIMACJE_MS = 600;

const TYPY = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
};

async function podajPlik(zadanie, odpowiedz) {
  if (zadanie.method !== "GET") {
    odpowiedz.writeHead(405, { Allow: "GET" }).end();
    return;
  }
  try {
    const sciezka = decodeURIComponent(zadanie.url.split("?")[0]);
    // realpath: także dowiązanie nie może wyprowadzić poza projekt.
    const plik = await realpath(join(PROJEKT, sciezka === "/" ? "index.html" : sciezka));
    if (!plik.startsWith(PROJEKT + sep)) {
      odpowiedz.writeHead(403).end();
      return;
    }
    const tresc = await readFile(plik);
    const typ = TYPY[extname(plik).toLowerCase()] ?? "application/octet-stream";
    odpowiedz.writeHead(200, { "Content-Type": typ }).end(tresc);
  } catch (blad) {
    const brak = ["ENOENT", "ENOTDIR", "EISDIR"].includes(blad.code);
    odpowiedz.writeHead(brak ? 404 : blad instanceof URIError ? 400 : 500).end();
  }
}

async function uruchomSerwer() {
  const serwer = createServer(podajPlik);
  serwer.listen(0, "127.0.0.1");
  await once(serwer, "listening");
  return serwer;
}

function uruchomPrzegladarke(profil) {
  const program = PRZEGLADARKI.find((sciezka) => existsSync(sciezka));
  if (!program) throw new Error(`Nie ma przeglądarki: ${PRZEGLADARKI.join(" ani ")}.`);
  return spawn(
    program,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profil}`,
      "--hide-scrollbars",
      "--no-first-run",
      "--disable-extensions",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
}

function adresDevTools(przegladarka) {
  return new Promise((gotowe, odrzuc) => {
    let dziennik = "";
    const przerwij = (powod) => {
      clearTimeout(limit);
      odrzuc(new Error(`${powod}\n${dziennik.trim()}`.trim()));
    };
    const limit = setTimeout(
      () => przerwij(`Przeglądarka nie podała adresu DevTools w ${LIMIT_MS / 1000} s.`),
      LIMIT_MS,
    );
    przegladarka.stderr.setEncoding("utf8").on("data", (tekst) => {
      dziennik += tekst;
      const adres = dziennik.match(/DevTools listening on (ws:\/\/\S+)\s/)?.[1];
      if (!adres) return;
      clearTimeout(limit);
      gotowe(adres);
    });
    przegladarka.on("error", (blad) =>
      przerwij(`Nie udało się uruchomić przeglądarki: ${blad.message}`),
    );
    przegladarka.on("close", (kod, sygnal) =>
      przerwij(`Przeglądarka zamknęła się od razu po starcie (${sygnal ?? `kod ${kod}`}).`),
    );
  });
}

// Chrome DevTools Protocol: polecenia z numerem i odpowiedzi z tym samym numerem.
async function polacz(adres) {
  const gniazdo = new WebSocket(adres);
  const oczekujace = new Map();
  const sluchacze = new Map();
  let numer = 0;
  let otwarte = false;

  await new Promise((gotowe, odrzuc) => {
    const limit = setTimeout(
      () => odrzuc(new Error("Brak połączenia z przeglądarką (limit czasu).")),
      LIMIT_MS,
    );
    gniazdo.addEventListener("open", () => {
      clearTimeout(limit);
      otwarte = true;
      gotowe();
    });
    gniazdo.addEventListener("close", () => {
      clearTimeout(limit);
      otwarte = false;
      const blad = new Error("Przeglądarka zerwała połączenie.");
      odrzuc(blad);
      for (const { odrzuc: odrzucPolecenie } of oczekujace.values()) odrzucPolecenie(blad);
      oczekujace.clear();
    });
  });

  gniazdo.addEventListener("message", ({ data }) => {
    const { id, method, result, error } = JSON.parse(data);
    if (method) {
      sluchacze.get(method)?.();
      sluchacze.delete(method);
      return;
    }
    const polecenie = oczekujace.get(id);
    oczekujace.delete(id);
    if (error) polecenie?.odrzuc(new Error(`${polecenie.metoda}: ${error.message}`));
    else polecenie?.gotowe(result);
  });

  return {
    wyslij(metoda, params = {}, sessionId) {
      if (!otwarte) return Promise.reject(new Error("Przeglądarka zerwała połączenie."));
      const id = ++numer;
      const odpowiedz = new Promise((gotowe, odrzuc) => {
        oczekujace.set(id, { metoda, gotowe, odrzuc });
      });
      gniazdo.send(JSON.stringify({ id, method: metoda, params, sessionId }));
      return zLimitem(odpowiedz, `odpowiedź przeglądarki na ${metoda}`);
    },
    zdarzenie(nazwa) {
      return zLimitem(new Promise((gotowe) => sluchacze.set(nazwa, gotowe)), nazwa);
    },
  };
}

function zLimitem(obietnica, naCo) {
  let limit;
  const poCzasie = new Promise((_, odrzuc) => {
    limit = setTimeout(
      () => odrzuc(new Error(`Minęło ${LIMIT_MS / 1000} s czekania na: ${naCo}.`)),
      LIMIT_MS,
    );
  });
  return Promise.race([obietnica, poCzasie]).finally(() => clearTimeout(limit));
}

async function otworzKarte(polaczenie) {
  const { targetId } = await polaczenie.wyslij("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await polaczenie.wyslij("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const wyslij = (metoda, params) => polaczenie.wyslij(metoda, params, sessionId);

  await wyslij("Page.enable");
  // Okno Chromium ma minimalną szerokość większą niż telefon, stąd emulacja zamiast --window-size.
  await wyslij("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await wyslij("Emulation.setTouchEmulationEnabled", { enabled: true });

  async function wykonaj(wyrazenie) {
    const { result, exceptionDetails } = await wyslij("Runtime.evaluate", {
      expression: wyrazenie,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      const opis = exceptionDetails.exception?.description ?? exceptionDetails.text;
      throw new Error(`Błąd na stronie w „${wyrazenie}”: ${opis}`);
    }
    return result.value;
  }

  async function poWczytaniu(metoda, params) {
    const wczytana = polaczenie.zdarzenie("Page.loadEventFired");
    const [, odpowiedz] = await Promise.all([wczytana, wyslij(metoda, params)]);
    if (odpowiedz.errorText) throw new Error(`Strona się nie otworzyła: ${odpowiedz.errorText}`);
  }

  return {
    wykonaj,
    otworz: (url) => poWczytaniu("Page.navigate", { url }),
    przeladuj: () => poWczytaniu("Page.reload"),
    async czekajNa(warunek, naCo) {
      const koniec = Date.now() + LIMIT_MS;
      while (!(await wykonaj(`Boolean(${warunek})`))) {
        if (Date.now() > koniec) {
          throw new Error(`Minęło ${LIMIT_MS / 1000} s czekania na: ${naCo} (${warunek}).`);
        }
        await czekaj(100);
      }
    },
    async zrzut() {
      const { data } = await wyslij("Page.captureScreenshot", { format: "webp", quality: 85 });
      return Buffer.from(data, "base64");
    },
  };
}

// Obrazy poniżej ekranu wczytują się dopiero po przewinięciu, więc liczą się tylko widoczne.
const OBRAZY_GOTOWE = `[...document.images]
  .filter((obraz) => {
    const { top, bottom } = obraz.getBoundingClientRect();
    return obraz.getClientRects().length && bottom >= 0 && top < innerHeight;
  })
  .every((obraz) => obraz.complete && obraz.naturalWidth > 0)`;

async function zrobZrzut(karta) {
  await karta.wykonaj("document.fonts.ready.then(() => true)");
  await karta.wykonaj('window.scrollTo({ top: 0, behavior: "instant" })');
  await karta.czekajNa(OBRAZY_GOTOWE, "widoczne obrazy");
  await czekaj(PAUZA_NA_ANIMACJE_MS);
  // Dymek „Ekran nie zgaśnie…” pojawia się z opóźnieniem i sam znika.
  await karta.czekajNa('!document.querySelector(".dymek")', "zniknięcie dymka");
  return karta.zrzut();
}

async function zrzutyMotywu(karta, strona, motyw) {
  await karta.otworz(strona);
  await karta.wykonaj(
    `localStorage.clear(); localStorage.setItem("przepisy:motyw", ${JSON.stringify(motyw)})`,
  );
  await karta.przeladuj();
  await karta.czekajNa(
    `document.documentElement.dataset.motyw === ${JSON.stringify(motyw)}`,
    `motyw ${motyw}`,
  );
  await karta.czekajNa('document.querySelector(".ekran-startowy .karta")', "ekran startowy");
  const start = await zrobZrzut(karta);

  await karta.wykonaj(`location.hash = ${JSON.stringify(PRZEPIS)}`);
  await karta.czekajNa('document.querySelector(".przepis .gotuj")', "ekran przepisu");
  const przepis = await zrobZrzut(karta);

  await karta.wykonaj('document.querySelector(".przepis .gotuj").click()');
  const krok = `.gotowanie__odcinek[aria-label^="Krok ${KROK}:"]`;
  await karta.czekajNa(`document.querySelector('${krok}')`, "ekran gotowania");
  await karta.wykonaj(`document.querySelector('${krok}').click()`);
  await karta.czekajNa(
    `document.querySelector('${krok}[aria-current="step"]') && document.querySelector(".gotowanie__zdania")`,
    `krok ${KROK} gotowania`,
  );
  const gotowanie = await zrobZrzut(karta);

  return Object.entries({ start, przepis, gotowanie }).map(([ekran, obraz]) => ({
    plik: `${ZRZUTY}/${ekran}-${motyw}.webp`,
    obraz,
  }));
}

async function zamknijPrzegladarke(przegladarka) {
  const dziala = () => przegladarka.exitCode === null && przegladarka.signalCode === null;
  if (!przegladarka.pid || !dziala()) return;
  const koniec = once(przegladarka, "exit");
  przegladarka.kill();
  await Promise.race([koniec, czekaj(5000, null, { ref: false })]);
  if (!dziala()) return;
  przegladarka.kill("SIGKILL");
  await koniec;
}

async function zrobWszystkie() {
  let serwer, profil, przegladarka;
  try {
    serwer = await uruchomSerwer();
    profil = await mkdtemp(join(tmpdir(), "zrzuty-readme-"));
    przegladarka = uruchomPrzegladarke(profil);
    const karta = await otworzKarte(await polacz(await adresDevTools(przegladarka)));
    const strona = `http://127.0.0.1:${serwer.address().port}/`;
    const zrzuty = [];
    for (const motyw of MOTYWY) zrzuty.push(...(await zrzutyMotywu(karta, strona, motyw)));
    return zrzuty;
  } finally {
    if (przegladarka) await zamknijPrzegladarke(przegladarka);
    serwer?.close();
    serwer?.closeAllConnections();
    // Procesy pomocnicze przeglądarki mogą jeszcze chwilę pisać do profilu.
    if (profil) await rm(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

// Ctrl+C dociera też do przeglądarki: jej zamknięcie przerywa pracę przez zwykłą ścieżkę błędu,
// więc sprzątanie się wykona.
process.on("SIGINT", () => {});

try {
  // Zapis dopiero po wszystkich zrzutach, żeby błąd nie zostawił mieszanki starych i nowych.
  const zrzuty = await zrobWszystkie();
  await mkdir(join(PROJEKT, ZRZUTY), { recursive: true });
  for (const { plik, obraz } of zrzuty) {
    await writeFile(join(PROJEKT, plik), obraz);
    console.log(`${plik} (${Math.round(obraz.length / 1024)} KB)`);
  }
  console.log(`Gotowe: ${zrzuty.length} zrzutów w ${ZRZUTY}/`);
  process.exitCode = 0;
} catch (blad) {
  console.error(`Nie udało się zrobić zrzutów. ${blad.message}`);
  process.exitCode = 1;
}
// Otwarte gniazdo do przeglądarki nie może trzymać zakończonego skryptu.
process.exit();
