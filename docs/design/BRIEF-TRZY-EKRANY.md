# Brief do makiet: ekran główny, przepis i lista zakupów w jednym stylu

## Słowa użytkownika (2026-12-28)

> „przede wszysktkim ekran glowny ale zrob takie makiety zeby wszystkie te ekrany byly spojne”

Najważniejszy jest ekran główny. Przepis i lista zakupów mają wyglądać jak ta sama aplikacja. Użytkownik nie podał, co mu przeszkadza, więc diagnoza niżej pochodzi z pomiarów, nie z jego uwag.

## Produkt

Prywatna kolekcja przepisów jednej osoby (dziś 12), używana głównie na telefonie: w kuchni, z mokrymi rękami, i w sklepie. Zdjęciami przepisów są dawne obrazy (martwe natury), nie fotografie dań.

## Spis funkcji

Główne i dodatkowe muszą mieć miejsce w każdym kierunku.

### Wszystkie ekrany
- **główna:** po prawej w pasku zawsze ten sam porządek: minutnik (pigułka z najbliższym czasem, gdy liczy) · ☕ „Nie wygaszaj” · 🛒 z liczbą przepisów
- **główna:** alarm i okno minutnika (wygląd „Tarcza” ustalony 2026-12-15, poza tym briefem)
- **dodatkowa:** jasny i ciemny motyw; krótki napis na dole po kliknięciu ☕

### Ekran główny
- **główna:** przepisy od A do Z: obraz, nazwa, czas, trudność
- **główna:** szukanie po nazwie i składniku, z ✕ i napisem, gdy nic nie pasuje
- **dodatkowa:** filtr kategorii (wszystkie, wypieki, obiady, zupy, śniadania i desery), zapamiętany do zamknięcia karty
- **dodatkowa:** przełącznik motywu na dole
- **do dyskusji:** tytuł „Przepisy”

### Przepis
- **główna:** nazwa, porcje, czas, trudność, kalorie; Plan; Składniki z odhaczaniem; Przygotowanie z czasami, które uruchamiają minutnik
- **główna:** zmiana liczby porcji (przelicza składniki) i „+ do zakupów” (trzy stany: nowy, na liście, zmień)
- **główna:** ⏲️ w pasku także wtedy, gdy nic nie liczy
- **dodatkowa:** wersja zwykła/zdrowsza, „Co się zmienia”, opis, obraz z podpisem, „Wyczyść” pod składnikami, uwaga o porcjach w krokach, warianty składników, Wartości odżywcze, Wskazówki, Moje notatki, źródło ze zmianami
- **dodatkowa:** po przewinięciu pasek ze skróconą nazwą i skokami do Planu, Składników i Przygotowania

### Lista zakupów
- **główna:** produkty według działów: obrazek, ilość, nazwa, z którego przepisu; odhaczony zostaje na miejscu (2026-12-28)
- **główna:** przepisy na liście: nazwa (link), porcje, wersja, wariant, ✕
- **główna:** ✕ w pasku wraca tam, skąd się przyszło; „← przepisy” po lewej
- **dodatkowa:** dopisywanie własnych rzeczy, „Sprawdź w domu”, „Nowa lista” z „Cofnij”, tekst pustej listy

### Niewidoczne
- Własny adres każdego ekranu, „wstecz” przeglądarki, powrót do miejsca przewinięcia na ekranie głównym.
- Odhaczenia, porcje i minutniki przetrwają odświeżenie strony tak jak dziś.

## Diagnoza

Fakty (telefon 375 × 812):
- Główny: paski, pole i dwa rzędy filtrów zajmują 246 px; widać naraz ok. 2 przepisy, a 12 przepisów to 3621 px, czyli ponad 4 ekrany.
- Główny: nazwa leży na obrazie, więc przyciemnienie zakrywa dolną część obrazu.
- Przepis (zupa massaman): Składniki zaczynają się na 1445 px, Przygotowanie na 2765 px, całość ma 5428 px.
- Zakupy (dwa przepisy): pierwszy produkt na 522 px; karta jednego przepisu ma ok. 186 px wysokości. Nazwa przepisu powtarza się pod każdym produktem.
- Każdy ekran pokazuje przepis inaczej: kafelek z obrazem, duży obraz z podpisem, karta bez obrazu.

Hipotezy:
- Przy 25–30 przepisach obecny ekran główny będzie za długi do przeglądania.
- Obraz przepisu mógłby łączyć wszystkie trzy ekrany.

## Twarde ograniczenia
- Telefon w pionie od 320 px, także komputer; jasny i ciemny motyw.
- Cele dotyku co najmniej 44 × 44 px; czytelny kontrast; nazwy dla czytnika ekranu; ograniczony ruch.
- Bez nowych bibliotek i czcionek do pobrania.
- Porządek przycisków w pasku i brak dolnego doku są zamknięte (`docs/decyzje.md`, 2026-12-13).

## Co ma powstać

Trzy kierunki, w każdym trzy klikalne ekrany z prawdziwymi przepisami:
- **A „Galeria”:** obrazy wiszą jak na ścianie, podpis jest obok, nie na nich.
- **B „Spis treści”:** jak indeks książki kucharskiej: najwięcej przepisów naraz, najmniej przewijania.
- **C „Talerze”:** każda kategoria ma kolor, a obraz leży na okrągłym talerzu; ten sam talerz oznacza przepis na wszystkich ekranach.

## Kryteria oceny
- Ile przepisów widać naraz bez przewijania?
- Jak szybko od otwarcia przepisu widać składniki?
- Ile produktów widać po otwarciu listy zakupów?
- Czy po samym wyglądzie poznasz, że to trzy ekrany jednej aplikacji?
