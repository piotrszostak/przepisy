import { test } from "node:test";
import assert from "node:assert/strict";
import { otworzStrone } from "./strona-w-tescie.js";

// Kółko w otwartym oknie przesuwa się w każdej klatce, ale łuk jest przerysowywany tylko wtedy, gdy
// ruch jest widoczny: na telefonie ciągłe przerysowania zjadały cały rdzeń procesora (pomiar 2026-12-21).

// Ile razy w ciągu `ms` zmienił się łuk kółka w oknie minutnika, który kończy się za `trwa` ms.
async function zapisyLuku(trwa, ms) {
  const strona = await otworzStrone();
  try {
    const teraz = Date.now();
    const minutnik = { id: 1, nazwa: "ciasto", koniec: teraz + trwa, calosc: trwa };
    strona.okno.localStorage.setItem("przepisy:minutniki", JSON.stringify([minutnik]));
    await strona.przejdz("#/");
    await strona.czekajNa(() => strona.przycisk("Minutniki"), "przycisk minutników");
    strona.przycisk("Minutniki").click();
    const luk = strona.element("dialog.okno-minutnika[open] .kolo-minutnika__postep");
    let zapisy = 0;
    const ustaw = luk.setAttribute.bind(luk);
    luk.setAttribute = (nazwa, wartosc) => {
      if (nazwa === "stroke-dasharray") zapisy += 1;
      ustaw(nazwa, wartosc);
    };
    await new Promise((gotowe) => setTimeout(gotowe, ms));
    return zapisy;
  } finally {
    await strona.zamknij();
  }
}

test("kółko: minutnik na 10 minut przesuwa się o piksel rzadko, nie w każdej klatce", async () => {
  const zapisy = await zapisyLuku(10 * 60 * 1000, 700);
  assert.ok(zapisy <= 4, `za dużo przerysowań łuku: ${zapisy}`);
});

test("kółko: krótki minutnik (10 s) nadal przesuwa się płynnie", async () => {
  const zapisy = await zapisyLuku(10 * 1000, 700);
  assert.ok(zapisy >= 10, `za mało przerysowań łuku: ${zapisy}`);
});
