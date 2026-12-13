// Szukanie na ekranie startowym: w nazwie przepisu i w składnikach (wersji podstawowej).
// Bez znaczenia wielkość liter i polskie znaki; dłuższe słowo pasuje też bez końcówki
// („bataty” znajdzie „batatów”).

function normalizuj(tekst) {
  return tekst
    .toLowerCase()
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function tekstDoSzukania(tytul, przepis) {
  const skladniki = przepis?.skladniki.map((skladnik) => skladnik.tekst) ?? [];
  return normalizuj([tytul, ...skladniki].join("\n"));
}

// Rdzeń słowa: bez dwóch ostatnich liter („bataty” → „bata”), krótkie bez jednej („maka” → „mak”).
function rdzen(slowo) {
  if (slowo.length >= 5) return slowo.slice(0, Math.max(4, slowo.length - 2));
  if (slowo.length === 4) return slowo.slice(0, 3);
  return slowo;
}

function pasujeSlowo(tekst, slowo) {
  return tekst.includes(slowo) || tekst.includes(rdzen(slowo));
}

export function pasuje(tekst, zapytanie) {
  const slowa = normalizuj(zapytanie).split(/\s+/).filter(Boolean);
  return slowa.every((slowo) => pasujeSlowo(tekst, slowo));
}
