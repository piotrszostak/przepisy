import { marked } from "./lib/marked.esm.js";
import { element } from "./element.js";

export function zMarkdownu(nazwa, klasa, md, wLinii = false) {
  const wezel = element(nazwa, klasa);
  wezel.innerHTML = wLinii ? marked.parseInline(md) : marked.parse(md);
  return wezel;
}
