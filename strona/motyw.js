// Jasny albo ciemny motyw. Bez wyboru strona idzie za ustawieniem telefonu (CSS: color-scheme),
// wybór z przełącznika na dole ekranu głównego zostaje w przeglądarce i wygrywa z telefonem.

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

export function odswiezPrzelacznikMotywu(przelacznik) {
  przelacznik.setAttribute("aria-checked", String(motywStrony() === "ciemny"));
}

function zbudujIkone(emoji) {
  const ikona = document.createElement("span");
  ikona.className = "motyw__ikona";
  ikona.setAttribute("aria-hidden", "true");
  ikona.textContent = emoji;
  return ikona;
}

export function zbudujPrzelacznikMotywu() {
  const przelacznik = document.createElement("button");
  przelacznik.type = "button";
  przelacznik.className = "motyw";
  przelacznik.setAttribute("role", "switch");
  przelacznik.setAttribute("aria-label", "Ciemny motyw");
  przelacznik.append(zbudujIkone("☀️"), zbudujIkone("🌙"));
  przelacznik.addEventListener("click", () => {
    document.documentElement.dataset.motyw = przelaczMotyw(localStorage, motywStrony());
    ustawKolorPaska();
    odswiezPrzelacznikMotywu(przelacznik);
  });
  odswiezPrzelacznikMotywu(przelacznik);
  return przelacznik;
}

export function ustawMotywNaStart() {
  const zapisany = wczytajMotyw(localStorage);
  if (zapisany) document.documentElement.dataset.motyw = zapisany;
  ustawKolorPaska();
}
