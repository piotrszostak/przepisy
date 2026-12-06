# Decyzje

## 2026-12-05 – zasady oceniania przepisów

- **Miejsce:** skill `/przepis` w projekcie, w `CLAUDE.md` tylko wzmianka. Odrzucone: całość w `CLAUDE.md` (zajmuje miejsce w każdej rozmowie), oba miejsca (więcej do utrzymania).
- **Priorytet:** smak pierwszy; zmiany zdrowotne, gdy nie psują dania, mocniejsze jako wariant „lżejszy”. Odrzucone: zdrowie zawsze pierwsze; tylko smak i technika.
- **Wynik:** najpierw raport w rozmowie, plik dopiero po wyborze zmian. Odrzucone: od razu plik; tylko raport.
- **Porównanie:** 3–5 przepisów polskich i zagranicznych z sieci, z linkami. Odrzucone: tylko z wiedzy Claude.
- **Wartości odżywcze:** przybliżone, na porcję, w tabelce przepisu. Odrzucone: tylko w raporcie; bez liczb.
- **Odbiorca:** zdrowa osoba dorosła; diety tylko na prośbę.
- **Sam pomysł:** 2–3 kierunki do wyboru, potem pełny przepis.
- **Ocena:** opisowa w pięciu obszarach (proporcje, technika, smak, żywienie, czytelność), bez punktów.
- *Założenie Claude:* skill uruchamiany tylko ręcznie; normy żywieniowe według WHO (cukry dodane < 10% energii, sól ≤ 5 g dziennie).
- *Założenie Claude:* wiersz „Wartości odżywcze” w `SZABLON.md` jest opcjonalny – stare przepisy bez niego są poprawne.

## 2026-12-05 – układ pliku przepisu

- **Układ:** zdjęcie, opis, jedna linia metryczki, link do drugiej wersji, Plan (tabela godzin), Składniki, Przygotowanie, Wartości odżywcze, Wskazówki, Moje notatki, a na samym dole źródło i zmiany. Wybrany na makietach z trzech wariantów (klasyczny, etapami, ściąga). Odrzucone: składniki przy etapach, zwijane szczegóły kroków.
- **Składniki:** suma na cały przepis jako lista do odhaczenia, z podziałem na etapy w nawiasie. Kroki pełnymi zdaniami z ilościami użytymi w danym kroku.
- **Wersja lżejsza:** osobny plik `<nazwa>-lzejsze.md`, z linkami między wersjami. Odrzucone: obie wersje w jednym pliku – zwijane listy i dopiski w krokach okazały się za skomplikowane.
- **Wartości odżywcze:** tabela na 100 g i na porcję, tylko dla danego przepisu, z wagą porcji. Odrzucone: tabela porównująca wersje.
- **Zdjęcie:** na górze, własne zdjęcie użytkownika w `zdjecia/`. Odrzucone: zdjęcie z sieci (na wolnych licencjach znalazło się tylko jedno, stare i bez kruszonki).
- *Założenie Claude:* wpis zdjęcia zostaje aktywny, choć pliku jeszcze nie ma – do czasu jego wrzucenia podgląd pokazuje pusty obrazek.

## 2026-12-06 – nazwa drugiej wersji

- **Nazwa:** „zdrowsza wersja” zamiast „wersja lżejsza”, plik `<nazwa>-zdrowsze.md`. Wybór użytkownika. Wpisy wyżej mówiące o wersji „lżejszej” dotyczą tej samej wersji.
