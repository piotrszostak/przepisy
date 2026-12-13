import { test } from "node:test";
import assert from "node:assert/strict";
import { adresPowrotuZListy } from "../strona/koszyk.js";

test("powrót z listy zakupów: do przepisu, z którego przyszedłeś", () => {
  assert.equal(
    adresPowrotuZListy("#/przepis/wypieki/chleb-ziolowy"),
    "#/przepis/wypieki/chleb-ziolowy",
  );
  assert.equal(
    adresPowrotuZListy("#/przepis/wypieki/chleb-ziolowy-zdrowsze"),
    "#/przepis/wypieki/chleb-ziolowy-zdrowsze",
  );
});

test("powrót z listy zakupów: z ekranu głównego albo od razu z adresu – na ekran główny", () => {
  assert.equal(adresPowrotuZListy("#/"), "#/");
  assert.equal(adresPowrotuZListy(""), "#/");
  assert.equal(adresPowrotuZListy(null), "#/");
  assert.equal(adresPowrotuZListy("#/zakupy"), "#/");
});
