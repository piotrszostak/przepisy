// „Nie wygaszaj” (ikonka ☕ na każdym ekranie): ekran nie gaśnie podczas gotowania i w sklepie.
// Wybór trzyma się przy przechodzeniu między ekranami, aż do ponownego przełączenia.
// Przeglądarka sama puszcza blokadę, gdy przejdziesz do innej aplikacji, więc po powrocie
// prosimy o nią znowu, jeśli przełącznik był włączony.

import { pokazDymek } from "./pasek.js";

export function utworzBlokadeEkranu(wakeLock) {
  let aktywna = null;
  let chce = false;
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

  return {
    dostepna: Boolean(wakeLock),
    get wlaczona() {
      return chce;
    },
    async wlacz() {
      chce = await popros();
      return chce;
    },
    async wylacz() {
      chce = false;
      proba++;
      const doZwolnienia = aktywna;
      aktywna = null;
      await doZwolnienia?.release();
    },
    async poPowrocie() {
      if (!chce || (aktywna && !aktywna.released)) return;
      chce = await popros();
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
  przycisk.className = "przycisk-ikony";
  przycisk.textContent = "☕";
  przycisk.title = "Nie wygaszaj ekranu";
  przycisk.setAttribute("aria-label", "Nie wygaszaj ekranu");
  const odswiez = () => odswiezPrzyciskBlokady(przycisk, blokada);
  przycisk.addEventListener("click", async () => {
    const wlaczac = !blokada.wlaczona;
    await (wlaczac ? blokada.wlacz() : blokada.wylacz());
    odswiez();
    if (!wlaczac) pokazDymek("Ekran może gasnąć");
    else
      pokazDymek(
        blokada.wlaczona ? "Ekran nie zgaśnie" : "Telefon nie pozwolił – ekran może gasnąć",
      );
  });
  odswiez();
  return przycisk;
}
