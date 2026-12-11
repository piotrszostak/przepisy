import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("kopia marked na stronie jest taka jak zainstalowana wersja", () => {
  const kopia = readFileSync("strona/lib/marked.esm.js", "utf8");
  const zainstalowana = readFileSync("node_modules/marked/lib/marked.esm.js", "utf8");
  assert.equal(
    kopia,
    zainstalowana,
    "Skopiuj node_modules/marked/lib/marked.esm.js do strona/lib/",
  );
});
