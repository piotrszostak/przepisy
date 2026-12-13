// „Nie wygaszaj” (ikonka ☕ w przepisie): ekran nie gaśnie podczas gotowania.
// Przeglądarka sama puszcza blokadę, gdy przejdziesz do innej aplikacji, więc po powrocie
// prosimy o nią znowu, jeśli przełącznik był włączony.

export function utworzBlokadeEkranu(wakeLock) {
  let aktywna = null;
  let chce = false;

  async function popros() {
    try {
      aktywna = await wakeLock.request("screen");
      return true;
    } catch {
      aktywna = null;
      return false;
    }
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

export function zbudujPrzyciskBlokady(blokada) {
  if (!blokada.dostepna) return null;
  const przycisk = document.createElement("button");
  przycisk.type = "button";
  przycisk.className = "przycisk-ikony";
  przycisk.textContent = "☕";
  przycisk.title = "Nie wygaszaj ekranu";
  przycisk.setAttribute("aria-label", "Nie wygaszaj ekranu");
  const odswiez = () => przycisk.setAttribute("aria-pressed", String(blokada.wlaczona));
  przycisk.addEventListener("click", async () => {
    await (blokada.wlaczona ? blokada.wylacz() : blokada.wlacz());
    odswiez();
  });
  odswiez();
  return przycisk;
}
