---
rodzaj: ustawienie
cel: wzór
dlaczego: narzedzia/style-zmienne.js używa require, więc w projekcie z "type": "module" w package.json pada („require is not defined in ES module scope”) i bramka blokuje każdy commit ze stylami.
---

Dodać do wzoru plik `narzedzia/package.json`, który zostawia narzędzia w CommonJS niezależnie od `package.json` projektu:

```json
{
  "type": "commonjs"
}
```

Alternatywa: zmienić nazwę na `narzedzia/style-zmienne.cjs` (wtedy też odwołania w `.githooks/pre-commit` i `narzedzia/README.md`). W projekcie przepisy działa wariant z `narzedzia/package.json` (2026-12-13).
