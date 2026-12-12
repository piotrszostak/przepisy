import { marked } from "./lib/marked.esm.js";
import { wczytajOdhaczone, zapiszOdhaczone, wyczyscOdhaczone } from "./odhaczenia.js";

function element(nazwa, klasa, tekst) {
  const wezel = document.createElement(nazwa);
  if (klasa) wezel.className = klasa;
  if (tekst !== undefined) wezel.textContent = tekst;
  return wezel;
}

function zMarkdownu(nazwa, klasa, md, wLinii = false) {
  const wezel = element(nazwa, klasa);
  wezel.innerHTML = wLinii ? marked.parseInline(md) : marked.parse(md);
  return wezel;
}

function maWidocznaTresc(md) {
  return md.replace(/<!--[\s\S]*?-->/g, "").trim() !== "";
}

function zbudujObraz(przepis) {
  if (!przepis.obraz) return null;
  const figura = element("figure", "przepis__obraz");
  const obraz = element("img");
  obraz.src = przepis.obraz;
  obraz.alt = przepis.obrazAlt || "";
  figura.append(obraz);
  if (przepis.podpisMd) {
    const podpis = przepis.podpisMd.replace(/^\*(.*)\*$/, "$1");
    figura.append(zMarkdownu("figcaption", "przepis__podpis", podpis, true));
  }
  return figura;
}

function zbudujSkladniki(przepis, plik) {
  const sekcja = element("section", "skladniki");
  const naglowek = element("div", "skladniki__naglowek");
  const tytul = element("h2", "", "Składniki");
  const wyczysc = element("button", "skladniki__wyczysc", "Wyczyść");
  wyczysc.type = "button";
  naglowek.append(tytul, wyczysc);

  let odhaczone = wczytajOdhaczone(localStorage, plik, Date.now());
  const pola = [];

  function odswiezPrzycisk() {
    wyczysc.disabled = odhaczone.size === 0;
  }

  const lista = element("ul", "skladniki__lista");
  let ostatniaGrupa = null;
  for (const skladnik of przepis.skladniki) {
    if (skladnik.grupa && skladnik.grupa !== ostatniaGrupa) {
      lista.append(element("li", "skladniki__grupa", skladnik.grupa));
      ostatniaGrupa = skladnik.grupa;
    }
    const pozycja = element("li", "skladnik");
    const etykieta = element("label", "skladnik__etykieta");
    const tekst = zMarkdownu("span", "skladnik__tekst", skladnik.tekst, true);
    const pole = element("input", "skladnik__pole");
    pole.type = "checkbox";
    pole.checked = odhaczone.has(skladnik.tekst);
    pole.addEventListener("change", () => {
      odhaczone = new Set(odhaczone);
      if (pole.checked) odhaczone.add(skladnik.tekst);
      else odhaczone.delete(skladnik.tekst);
      zapiszOdhaczone(localStorage, plik, odhaczone, Date.now());
      odswiezPrzycisk();
    });
    pola.push(pole);
    etykieta.append(tekst, pole);
    pozycja.append(etykieta);
    lista.append(pozycja);
  }

  wyczysc.addEventListener("click", () => {
    odhaczone = new Set();
    wyczyscOdhaczone(localStorage, plik);
    for (const pole of pola) pole.checked = false;
    odswiezPrzycisk();
  });
  odswiezPrzycisk();

  sekcja.append(naglowek, lista);
  return sekcja;
}

function zbudujSekcje({ tytul, md }) {
  const sekcja = element("section", tytul === "Źródło" ? "przepis__zrodlo" : "przepis__sekcja");
  if (tytul !== "Źródło") sekcja.append(element("h2", "", tytul));
  sekcja.append(zMarkdownu("div", "przepis__tresc", md));
  return sekcja;
}

function zbudujWersje(wersje) {
  const nawigacja = element("nav", "wersje");
  nawigacja.setAttribute("aria-label", "Wersja przepisu");
  for (const wersja of wersje) {
    const link = element("a", "wersje__pastylka", wersja.etykieta);
    link.href = wersja.adres;
    if (wersja.wybrana) link.setAttribute("aria-current", "page");
    link.addEventListener("click", (zdarzenie) => {
      zdarzenie.preventDefault();
      if (!wersja.wybrana) location.replace(wersja.adres);
    });
    nawigacja.append(link);
  }
  return nawigacja;
}

export function pokazPrzepis(kontener, przepis, ekran) {
  const naglowek = element("header", "naglowek-przepisu");
  const powrot = element("a", "link-powrotu", "← Przepisy");
  powrot.href = "#/";
  naglowek.append(powrot);

  const artykul = element("article", "przepis");
  const obraz = zbudujObraz(przepis);
  if (obraz) artykul.append(obraz);
  artykul.append(element("h1", "przepis__tytul", przepis.tytul || ekran.tytul));
  if (przepis.metryczka) artykul.append(element("p", "przepis__metryczka", przepis.metryczka));
  if (ekran.wersje.length) artykul.append(zbudujWersje(ekran.wersje));
  if (przepis.opisMd) artykul.append(zMarkdownu("div", "przepis__opis", przepis.opisMd));

  for (const sekcja of przepis.sekcje) {
    if (sekcja.tytul === "Składniki") {
      artykul.append(zbudujSkladniki(przepis, ekran.plik));
    } else if (maWidocznaTresc(sekcja.md)) {
      artykul.append(zbudujSekcje(sekcja));
    }
  }

  kontener.replaceChildren(naglowek, artykul);
}
