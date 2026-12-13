import { readFileSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { czytajSpis } from "../strona/przepisy.js";

// Foldery kategorii bierzemy ze spisu w README, żeby nowa kategoria nie wypadła po cichu z testów.
const folderyKategorii = [
  ...new Set(czytajSpis(readFileSync("README.md", "utf8")).map((pozycja) => dirname(pozycja.plik))),
];

export const plikiPrzepisow = folderyKategorii.flatMap((folder) =>
  readdirSync(folder)
    .filter((nazwa) => nazwa.endsWith(".md"))
    .map((nazwa) => `${folder}/${nazwa}`),
);
