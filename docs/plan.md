# Plan

Kierunek projektu. Decyzje: `docs/decyzje.md`, bieżący stan: `HANDOVER.md`.

## Etapy

- **Zrobione** – kolekcja przepisów w Markdown (szablon, spis, słownik składników, reguła zapisu ilości).
- **Zrobione** – strona na GitHub Pages: start z szukaniem, przepis z porcjami i wersją zdrowszą, lista zakupów z wariantami, minutniki z alarmem, motyw, „Nie wygaszaj”.
- **Zrobione** – strona sprawdzona na telefonie (Android, Brave) i lżejszy minutnik.
- **Teraz** – składniki bez cichych pomyłek i lista zakupów, potem „czym różni się zdrowsza wersja”.
- **Później** – kolejne przepisy przez `/przepis` (źródła proponuje użytkownik); gotowanie i sprawdzanie w kuchni to stały etap, bez przypominania. Kalorie sprawdzane sumą składników – osobne zadanie. „Co ugotuję z tego, co mam” – wrócić przy ok. 25–30 przepisach. „Ugotowałem” (historia gotowania) – czeka.

## Teraz: składniki, lista zakupów i zdrowsza wersja

1. Słownik ostrzega zamiast zgadywać: kakao we właściwym wpisie, słowo po „bez” nie decyduje o składniku, nieznane słowo przy znanym składniku („mleka migdałowego”) zatrzymuje commit.
2. Zmiana porcji bez błędów w nawiasach i odmianie.
3. Szklanki także do ⅓ i ⅔.
4. Test nie przepuszcza zapisów, których strona nie rozumie („1/2”, „pół”, „dag”).
5. Składniki opcjonalne oznaczone na liście zakupów.
6. Przy pozycji dopisek, z którego jest przepisu, gdy na liście jest ich kilka.
7. Lista zmian w składnikach pod przełącznikiem „Zwykła / Zdrowsza” – najpierw szkic wyglądu.

## Zrobione: telefon i wydajność

1. Przegląd na telefonie przez adb – **zrobiony 2026-12-20** (wynik w `docs/decyzje.md`). Zostało: kolor nazwy minutnika po ✓ (poprawka 0dc76b3) obejrzeć na telefonie, gdy Brave pobierze nowy styl (patrz pułapka o pamięci podręcznej Brave w `CLAUDE.md`).
2. Pomiar wydajności minutnika – **zrobiony 2026-12-21** przy włączonym ekranie (okno zamknięte ok. 28% rdzenia, otwarte ok. 100%); wynik w `docs/decyzje.md`. Pomiar baterii przy zgaszonym ekranie z odłączonym USB został jako opcjonalny.
3. Wniosek: koszt robi otwarte okno (kółko w każdej klatce). Poprawka **zrobiona** (łuk tylko przy widocznym ruchu, commit 7afc7a4). Sprawdzone na telefonie 2026-12-21: okno otwarte ok. 66% rdzenia zamiast ok. 100% (zamknięte ok. 30%). Zostaje ustalić, co kosztuje reszta (patrz `docs/decyzje.md`).
