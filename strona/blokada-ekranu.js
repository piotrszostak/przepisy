// „Nie wygaszaj” (ikonka ☕ na każdym ekranie): ekran nie gaśnie podczas gotowania i w sklepie.
// Wybór trzyma się przy przechodzeniu między ekranami, aż do ponownego przełączenia.
// Przeglądarka sama puszcza blokadę, gdy przejdziesz do innej aplikacji, więc po powrocie
// prosimy o nią znowu, jeśli przełącznik był włączony.

import { pokazDymek } from "./pasek.js";

export function utworzBlokadeEkranu(wakeLock) {
  let aktywna = null;
  let chce = false;
  let wymuszona = false;
  // Rośnie przy każdej prośbie i wyłączeniu: zgoda, która przyjdzie po wyłączeniu, jest od razu oddawana.
  let proba = 0;

  async function popros() {
    const moja = ++proba;
    let nowa;
    try {
      nowa = await wakeLock.request("screen");
    } catch {
      if (moja === proba) aktywna = null;
      return false;
    }
    if (moja !== proba) {
      await nowa.release();
      return false;
    }
    aktywna = nowa;
    return true;
  }

  async function trzymaj() {
    if (aktywna && !aktywna.released) return true;
    return popros();
  }

  async function pusc() {
    proba++;
    const doZwolnienia = aktywna;
    aktywna = null;
    await doZwolnienia?.release();
  }

  return {
    dostepna: Boolean(wakeLock),
    // Włączona ręcznie albo przez liczący minutnik.
    get wlaczona() {
      return chce || wymuszona;
    },
    get wymuszona() {
      return wymuszona;
    },
    async wlacz() {
      chce = await trzymaj();
      return chce;
    },
    async wylacz() {
      chce = false;
      if (!wymuszona) await pusc();
    },
    // Minutnik liczy: ekran trzymany bez względu na przełącznik; po końcu wraca do wyboru użytkownika.
    async ustawWymuszenie(tak) {
      wymuszona = tak;
      if (tak) await trzymaj();
      else if (!chce) await pusc();
    },
    async poPowrocie() {
      if (!(chce || wymuszona) || (aktywna && !aktywna.released)) return;
      const udalo = await popros();
      if (chce) chce = udalo;
    },
  };
}

export function odswiezPrzyciskBlokady(przycisk, blokada) {
  przycisk.setAttribute("aria-pressed", String(blokada.wlaczona));
}

export function zbudujPrzyciskBlokady(blokada) {
  if (!blokada.dostepna) return null;
  const przycisk = document.createElement("button");
  przycisk.type = "button";
  przycisk.className = "przycisk-ikony przycisk-blokady";
  przycisk.textContent = "☕";
  przycisk.title = "Nie wygaszaj ekranu";
  przycisk.setAttribute("aria-label", "Nie wygaszaj ekranu");
  const odswiez = () => odswiezPrzyciskBlokady(przycisk, blokada);
  przycisk.addEventListener("click", async () => {
    if (blokada.wymuszona) {
      pokazDymek("Ekran nie zgaśnie, dopóki minutnik odlicza");
      return;
    }
    const wlaczac = !blokada.wlaczona;
    await (wlaczac ? blokada.wlacz() : blokada.wylacz());
    // Na ekranie przepisu są dwa ☕ (nagłówek i przyklejony pasek) – oba w tym samym stanie.
    for (const kawa of document.querySelectorAll(".przycisk-blokady")) {
      odswiezPrzyciskBlokady(kawa, blokada);
    }
    if (!wlaczac) pokazDymek("Ekran może gasnąć");
    else
      pokazDymek(
        blokada.wlaczona ? "Ekran nie zgaśnie" : "Telefon nie pozwolił – ekran może gasnąć",
      );
  });
  odswiez();
  return przycisk;
}
