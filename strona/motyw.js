// Jasny albo ciemny motyw. Bez wyboru strona idzie za ustawieniem telefonu (CSS: color-scheme),
// wybór z przycisku na dole ekranu głównego zostaje w przeglądarce i wygrywa z telefonem.

const KLUCZ = "przepisy:motyw";
const MOTYWY = ["jasny", "ciemny"];

export function wczytajMotyw(magazyn) {
  try {
    const zapis = magazyn.getItem(KLUCZ);
    return MOTYWY.includes(zapis) ? zapis : null;
  } catch {
    return null;
  }
}

export function obecnyMotyw(zapisany, ciemnyWSystemie) {
  return zapisany ?? (ciemnyWSystemie ? "ciemny" : "jasny");
}

export function przelaczMotyw(magazyn, obecny) {
  const nastepny = obecny === "ciemny" ? "jasny" : "ciemny";
  try {
    magazyn.setItem(KLUCZ, nastepny);
  } catch {
    // Bez pamięci przeglądarki wybór działa do odświeżenia strony.
  }
  return nastepny;
}

const ciemnyWSystemie = () => matchMedia("(prefers-color-scheme: dark)").matches;

function motywStrony() {
  return obecnyMotyw(document.documentElement.dataset.motyw ?? null, ciemnyWSystemie());
}

function ustawKolorPaska() {
  const tlo = getComputedStyle(document.body).backgroundColor;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tlo);
}

export function odswiezPrzyciskMotywu(przycisk) {
  const ciemny = motywStrony() === "ciemny";
  przycisk.textContent = ciemny ? "☀️ jasny motyw" : "🌙 ciemny motyw";
  przycisk.setAttribute("aria-label", ciemny ? "Włącz jasny motyw" : "Włącz ciemny motyw");
}

export function zbudujPrzyciskMotywu() {
  const przycisk = document.createElement("button");
  przycisk.type = "button";
  przycisk.className = "motyw";
  przycisk.addEventListener("click", () => {
    document.documentElement.dataset.motyw = przelaczMotyw(localStorage, motywStrony());
    ustawKolorPaska();
    odswiezPrzyciskMotywu(przycisk);
  });
  odswiezPrzyciskMotywu(przycisk);
  return przycisk;
}

export function ustawMotywNaStart() {
  const zapisany = wczytajMotyw(localStorage);
  if (zapisany) document.documentElement.dataset.motyw = zapisany;
  ustawKolorPaska();
}
