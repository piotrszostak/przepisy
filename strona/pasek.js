// Wspólne elementy górnego paska ekranów.

export function zbudujPowrot() {
  const link = document.createElement("a");
  link.className = "link-powrotu";
  link.href = "#/";
  link.setAttribute("aria-label", "przepisy");
  const slowo = document.createElement("span");
  slowo.className = "link-powrotu__slowo";
  slowo.textContent = "przepisy";
  link.append("←", slowo);
  return link;
}

const CZAS_COFNIECIA_MS = 6000;
let pasekCofania = null;

export function schowajCofnij() {
  pasekCofania?.remove();
  pasekCofania = null;
}

// Napis na dole z „Cofnij”; zostaje przy zmianie ekranu i znika sam po kilku sekundach.
export function pokazCofnij(tresc, cofnij) {
  schowajCofnij();
  const pasek = document.createElement("div");
  pasek.className = "cofnij";
  pasek.setAttribute("role", "status");
  const napis = document.createElement("span");
  napis.textContent = tresc;
  const przycisk = document.createElement("button");
  przycisk.type = "button";
  przycisk.className = "cofnij__przycisk";
  przycisk.textContent = "Cofnij";
  przycisk.addEventListener("click", () => {
    schowajCofnij();
    cofnij();
  });
  pasek.append(napis, przycisk);
  document.body.append(pasek);
  pasekCofania = pasek;
  setTimeout(() => pasek.remove(), CZAS_COFNIECIA_MS);
}

// Krótki napis na dole ekranu, np. po kliknięciu ☕. Nowy zastępuje poprzedni.
export function pokazDymek(tresc, czas = 2000) {
  document.querySelector(".dymek")?.remove();
  const dymek = document.createElement("div");
  dymek.className = "dymek";
  dymek.setAttribute("role", "status");
  dymek.textContent = tresc;
  // Najwyższa warstwa przeglądarki, bo inaczej otwarte okno minutnika zasłania napis.
  dymek.setAttribute("popover", "manual");
  document.body.append(dymek);
  dymek.showPopover?.();
  setTimeout(() => dymek.remove(), czas);
}
