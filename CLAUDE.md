# Przepisy

Kolekcja przepisów w Markdown; szablon w `SZABLON.md`, spis w `README.md`.

- Ocena, porównanie i dopracowanie przepisu albo pomysłu: skill `/przepis`.
- Decyzje o kolekcji: `docs/decyzje.md`.

## Pułapki

- Podgląd przepisu: panel nie otwiera plików spoza projektu. Renderuj Pythonem (`markdown`, rozszerzenie `tables`; pandoc brak) do `_prototyp/` (w `.gitignore`) i potem usuń. Panel pokazuje taki plik jako statyczną kopię, więc zdjęcia ze ścieżki względnej się nie wczytają – wstaw je do HTML jako base64.
