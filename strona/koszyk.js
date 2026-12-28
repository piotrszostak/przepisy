// Ikona 🛒 w nagłówku z liczbą przepisów na liście zakupów.

export const ADRES_ZAKUPOW = "#/zakupy";

export function odswiezKoszyk(link, liczba) {
  link.dataset.liczba = String(liczba);
  link.setAttribute("aria-label", `Lista zakupów, przepisów: ${liczba}`);
}

// ✕ na liście zakupów wraca do przepisu albo gotowania, z którego przyszedłeś; inaczej na ekran główny.
export function adresPowrotuZListy(poprzedni) {
  return /^#\/(przepis|gotuj)\//.test(poprzedni ?? "") ? poprzedni : "#/";
}

export function zbudujZamkniecieListy(adres) {
  const link = document.createElement("a");
  link.className = "koszyk koszyk--zamknij";
  link.href = adres;
  link.textContent = "✕";
  link.setAttribute(
    "aria-label",
    adres === "#/" ? "Zamknij listę zakupów" : "Zamknij listę zakupów i wróć do przepisu",
  );
  return link;
}

export function zbudujKoszyk(liczba) {
  const link = document.createElement("a");
  link.className = "koszyk";
  link.href = ADRES_ZAKUPOW;
  link.textContent = "🛒";
  odswiezKoszyk(link, liczba);
  return link;
}
