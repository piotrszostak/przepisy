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
