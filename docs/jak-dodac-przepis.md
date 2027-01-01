# Jak dodać nowy przepis

1. Skopiuj [`SZABLON.md`](../SZABLON.md) do folderu odpowiedniej kategorii (np. `wypieki/`, `obiady/`, `zupy/`). Jeśli takiego folderu jeszcze nie ma, utwórz go.
2. Nazwij plik małymi literami, bez polskich znaków i spacji, np. `pierogi-ruskie.md`.
3. Uzupełnij sekcje. Obowiązkowe są: obraz z podpisem, opis, linijka z kaloriami, Plan, Składniki, Przygotowanie, Moje notatki i Źródło na końcu – bez nich strona i testy odrzucą przepis. Źródło to jedno zdanie bez linku i zwinięta lista 1–6 zmian, dokładnie jak w szablonie. Pozostałe sekcje możesz usunąć.
4. Dodaj obraz:
   - dawny obraz albo rycina z domeny publicznej lub na licencji CC0 (np. z Wikimedia Commons), pasujące do dania albo głównego składnika; bez współczesnych zdjęć;
   - w poziomie, najlepiej 960 × 720, bez ramy;
   - w folderze [`zdjecia/`](../zdjecia/), pod tą samą nazwą co przepis (np. `pierogi-ruskie.jpg`); zdrowsza wersja używa tego samego pliku;
   - z podpisem pod spodem: *Obraz: Autor, „Tytuł” (rok).* Adres strony, z której pochodzi, zapisz w [`docs/decyzje.md`](decyzje.md).
5. Składnik, którego nie było w innych przepisach, dopisz do [`SKLADNIKI.md`](../SKLADNIKI.md) (nazwa na liście zakupów, emoji, dział sklepu) i do `testy/wartosci-odzywcze.js` (kalorie i reszta wartości ze źródłem). Bez tego testy zatrzymają commit.
6. Dopisz link do przepisu w spisie w [`README.md`](../README.md), w odpowiedniej kategorii. Z tego spisu strona bierze listę przepisów, więc zachowaj jego układ.
