import { test } from "node:test";
import assert from "node:assert/strict";
import { otworzStrone, zaczekajNaZdrowsze } from "./strona-w-tescie.js";

// ✕ w polach tekstowych: widać go tylko przy wpisanym tekście, czyści pole i zostawia w nim kursor.
function wpisz(strona, pole, tekst) {
  pole.value = tekst;
  pole.dispatchEvent(new strona.okno.Event("input", { bubbles: true }));
}

test("szukanie: ✕ czyści pole i wracają wszystkie przepisy", async () => {
  const strona = await otworzStrone();
  try {
    const widoczne = () => strona.dokument.querySelectorAll(".pozycja:not([hidden])").length;
    const wszystkie = widoczne();
    const pole = strona.element('input[type="search"]');
    const wyczysc = strona.przycisk("Wyczyść szukanie");
    assert.equal(wyczysc.hidden, true, "puste pole bez ✕");
    await zaczekajNaZdrowsze(strona);

    wpisz(strona, pole, "twaróg");
    assert.equal(widoczne(), 1);
    assert.equal(wyczysc.hidden, false);

    wyczysc.click();
    assert.equal(pole.value, "");
    assert.equal(widoczne(), wszystkie);
    assert.equal(wyczysc.hidden, true);
    assert.equal(strona.dokument.activeElement, pole);
  } finally {
    await strona.zamknij();
  }
});

test("lista zakupów: ✕ czyści „Dopisz” i nic nie dodaje do listy", async () => {
  const strona = await otworzStrone({ adres: "#/przepis/sniadania-i-desery/placki-owsiane" });
  try {
    await strona.czekajNa(() => strona.przycisk("+ Do zakupów"), "przycisk do zakupów");
    strona.przycisk("+ Do zakupów").click();
    await strona.przejdz("#/zakupy");
    const pole = await strona.czekajNa(() => strona.element(".dopisz__pole"), "pole „Dopisz”");
    const wyczysc = strona.przycisk("Wyczyść pole");
    assert.equal(wyczysc.hidden, true, "puste pole bez ✕");

    wpisz(strona, pole, "papier");
    assert.equal(wyczysc.hidden, false);
    wyczysc.click();
    assert.equal(pole.value, "");
    assert.equal(wyczysc.hidden, true);
    assert.equal(strona.dokument.activeElement, pole);
    assert.doesNotMatch(strona.tekst(), /papier/);
  } finally {
    await strona.zamknij();
  }
});
