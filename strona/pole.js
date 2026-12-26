import { element } from "./element.js";

// Pole tekstowe z ✕ po prawej, widocznym tylko przy wpisanym tekście. Czyszczenie wysyła
// zdarzenie „input”, więc nasłuchujące pole (np. szukanie) odświeża się jak przy pisaniu.
export function zCzyszczeniem(pole, etykieta) {
  const oprawa = element("div", "pole");
  const wyczysc = element("button", "pole__wyczysc", "✕");
  wyczysc.type = "button";
  wyczysc.setAttribute("aria-label", etykieta);
  const odswiez = () => {
    wyczysc.hidden = !pole.value;
  };
  pole.addEventListener("input", odswiez);
  // Bez tego dotknięcie ✕ zabiera polu fokus i klawiatura telefonu chowa się na chwilę.
  wyczysc.addEventListener("mousedown", (zdarzenie) => zdarzenie.preventDefault());
  wyczysc.addEventListener("click", () => {
    pole.value = "";
    pole.dispatchEvent(new Event("input", { bubbles: true }));
    pole.focus();
  });
  odswiez();
  oprawa.append(pole, wyczysc);
  return oprawa;
}
