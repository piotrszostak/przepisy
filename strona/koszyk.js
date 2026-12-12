// Ikona 🛒 w nagłówku z liczbą przepisów na liście zakupów.

export const ADRES_ZAKUPOW = "#/zakupy";

export function odswiezKoszyk(link, liczba) {
  link.dataset.liczba = String(liczba);
  link.setAttribute("aria-label", `Lista zakupów, przepisów: ${liczba}`);
}

export function zbudujKoszyk(liczba) {
  const link = document.createElement("a");
  link.className = "koszyk";
  link.href = ADRES_ZAKUPOW;
  link.textContent = "🛒";
  odswiezKoszyk(link, liczba);
  return link;
}
