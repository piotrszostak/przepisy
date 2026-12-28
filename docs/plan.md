# Plan

Kierunek projektu. Decyzje: `docs/decyzje.md`, bieżący stan: `HANDOVER.md`.

## Etapy

- **Zrobione** – kolekcja przepisów w Markdown (szablon, spis, słownik składników, reguła zapisu ilości).
- **Zrobione** – strona na GitHub Pages: start z szukaniem, przepis z porcjami i wersją zdrowszą, lista zakupów z wariantami, minutniki z alarmem, motyw, „Nie wygaszaj”.
- **Zrobione** – strona sprawdzona na telefonie (Android, Brave) i lżejszy minutnik.
- **Zrobione** – składniki bez cichych pomyłek i lista zakupów (opcjonalne, z którego przepisu).
- **Zrobione** – „Co się zmienia” w zdrowszej wersji (2026-12-21, commit 70e9a1f).
- **Zrobione** – ✕ w polach i bip przy starcie minutnika (2026-12-26).
- **Zrobione** – alarm minutnika w tle: próby na telefonie i napis „Alarm zadzwoni tylko przy otwartej stronie” na Androidzie (2026-12-27, commit 09b49a0).
- **Zrobione** – ekran startowy: od A do Z, na komputerze dwie kolumny (2026-12-27).
- **Teraz** – „Prowadzenie”: gotowanie krok po kroku, „Gotujesz teraz”, postęp zakupów (ustalenia 2026-12-28 w `docs/decyzje.md`, kroki niżej).
- **Stale** – kolejne przepisy przez `/przepis`.
- **Później** – kalorie sprawdzane sumą składników (osobne zadanie). „Co ugotuję z tego, co mam” – wrócić przy ok. 25–30 przepisach (dziś 11). „Ugotowałem” (historia gotowania) – czeka.

## Teraz: „Prowadzenie”

Każdy krok kończy się testami, obejrzeniem w podglądzie (także w rozmiarze telefonu) i commitem.

1. **Zapis gotowania** – które danie, wersja, krok, porcje, czas; wygasa po 12 h; jedno gotowanie na danie. Sama logika, najpierw testy.
2. **Gotowanie krok po kroku** – „Zacznij gotować”, „Przygotuj składniki”, kroki, „←” / „dalej”, klikany pasek postępu, „cały przepis”, systemowe „wstecz”, „Gotowe, smacznego!”.
3. **Pod krokiem** – zwinięte „Składniki” z przeliczonymi ilościami, warianty, uwaga o porcjach, odnośniki z kroku do wariantu (chleb, krok 3).
4. **Minutnik i ekran** – czasy w kroku uruchamiają minutnik, licznik widać u góry, ekran nie gaśnie, po wyjściu wraca ☕.
5. **„Gotujesz teraz” i rezygnacja** – karty na ekranie głównym, ✕, „Zrezygnuj z gotowania”, „Cofnij” w napisie na dole.
6. **Zakupy** – przyklejony pasek „W koszyku 7 z 19”, ledwo widoczna 🛒 w rogu karty przepisu.
7. **Koniec** – `/code-review low`, usunięcie prototypu, próba na telefonie („wstecz”, niegasnący ekran).

## Stale: kolejne przepisy

Gotowanie i sprawdzanie w kuchni to stały etap, bez przypominania.

1. Kasza manna na mleku i zupa massaman, obie ze zdrowszą wersją – **zrobione** (2026-12-27).
2. Następny przepis – **czeka na użytkownika** (pomysł).

Drobne sprawy obok:

3. Kolor nazwy minutnika po ✓ na telefonie – **zrobione** (2026-12-27).
4. Serwer podglądu, po którym telefon sam bierze świeże pliki – **zrobione** (2026-12-27).
5. Bip przy starcie minutnika: czy go słychać, także przy muzyce z innej aplikacji – **czeka na użytkownika** (ucho).
6. Które składniki mają być w „Sprawdź w domu” – na razie bez zmian (użytkownik, 2026-12-27).
7. Napis o alarmie przy starcie minutnika na telefonie – **zrobione** (2026-12-27; był schowany za oknem minutnika).
