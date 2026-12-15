export function element(nazwa, klasa, tekst) {
  const wezel = document.createElement(nazwa);
  if (klasa) wezel.className = klasa;
  if (tekst !== undefined && tekst !== null) wezel.textContent = tekst;
  return wezel;
}
