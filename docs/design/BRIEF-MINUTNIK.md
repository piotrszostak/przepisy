# Brief do makiet: ekran minutnika na stronie z przepisami

## Produkt

„Przepisy” to prywatna strona z kolekcją przepisów jednej osoby. Używa jej głównie na telefonie, w kuchni: ręce bywają mokre albo w mące, telefon leży na blacie pół metra dalej. Strona ma trzy ekrany (ekran główny z kafelkami przepisów, przepis, lista zakupów), działa w przeglądarce telefonu i komputera i ma jasny oraz ciemny motyw.

**Minutnik** odlicza czas kroków przepisu, na przykład wyrastanie ciasta czy pieczenie. Często liczy kilka czasów naraz. Do przeprojektowania jest **okno minutnika** (nastawianie i działające minutniki) oraz **alarm**. Pigułka z czasem w górnym pasku i przyciski czasu w krokach przepisu zostają, ale mogą dostać spójny wygląd z nowym oknem.

## Słowa użytkownika

> „nie podoba mi sie wyglad ekranu minutnika; przejrzyj kilka aplikacji adroidowych i ios-owych i opisz najlepsze strony tych widokow”

> „zostsouj uwagi 1-5 i naszkicuj (…) kilka propozycji na nowy wyglad ekranu minutnika”

„Uwagi 1–5” to najlepsze cechy minutników z przeglądu aplikacji (zegar Google na Androidzie, zegar Apple na iOS, aplikacje z przepisami Crouton, Paprika i Cook). Użytkownik chce je mieć u siebie:

1. **Czas jest najważniejszy na ekranie:** duże cyfry i kółko postępu, które się opróżnia, więc bez czytania widać, ile minęło. W zegarze Google pauza jest w kółku, a „usuń” poza nim, żeby ich nie pomylić.
2. **Gotowe czasy na górze, start jednym dotknięciem:** bez osobnego „start” po wyborze gotowego czasu. Wpisywanie własnej liczby jest drugorzędne.
3. **Kilka minutników naraz widać jednocześnie,** jako kafelki obok siebie, każdy z własnym postępem, a nie jako długa lista.
4. **Nazwa z kroku przepisu** („wyrastanie”, „pieczenie”) na minutniku i w alarmie, a nie „Minutnik 1”.
5. **Start dotknięciem czasu w tekście przepisu.** To już jest i ma zostać.

Kierunek stylu: spójny z resztą strony (ciepła, spokojna, „kuchenna”; zrzuty niżej), ale czas ma być czytelny z odległości ramienia.

## Spis funkcji (kontrakt: żadna pozycja core i secondary nie może zniknąć)

### Okno minutnika
- **core – działające minutniki:** dla każdego nazwa (z kroku przepisu, np. „wyrastanie”, a przy ręcznym starcie „minutnik”) i pozostały czas, np. „29:54”. Czas odświeża się co sekundę. Kolejność: najbliższy koniec pierwszy.
- **core – „+1”:** dodaje minutę do danego minutnika.
- **core – usuń (✕):** usuwa dany minutnik bez dzwonienia.
- **core – gotowe czasy:** 5, 10, 15, 20 i 30 min. Dotknięcie od razu startuje minutnik „minutnik”.
- **secondary – dowolna liczba minut:** pole liczbowe i „start”.
- **secondary – pusty stan:** „Nic nie liczy.”
- **secondary – zamykanie:** przycisk „zamknij”, klawisz Escape albo dotknięcie tła poza oknem.
- **nowe, do decyzji – pauza i wznowienie** pojedynczego minutnika (punkt 1). Wcześniej odrzucona, użytkownik wraca do niej teraz. Makiety mają ją pokazać tak, żeby dało się ocenić, czy jest potrzebna.
- **nowe – postęp:** ile czasu minęło z całości (np. kółko), dla każdego minutnika.

### Alarm (po upływie czasu)
- **core – okno z nazwą:** np. „⏲️ Pieczenie – czas!”. Pokazuje się na każdym ekranie strony, nad wszystkim.
- **core – „ok”:** wycisza i usuwa minutnik.
- **core – „+5 min”:** wycisza i dolicza 5 minut temu samemu minutnikowi (przepisy podają zakresy, np. „30–35 min”, a minutnik liczy krótszy czas).
- **core – dźwięk co 2 s i wibracja,** aż do wyboru. Escape alarmu nie zamyka: trzeba wybrać „ok” albo „+5 min”.
- Gdy kończy się kilka naraz, alarmy przychodzą po kolei.

### Poza oknem (zostaje; może dostać spójny wygląd)
- **core – czasy w krokach przepisu:** w tekście kroku czas jest przyciskiem, np. „⏲ 30–40 minut”. Dotknięcie startuje minutnik z nazwą kroku. Na krótko pokazuje się dymek „Liczy 30 min: wyrastanie”.
- **core – pigułka w górnym pasku** na każdym ekranie, gdy coś liczy: najbliższy czas i liczba pozostałych, np. „⏲️ 1:54 +2”. Dotknięcie otwiera okno. Gdy nic nie liczy, na ekranie przepisu zamiast niej jest ikona ⏲️.
- **niewidoczne:** minutniki liczą dalej po odświeżeniu strony i przejściu na inny ekran; dzwonią też przy zgaszonym ekranie telefonu; dopóki coś liczy, ekran nie gaśnie sam (☕ włączona automatycznie).

## Diagnoza

### Fakty (zrzuty 1–6)
- Działający minutnik to jeden wąski wiersz: nazwa, czas tej samej wielkości co zwykły tekst, „+1”, ✕. Czas nie jest największym elementem okna. Nie ma żadnego znaku postępu.
- W oknie z trzema minutnikami (zrzut 3) góra to 5 gotowych czasów, pole „min” i „start”. Działające minutniki są dopiero pod nimi, w dolnej połowie.
- Gotowe czasy, pole „min”, „+1”, ✕ i „zamknij” mają ten sam kształt pigułki, więc wszystkie przyciski ważą tak samo. Wyróżnia się tylko „start”.
- Tytuł „⏲️ Minutnik” jest taki sam, gdy nic nie liczy i gdy liczą trzy.
- Alarm (zrzut 4) jest małym okienkiem na środku. Pigułka w pasku pokazuje wtedy „0:00 +2”.
- Na komputerze (zrzut 5) okno ma szerokość kolumny tekstu, wiersze są szerokie i puste w środku.

### Hipotezy
- Z odległości ramienia nie da się odczytać czasu z wiersza listy. Trzeba podejść i wczytać się, czyli dokładnie to, czego w kuchni nie chcemy.
- Kolejność „najpierw nastaw, potem zobacz” pasuje do pierwszego użycia, a większość otwarć okna jest po to, żeby sprawdzić, ile zostało.
- Przy alarmie, przy hałasie w kuchni, małe okienko łatwo przeoczyć; „ok” i „+5 min” są małe jak na mokre palce.

## Ograniczenia

- Strona w przeglądarce (HTML i CSS), bez aplikacji natywnej. Nie ma ekranu blokady, widżetów ani Dynamic Island: wszystko dzieje się wewnątrz strony.
- Telefon 375 px szerokości jest najważniejszy. Komputer ma też wyglądać dobrze.
- Jasny i ciemny motyw.
- Duże cele dotyku (mokre palce), czytelny kontrast, czytnik ekranu (każdy przycisk z nazwą, np. „Dodaj minutę: wyrastanie”).
- Gdy telefon prosi o ograniczenie ruchu, postęp nie może się animować płynnie; zmiana skokowa jest w porządku.
- Ikony to emoji (⏲️ ☕ 🛒), jak w reszcie strony.

## Co ma powstać

Trzy **rozbieżne** kierunki, każdy z jednolinijkową filozofią, na przykład:

- **A „Tarcza”:** jeden duży minutnik w centrum, pozostałe mniejsze.
- **B „Kafelki”:** wszystkie minutniki równorzędnie, w siatce.
- **C „Kuchenny pasek”:** minutniki żyją na stronie przepisu, a okno służy tylko do nastawiania.

To tylko przykłady filozofii. Układ, kształty i proporcje to zadanie projektanta.

W każdym kierunku, na telefonie (375 px):

1. okno, gdy nic nie liczy;
2. okno z jednym minutnikiem;
3. okno z trzema minutnikami („ciasto 1:54”, „pieczenie 14:54”, „wyrastanie 29:54”);
4. alarm „Pieczenie – czas!”, gdy dwa inne nadal liczą.

Do tego jeden widok na komputerze (okno z trzema minutnikami), w ciemnym motywie, i jeden z ekranów w jasnym.

Poziom: makiety w wysokiej wierności, bez klikalnego prototypu. Każdy kierunek ma przy sobie listę: gdzie trafia każda pozycja core i secondary ze spisu, i czy pokazuje pauzę.

## Kryteria oceny

- Czy z odległości ramienia (ok. 60 cm) odczytam czas najbliższego minutnika?
- Czy przy trzech minutnikach w jednym spojrzeniu widać, który skończy się pierwszy i ile mu zostało?
- Ile dotknięć od otwarcia okna do startu 10 min (cel: jedno)?
- Czy alarmu nie przeoczę i czy trafię w „ok” albo „+5 min” mokrym palcem?
- Czy okno wygląda jak część tej strony, a nie jak obca aplikacja?

## Załączniki (obecny wygląd)

Pliki w `docs/design/minutnik-obecny/`:

- `1-telefon-okno-puste.jpg`: telefon, ekran przepisu, okno minutnika, gdy nic nie liczy.
- `2-telefon-kroki-i-pigulka.jpg`: telefon, kroki przepisu z przyciskami czasu („⏲ 30–40 minut”), pigułka „⏲️ 2:00 +2” w pasku, dymek „Liczy 2 min: ciasto”.
- `3-telefon-okno-trzy-minutniki.jpg`: telefon, okno z trzema minutnikami (najbardziej zatłoczony stan).
- `4-telefon-alarm.jpg`: telefon, alarm „Pieczenie – czas!” z „ok” i „+5 min”; w pasku pigułka „0:00 +2”.
- `5-komputer-okno-dwa-minutniki.jpg`: komputer, okno z dwoma minutnikami.
- `6-telefon-start-z-pigulka.jpg`: telefon, ekran główny z pigułką minutnika w pasku (pokazuje styl reszty strony: kafelki, filtry, pole szukania).
