# Brief do makiet: górny pasek strony z przepisami

## Produkt

„Przepisy” to prywatna strona z kolekcją przepisów jednej osoby. Używa jej głównie na telefonie, w kuchni (mokre ręce, telefon oparty o blat) i w sklepie. Ma trzy ekrany: ekran główny z kafelkami przepisów, ekran przepisu i listę zakupów. Strona jest statyczna (GitHub Pages), działa w przeglądarce telefonu i komputera i ma jasny oraz ciemny motyw.

Dochodzi **minutnik**, przez co górny pasek nie mieści już wszystkiego. Trzeba zaprojektować górny pasek wszystkich trzech ekranów od nowa, razem z minutnikiem.

## Słowa użytkownika

> „to może zrób /drawingboard kilku propozycji, może być też bez nazwy i powrotu na główną”

Wcześniejsze uwagi do tego samego paska (cytaty):

> „po przejściu do koszyka z przepisu, w miejscu ikonki koszyka powinna pojawić się opcja wrócenia do przepisu (tak samo z ekranem głównym), obok niej w lewej niech będzie nie wygaszaj”

> „wprowadźmy zawsze widoczną kawę i niech się utrzymuje do przełączenia z powrotem”

Wynika z nich, że **tytuł ekranu i link powrotu do ekranu głównego wolno usunąć, przenieść albo zastąpić**. Ikonę ☕ i licznik minutnika trzeba jednak mieć zawsze pod ręką.

## Spis funkcji (kontrakt: żadna pozycja core i secondary nie może zniknąć)

### We wszystkich trzech ekranach
- **core – ☕ „Nie wygaszaj ekranu”.** Przełącznik (włączony/wyłączony), widoczny na każdym ekranie. Stan zostaje przy przechodzeniu między ekranami. Po dotknięciu na ok. 2 s pojawia się dymek „Ekran nie zgaśnie” albo „Ekran może gasnąć”. Gdy liczy minutnik, ☕ włącza się sam i nie da się go wyłączyć; po ostatnim minutniku wraca do wyboru użytkownika. W przeglądarkach bez tej funkcji przycisku nie ma, więc pasek musi wyglądać dobrze także bez niego.
- **core – licznik minutnika (pigułka).** Pokazuje się tylko wtedy, gdy coś liczy, i pokazuje najbliższy czas oraz liczbę pozostałych, np. „⏲️ 4:12 +1”. Po dotknięciu otwiera okno minutnika. Ma być widoczny na każdym ekranie.
- **core – alarm po upływie czasu.** Okno na każdym ekranie, np. „⏲️ Pieczenie – czas!”, z przyciskami „ok” i „+5 min”. Powtarza dźwięk i wibruje, aż użytkownik je zamknie.
- **secondary – okno minutnika.**
  - szybkie czasy: 5, 10, 15, 20 i 30 min;
  - pole na dowolną liczbę minut i przycisk „start”;
  - lista minutników, które liczą: nazwa (np. „wyrastanie”), pozostały czas, „+1” (minuta więcej) i ✕ (usuń).

### Ekran główny
- **core – lista zakupów 🛒** z plakietką liczby przepisów na liście (np. „1”); prowadzi do listy zakupów.
- **secondary – motyw jasny/ciemny** (☀️/🌙). Jest tylko na tym ekranie; bez wyboru strona idzie za ustawieniem telefonu.
- **debatable – tytuł „Przepisy”.** Użytkownik dopuszcza ekran bez niego.
- Pod paskiem (bez zmian, ale musi się zmieścić): pole „Szukaj przepisu albo składnika…”, filtry kategorii („wszystkie”, „wypieki”, „obiady”) i kafelki przepisów (zdjęcie, nazwa, np. „ok. 2 h · łatwy”).

### Ekran przepisu
- **core – lista zakupów 🛒** z plakietką.
- **core – ⏲️ otwarcie okna minutnika**, gdy nic nie liczy. Gdy coś liczy, to samo robi pigułka.
- **debatable – powrót „← przepisy” na ekran główny.** Użytkownik dopuszcza brak; poniżej 360 px szerokości dziś zostaje sama strzałka „←”.
- Pod paskiem: zdjęcie, nazwa przepisu, metryczka, wersja zwykła/zdrowsza, tabela „Plan”, składniki z porcjami, przygotowanie. W krokach przygotowania czasy są klikalnymi przyciskami minutnika, np. „⏲ 30–35 minut”.
- **secondary, planowane (można uwzględnić):** po przewinięciu pasek przyklejony u góry przepisu ze skróconą nazwą przepisu, ⏲️, ☕ i 🛒 oraz skokami do „Plan / Składniki / Przygotowanie”.

### Lista zakupów
- **core – powrót tam, skąd użytkownik przyszedł** (do przepisu albo na ekran główny). Ustalone: okrągła ikona ↩️ w miejscu, gdzie na innych ekranach stoi 🛒, a ☕ na lewo od niej.
- **debatable – stały link „← przepisy” na ekran główny** po lewej. Ustalony przed tym briefem, ale użytkownik dopuszcza brak.
- **secondary – tytuł „Lista zakupów”.**
- Pod paskiem: przepisy na liście (porcje, wersja, ✕), produkty pogrupowane w działy sklepu z polami do odhaczania, dopisywanie własnej pozycji, „nowa lista”.

### Zachowania niewidoczne (nie mogą zginąć)
- Każdy ekran ma własny adres (link do przepisu da się wysłać), a przycisk „wstecz” przeglądarki działa.
- Minutniki liczą dalej po odświeżeniu strony.
- Pasek mieści się na telefonie 320–375 px bez przewijania w bok i nie wchodzi pod wycięcie ekranu (notch).

## Diagnoza

Fakty (zrzuty 06 i 07):
- Ekran główny przy 375 px, gdy liczy minutnik: w jednym rzędzie stoją tytuł „Przepisy”, pigułka „⏲️ 30:00 +1” oraz trzy okrągłe przyciski (☕ ☀️ 🛒) po 44 px. Zajmuje to ok. 375 px przy 343 px miejsca, więc 🛒 wypada poza ekran.
- Ekran przepisu przy 375 px, gdy liczy minutnik: „← przepisy”, pigułka, ☕ i 🛒 mieszczą się na styk (zrzut 05).
- Każdy ekran ma dziś inny zestaw przycisków (główny: motyw i 🛒; przepis: ☕ i 🛒; lista: tylko ☕), a na liście ↩️ stoi tam, gdzie gdzie indziej stoi 🛒.

Hipotezy (do sprawdzenia makietami):
- Sam tytuł „Przepisy” niewiele mówi, bo ekran główny i tak poznaje się po kafelkach i polu szukania.
- Motyw zmienia się rzadko, więc nie musi być na wierzchu.

## Twarde ograniczenia
- Telefon w pionie to główny cel, od 320 px szerokości; na komputerze treść ma najwyżej ok. 640 px szerokości.
- Cele dotyku co najmniej 44 × 44 px, bo obsługa jest w kuchni, mokrymi palcami.
- Jasny i ciemny motyw.
- Dostępność: każdy przycisk z ikoną ma tekstową nazwę dla czytnika ekranu; przełączniki (☕, motyw) mają odczytywalny stan.
- Ograniczony ruch: alarm nie może opierać się wyłącznie na animacji.
- Bez nowych bibliotek: zwykły HTML, CSS i JS.

## Co ma powstać

Trzy rozbieżne kierunki. Każdy pokazuje na telefonie (375 px):
1. ekran główny bez minutnika;
2. ekran główny z dwoma liczącymi minutnikami;
3. ekran przepisu z liczącym minutnikiem (góra ekranu i stan po przewinięciu);
4. listę zakupów otwartą z przepisu;

oraz jeden ekran na komputerze. Okna minutnika i alarmu nie trzeba projektować od nowa, ale pigułka musi do nich prowadzić.

Proponowane filozofie (projektant może zaproponować lepsze):
- **„Jeden pasek wszędzie”:** ten sam zestaw i porządek przycisków na każdym ekranie, a tytuł schodzi do treści albo znika.
- **„Kuchnia na dole”:** to, czego używa się przy gotowaniu (minutnik, ☕), w zasięgu kciuka na dole ekranu, a nawigacja u góry.
- **„Minutnik jako pasek stanu”:** gdy coś liczy, nad treścią pojawia się cienki pasek minutnika na całą szerokość, a górny pasek zostaje bez zmian.

Każdy kierunek wypisuje, gdzie trafia każda pozycja core i secondary ze spisu oraz co zrobił z pozycjami debatable.

Poziom: makiety średniej wierności, w kolorach obecnej strony (zrzuty), z prawdziwymi napisami po polsku.

## Kryteria oceny
- Czy na telefonie 375 px wszystko mieści się bez ucinania i bez przewijania w bok, także z dwoma minutnikami?
- Czy pozostały czas minutnika widać na pierwszy rzut oka z odległości blatu?
- Czy ☕ i powrót z listy zakupów są w tym samym miejscu na każdym ekranie?
- Ile elementów naraz widać w górnym pasku w najbardziej zatłoczonym stanie (mniej znaczy lepiej)?

## Załączniki (`docs/design/current/`)
- `01-teraz-start-telefon.png` – obecny ekran główny, telefon.
- `02-teraz-przepis-telefon.png` – obecny ekran przepisu, telefon.
- `03-teraz-lista-telefon.png` – obecna lista zakupów (pusta), telefon.
- `04-teraz-start-komputer.png` – obecny ekran główny, komputer.
- `05-proto-przepis-minutniki.png` – prototyp: przepis z dwoma liczącymi minutnikami (pigułka „+1”, ☕ włączona sama, klikalne czasy w krokach).
- `06-proto-start-tytul-pod.png` – prototyp: ekran główny, przyciski w rzędzie nad tytułem.
- `07-proto-start-minutnik-pod.png` – prototyp: ekran główny, pigułka minutnika w wierszu pod paskiem.
- `08-proto-lista-powrot.png` – prototyp: lista zakupów z „← przepisy” po lewej i ☕ + ↩️ po prawej.
- `09-proto-okno-minutnika.png` – prototyp: okno minutnika (szybkie czasy, pole, lista liczących).
- `10-proto-alarm.png` – prototyp: alarm po upływie czasu.
