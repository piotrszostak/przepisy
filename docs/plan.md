# Plan

Kierunek projektu. Decyzje: `docs/decyzje.md`, bieżący stan: `HANDOVER.md`.

## Etapy

- **Zrobione** – kolekcja przepisów w Markdown (szablon, spis, słownik składników, reguła zapisu ilości).
- **Zrobione** – strona na GitHub Pages: start z szukaniem, przepis z porcjami i wersją zdrowszą, lista zakupów z wariantami, minutniki z alarmem, motyw, „Nie wygaszaj”.
- **Teraz** – strona sprawdzona na telefonie (Android, Brave) i lżejszy minutnik.
- **Później** – kolejne przepisy przez `/przepis` (źródła proponuje użytkownik); gotowanie i sprawdzanie w kuchni to stały etap, bez przypominania.

## Teraz: telefon i wydajność

1. Przegląd na telefonie przez adb – **zrobiony 2026-12-20** (wynik w `docs/decyzje.md`). Zostało: kolor nazwy minutnika po ✓ (poprawka 0dc76b3) obejrzeć na telefonie, gdy Brave pobierze nowy styl (patrz pułapka o pamięci podręcznej Brave w `CLAUDE.md`).
2. Pomiar wydajności minutnika – **zrobiony 2026-12-21** przy włączonym ekranie (okno zamknięte ok. 28% rdzenia, otwarte ok. 100%); wynik w `docs/decyzje.md`. Pomiar baterii przy zgaszonym ekranie z odłączonym USB został jako opcjonalny.
3. Wniosek: koszt robi otwarte okno (kółko w każdej klatce). Poprawka **zrobiona** (łuk tylko przy widocznym ruchu, commit 7afc7a4). Zostaje **sprawdzić na telefonie**, że okno kosztuje mniej: po wyczyszczeniu pamięci Brave, ten sam pomiar `top` co 2026-12-21.
