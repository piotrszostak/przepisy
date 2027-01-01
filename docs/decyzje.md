# Decyzje

Wpis: data, decyzja, powód, odrzucone opcje. Własne założenia agenta oznaczone „(założenie)”. Zamkniętych tematów nie otwieramy bez nowego powodu.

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

## 2026-12-06 – zdjęcia i język

- **Zdjęcia:** przy każdym nowym przepisie Claude sam pobiera pasującą ilustrację z darmowego źródła – najpierw domena publiczna/CC0 (może być obraz), potem wolne licencje z podpisem autora; nigdy płatne. Własne zdjęcie użytkownika (bez podpisu) ma pierwszeństwo. Zastępuje wcześniejsze „tylko własne zdjęcie”. Wybór użytkownika.
- **Jagodzianki:** zdjęcie z Pierogi Festival w Krakowie (Kritzolina, CC BY-SA 4.0) – z kruszonką i przekrojoną bułką. Odrzucone: brioszka z kremem (CC0, ale inne danie).
- **Sprawdzanie języka:** krok w skillu `/przepis` – Claude czyta tekst przed zapisem. Odrzucone: Hunspell z polskim słownikiem (tylko literówki, instalacja), LanguageTool (duży albo wysyła tekst na zewnątrz).
- **Odhaczanie składników:** prywatna strona z przepisami, odhaczenia pamięta przeglądarka; najpierw `/wypytaj`. Przepisy edytowane na komputerze, używane przy gotowaniu na telefonie. Odrzucone: Obsidian (zmienia pliki), zgłoszenia na GitHubie.

## 2026-12-07 – dopasowanie do startera (formularz, ścieżka pełna)

- **Rozmowa:** po polsku, krótko, bez żargonu, kod na prośbę, agent commituje sam po przejściu bramki. Doświadczenie: brak; liczy się działająca aplikacja.
- **Praktyki „zawsze”:** wszystkie z formularza (m.in. małe kroki, bramka, dziennik, sekrety, testy przed kodem, formatowanie, typy, oglądanie efektu, przegląd, podagenci). **„Proponuj”:** prototyp, słownik, brief do makiet, kopia w prywatnym repozytorium, testy w przeglądarce, symulowani użytkownicy, telefon, tryb nauki, przekazanie, przegląd zasad. **Pominięte:** nic.
- **Kiedy pytać:** karta przy każdej decyzji o wyglądzie i działaniu, plan przed zmianą w kilku miejscach, `/wypytaj` przed większą funkcją – jak w ogólnych zasadach użytkownika. Odrzucone: wybór z formularza (karty tylko przy rzeczach nieodwracalnych, płatnych i nowych bibliotekach).
- **Gdzie ogólne zasady i skille:** zapis w projekcie, a do tego gotowy fragment do wklejenia w `~/.claude/`. Odrzucone: tylko projekt z podpowiedzią o starterze; tylko `~/.claude/`.
- **Ustawienia skilli z trybu „proponuj”:** użytkownik chciał, żeby agent wpisał je sam – Claude Code to blokuje (izolacja), więc fragment wkleja użytkownik. Propozycja do startera: `./zaloz-projekt` sam wpisuje `skillOverrides` według formularza; odrzucone: prawo zapisu ustawień dla agenta (mógłby zdjąć izolację).
- *Założenie Claude:* kontener narzędzi, formatowanie i sprawdzenia w bramce dopiero przy pierwszym kodzie (strona z odhaczaniem); do tego czasu bramka pilnuje tylko sekretów.

## 2026-12-11 – chleb ziołowy do odrywania

- **Przepis:** na podstawie „Chleba z ziołami” z Cookidoo. Przyjęte zmiany: dłuższe wyrastanie, więcej czosnku, 80 g masła (użytkownik: najwyżej 80 g), 190°C, kroki także bez Thermomixa, opis formowania, wariant w keksówce (prośba użytkownika). Odrzucone: zmiana soli w maśle – użytkownik używa tylko niesolonego.
- **Zdjęcie:** chleb do odrywania z cynamonem w keksówce (Neil Conway, CC BY 2.0) – ten sam kształt, inny smak. Odrzucone: pieczywo czosnkowo-ziołowe płaskie (inne danie), grzanki czosnkowe na szpikulcu (inne danie, napis na zdjęciu).
- *Założenie Claude:* zdrowsza wersja ma 60 g masła (jak oryginał), a nie 80 g.

## 2026-12-11 – curry z batatów i kalafiora

- **Przepis:** ze zrzutu ekranu, w nowej kategorii „Obiady” (folder `obiady/`). Przyjęte zmiany: bataty w kostkę 2 cm i krótsze gotowanie, limonka, sól i czas smażenia przypraw, więcej ryżu, garam masala. Odrzucone przez użytkownika: mniej kurkumy, więcej czosnku. Ciecierzyca tylko w zdrowszej wersji (wybór użytkownika).
- **Zdjęcie:** curry z kalafiorem i ciecierzycą (Jim Reynolds, CC BY 2.0) – najbliższe danie na Commons. Odrzucone: curry z batatów bez kalafiora (dwa zdjęcia, inne warzywa i kolor), miski z batatem i awokado (inne danie).

## 2026-12-11 – listy zakupów i ikonki składników

- **Listy zakupów:** od razu jako część prywatnej strony z odhaczaniem – wybór przepisów (z liczbą porcji), lista składa się sama, odhaczanie na telefonie w sklepie. Wybór użytkownika. Odrzucone: skill `/zakupy` teraz i strona potem; tylko skill (bez odhaczania na telefonie).
- **Ikonki przy składnikach:** życzenie użytkownika do strony, jak w Cookidoo. Sposób (emoji czy ikonki na wolnej licencji) do ustalenia w `/wypytaj`. Ikon z Cookidoo nie kopiujemy.
- *Założenie Claude:* lista zakupów wymaga stałego zapisu składników (ilość, jednostka, nazwa); ewentualna zmiana formatu plików przepisów – kartą decyzji.

## 2026-12-11 – prywatna strona z przepisami (`/wypytaj`)

- **Hosting:** GitHub Pages z publicznego repozytorium (repo przełącza użytkownik). Odhaczenia i listy zostają w przeglądarce telefonu, więc nic prywatnego nie trafia do sieci. Odrzucone: hosting z hasłem (Cloudflare Pages), płatny plan GitHuba, tylko domowe Wi-Fi.
- **Bez trybu offline:** zwykła strona, nie aplikacja na ekranie głównym. Odrzucone: działanie bez internetu (więcej pracy).
- **Stan tylko na telefonie:** wybór przepisów, porcje i odhaczenia pamięta przeglądarka telefonu. Odrzucone: przekazanie listy linkiem/QR, pełna synchronizacja (baza w chmurze).
- **Format plików bez zmian:** strona odczytuje ilość, jednostkę i nazwę z obecnych linii składników; nierozpoznane linie idą na listę bez sumowania, a sprawdzenie ostrzega o nich. Odrzucone: ścisły zapis w plikach, ukryty blok danych.
- **Słownik składników:** jeden plik w projekcie – składnik → dział sklepu, emoji, „zwykle w domu”. Uzupełnia go `/przepis` przy nowym przepisie; nieznane składniki trafiają do „Inne”. Odrzucone: dział w pliku przepisu, bez działów.
- **Ikonki:** emoji (dla braków ogólny znak, np. 🥄). Odrzucone: ikonki na wolnej licencji, bez ikonek.
- **Ekran startowy:** kafelki ze zdjęciami przepisów, lista zakupów pod ikonką 🛒 z liczbą przepisów. Odrzucone: lista wg kategorii z zakładkami Przepisy/Zakupy (polecana).
- **Zdrowsza wersja:** jedna pozycja, w przepisie przełącznik „Zwykła / Zdrowsza”. Odrzucone: dwie osobne pozycje.
- **Przepis na telefonie:** odhaczanie składników, przycisk „Wyczyść” i samo czyszczenie po 12 h; porcje −/+ przeliczają tylko składniki (kroki z dopiskiem, że ilości są dla pełnego przepisu); przełącznik „Nie wygaszaj” ekranu, wyłączany po wyjściu z przepisu. Odrzucone: przeliczanie liczb w krokach, czyszczenie tylko przyciskiem albo przy każdym otwarciu, ekran zawsze włączony.
- **Lista zakupów:** przepisy z wersją i porcjami; działy sklepu; sumowanie tych samych jednostek (g z kg, ml z l), inne obok („olej: 50 ml + 1 łyżka”); sekcja „Sprawdź w domu” na dole; pole „Dopisz” (do „Inne”); odhaczone spadają na dół działu, kliknięcie cofa; jedna lista naraz, „Nowa lista” z kilkusekundowym cofnięciem. Odrzucone: przeliczanie na gramy, przyprawy razem z resztą albo pominięte, odhaczone na miejscu, historia list.
- *Założenie Claude:* przepis dodany do listy drugi raz zwiększa porcje zamiast dublować pozycję; porcje i wersję można zmienić na liście zakupów.
- *Założenie Claude:* sposób budowania strony z plików `.md` (skrypt, biblioteki, kontener) rozstrzyga plan – nowa biblioteka kartą.

## 2026-12-11 – wygląd ekranu startowego i listy zakupów (`/prototyp`)

- **Wybór: „Duże karty”.** Ekran startowy: jedna kolumna dużych zdjęć z nazwą i metryczką na zdjęciu, przycisk „+ do zakupów” na karcie, filtr kategorii (Wszystkie / Wypieki / Obiady) u góry, 🛒 z liczbą przepisów w nagłówku. Lista zakupów: przepisy na liście jako „pastylki” z −/+ porcji, pole „Dopisz”, każdy dział w osobnej białej karcie, duże emoji, ilość mała nad nazwą, kółko do odhaczenia po prawej (duże pola pod kciuk); „Sprawdź w domu” w kremowej karcie; „Nowa lista” na dole. Wybór użytkownika.
- Odrzucone: „Siatka” (2 kolumny kwadratowych zdjęć, klasyczna lista), „Kompakt” (wiersze z miniaturą i wyszukiwarką, gęsta lista – polecany).
- *Założenie Claude:* przepis bez zdjęcia dostaje na karcie neutralne tło zamiast zdjęcia.

## 2026-12-11 – obrazy zamiast cudzych zdjęć

- Wybór: rezygnujemy ze zdjęć z Wikimedia na wolnych licencjach; do czasu własnych zdjęć użytkownika przepisy mają stare obrazy i ryciny z domeny publicznej (jagodzianki – Thomé, borówka czarna 1885; chleb ziołowy – Floris van Schooten, martwa natura z chlebem; curry – Renoir, „Kalafior i granaty”). Podpis: autor, tytuł, rok, link „domena publiczna”.
- Powód: użytkownik nie chce cudzych zdjęć; obrazy z domeny publicznej nie wymagają licencji CC i wyglądają spójnie jak „malowane”.
- Odrzucone: własne ilustracje rysowane przez Claude (prostsze, ale słabsze wizualnie); brak grafik do czasu własnych zdjęć.
- Założenie (Claude): obraz pokazuje główny składnik, nie gotowe danie – dla curry czy jagodzianek obrazy samego dania nie istnieją. Pionowe ryciny kadrowane do poziomu.

## 2026-12-11 – sposób budowania strony

- **Wybór: strona czyta pliki `.md` sama w przeglądarce**, bez kroku budowania; po dodaniu przepisu wystarczy wypchnąć. Markdown na HTML: biblioteka marked 18.4.1 (MIT, wydana 2026-12-08), kopia trzymana w projekcie, nie z cudzego serwera. Wybór użytkownika.
- Odrzucone: własny skrypt w Pythonie budujący stronę (przebudowa po każdej zmianie, dwa języki); generator Eleventy (setki zależności, budowanie przez GitHub Actions).
- *Założenie Claude:* listę przepisów strona bierze ze spisu w `README.md`.

## 2026-12-11 – narzędzia strony

- **Node z systemu, bez kontenera** (Node 26 w `/usr/bin`, widoczny dla sandboxa bez wyjątków). Cache npm w projekcie, skrypty instalacyjne pakietów wyłączone. Wybór użytkownika po pytaniu, czy system to problem. Odrzucone: kontener Podmana (pobieranie obrazu, wklejanie ustawień, restart – za dużo jak na trzy biblioteki).
- **Oxfmt 0.82.0 + Oxlint 1.97.0** (wersje przypięte). Odrzucone: Prettier + ESLint, Biome.
- *Założenie Claude:* zwykły JavaScript (moduły ES) bez TypeScriptu i bez kroku budowania; testy wbudowanym `node --test`, bez biblioteki testowej.

## 2026-12-11 – pierwszy kawałek strony

- Ekran startowy „Duże karty” z filtrem kategorii i ekran przepisu z odhaczaniem składników (zapis w przeglądarce, czyszczenie po 12 h od ostatniej zmiany i przyciskiem „Wyczyść”).
- *Założenie Claude:* odhaczenia zapisane po tekście linii składnika (`przepisy:odhaczone:<plik>`, wersja 1), żeby poprawka przepisu nie przesuwała odhaczeń; zmieniona linia traci odhaczenie.
- *Założenie Claude:* linie składników z „+” („120 ml mleka + 1 łyżka”) są na razie nierozpoznane – na liście zakupów pójdą bez sumowania.
- *Założenie Claude:* wybrany filtr kategorii pamiętany tylko do zamknięcia karty przeglądarki.

## 2026-12-12 – uwagi z nagrania strony

- **Karta na ekranie startowym: tylko tytuł i „ok. 2 h · łatwa”** (czas bez dopisku w nawiasie i trudność). Liczba porcji, dopiski i kalorie tylko na ekranie przepisu. Powód: użytkownik – „za dużo szczegółów na głównej stronie”. Odrzucone: pełna metryczka na karcie.
- **Podpis obrazu: autor, tytuł, rok, bez linku „domena publiczna”.** Zmienia podpis z wpisu 2026-12-11. Powód: użytkownik – bierzemy tylko rzeczy bezpłatne i bez licencji, więc link jest zbędny. *Założenie Claude:* adresy stron plików zapisane tutaj, żeby dało się sprawdzić pochodzenie:
  - jagodzianki: https://commons.wikimedia.org/wiki/File:Illustration_Vaccinium_myrrtillus0.jpg
  - chleb ziołowy: https://commons.wikimedia.org/wiki/File:Floris_van_Schooten_-_A_Still-life_with_Bread,_Cheese_and_a_cut_Pie.jpg
  - curry: https://commons.wikimedia.org/wiki/File:Renoir_Cauliflower_and_pomegranates.jpg
- **Obraz wybiera użytkownik z 3–4 propozycji**, także dla istniejących przepisów. Rama obrazu widoczna w skanie ma zniknąć (przycięcie pliku); numer tablicy ryciny może zostać.
- Lista zakupów zostaje w planie na swoim miejscu (po porcjach i przełączniku wersji).

## 2026-12-12 – wybrane obrazy

- **Jagodzianki: Chardin, „Brioszka” (1763)** – https://commons.wikimedia.org/wiki/File:Jean_Siméon_Chardin_-_'La_Brioche'_(Cake)_-_WGA04779.jpg (domena publiczna). Zastępuje rycinę Thomégo.
- **Chleb ziołowy: Albert Anker, martwa natura z dzbankiem, chlebem i ziemniakami (1902)** – https://commons.wikimedia.org/wiki/File:Albert_Anker_-_Stillleben_mit_Kaffeekanne,_Milchkrug,_Tasse,_Brot_und_Kartoffeln_(1902).jpg (domena publiczna). Zastępuje van Schootena (czarna rama w skanie).
- **Curry: zostaje Renoir.**
- Wybór użytkownika z 4 propozycji na przepis. Odrzucone m.in.: Curran „Blueberries”, van Gogh – pieczywo, Anker „Tee und Schmelzbrötchen”, rycina bazylii (Vilmorin), Galimberti – kalafior, rycina batatu (Denisse), rycina kurkumy (Köhler).
- Nowe obrazy nie mają ramy w skanie, więc nie trzeba ich było przycinać.

## 2026-12-12 – aktualizacja ze startera 18e1794 → 05c79ba

- Edytor startera naniósł skille `/aktualizuj-projekt`, `/nowy-projekt`, `/sprawdz-izolacje` (commit 4b0cc57); agent dokończył `CLAUDE.md` i `.gitignore`.
- `CLAUDE.md`: nowa zasada „Gdy coś mam zrobić sam: numerowane kroki…” (z post-mortem startera).
- `CLAUDE.md`, „Moje zasady i skille”: zamiast gotowego fragmentu do wklejenia w `~/.claude/` agent zapisuje propozycję do startera w `.claude/do-startera/<nazwa>.md` (`cel: ogólne` albo `wzór`); przejmuje ją edytor startera. *Założenie Claude:* linia zmieniona po obu stronach – wzięta wersja ze startera, bo jego propozycja `cel: ogólne` zastępuje dawny fragment dla `~/.claude/`; reszta linii jak w projekcie.
- `.gitignore`: `.izolacja-wynik.md` (raport `/sprawdz-izolacje` poza gitem); wpisy npm projektu zostają.
- Pominięte: nic. Ustawienia (`.claude/settings.json`) bez zmian w tej aktualizacji.

## 2026-12-12 – porcje −/+ i przełącznik „Zwykła / Zdrowsza”

- **Linie z „+”** („120 ml mleka + 1 łyżka”) na razie bez przeliczania. Wybór użytkownika. Odrzucone: rozkładanie na części.
- **Sztuki zaokrąglane do całych** („1,5 jajka” → „2 jajka”). Wybór użytkownika. Odrzucone: ułamki.
- **Dopiski w nawiasach przeliczane** razem z ilością („250 g do ciasta + 30 g do kruszonki”); temperatury i procenty bez zmian. Wybór użytkownika. Odrzucone: ukrywanie dopisków, zostawianie bez zmian.
- **Odmiana nazw ze słownika** („1 jajko”, „2 średnie cebule”). Wybór użytkownika. Odrzucone: zapis „× 2”, brak odmiany. Test pilnuje, żeby każdy składnik liczony w sztukach miał wpis w słowniku.
- *Założenie Claude:* ułamek z przepisu bez jednostki („½ limonki”) zaokrąglany do ½, a nie do całych, żeby mniejsza porcja nie dawała całej limonki.
- *Założenie Claude:* zaokrąglanie według jednostki: g, ml, cm do całych; łyżki i łyżeczki do ¼; puszki, opakowania, szklanki, kostki, pęczki, garście do ½; kg i l do 0,1. Gramy nie zamieniają się na kilogramy („1000 g”).
- *Założenie Claude:* wersja przepisu jest w adresie strony, przełączenie nie dodaje kroku „wstecz”, odhaczenia każda wersja ma osobno. Wybrana liczba porcji jest wspólna dla obu wersji i znika po odświeżeniu strony.
- *Założenie Claude:* od 1 do 99 porcji, krok co 1; nad „Przygotowaniem” dopisek „Ilości w krokach są na 16 sztuk.”, gdy porcje różnią się od przepisu.

## 2026-12-12 – lista zakupów

- **„+ do zakupów” tylko na ekranie przepisu**, z porcjami i wersją ustawionymi na tym ekranie; na kartach ekranu startowego przycisku nie ma. Zmienia wybór z 2026-12-11 (przycisk na karcie). Wybór użytkownika. Odrzucone: przycisk na karcie, przycisk w obu miejscach. 🛒 z liczbą przepisów jest w nagłówku ekranu startowego i przepisu.
- **Zakresy i linie z „+” na liście:** zakres liczony górną wartością („2–3 ząbki” → 3), z linii z „+” brana pierwsza ilość („120 ml mleka + 1 łyżka” → 120 ml). Wszystko się sumuje. Wybór użytkownika. Odrzucone: zakres na liście i linie z „+” osobnym wierszem.
- **Słownik składników w `SKLADNIKI.md`**: tabele według działów (kolejność działów = kolejność w sklepie), kolumny: nazwa na liście, emoji, frazy z przepisów, „w domu”. Dopasowanie: najdłuższa fraza od początku słowa. Test pilnuje, że każdy składnik z przepisów ma wpis.
- *Założenie Claude:* przepis dodany drugi raz z ekranu przepisu zastępuje porcje i wersję na liście (przycisk pokazuje „✓ Na liście zakupów” albo „Zmień na liście zakupów”). Zastępuje wcześniejsze założenie o zwiększaniu porcji.
- *Założenie Claude:* sztuki na liście zaokrąglane w górę (kupujemy z zapasem); od 1000 g i 1000 ml ilość w kg i l; przy różnych jednostkach gramy i mililitry pierwsze („50 ml + 1 łyżka”).
- *Założenie Claude:* zapis listy w przeglądarce `przepisy:lista`, wersja 1: przepisy (plik zwykłej wersji, porcje, zdrowsza), odhaczone (nazwy pozycji), dopisane. Lista bez terminu ważności – czyści ją „Nowa lista” (cofnięcie przez 6 s).
- *Założenie Claude:* „soli i pieprz” trafia na listę jako sól (pieprz nie osobno); woda jest w „Sprawdź w domu”; cukier nie jest „zwykle w domu”.

## 2026-12-12 – kolejność kroków, źródło, chleb po pierwszej próbie

- **Najdłuższe etapy najpierw.** Wyrastanie, gotowanie i ryż startują jak najwcześniej, krótkie czynności idą „w tym czasie” (w Planie i w krokach). Dotyczy wszystkich przepisów, szablonu i skilla `/przepis`. Prośba użytkownika.
- **Na dole przepisu tylko jedno zdanie o źródle**, bez listy „Zmiany”. Powód: lista służy porównaniu z oryginałem, nie gotowaniu; przyjęte zmiany są w tym dzienniku i w historii gita. Odrzucone: usunięcie także źródła (podanie źródła jest uczciwe wobec autora i nic nie kosztuje). Wybór użytkownika.
- **Legalność (ocena Claude, nie porada prawna):** przepis jako lista składników i sposób przyrządzenia nie jest chroniony prawem autorskim – chroniony jest tekst, który piszemy własnymi słowami. Obrazy z domeny publicznej (autorzy zmarli ponad 70 lat temu); wierne reprodukcje takich obrazów nie są chronione (art. 14 dyrektywy UE 2019/790).
- **Obrazy: szukanie po synonimach, skojarzeniach i składnikach** (jagodzianka → bułka, drożdżówka, brioszka; curry → potrawka, gulasz, kocioł). Prośba użytkownika, dopisane do skilla.
- **Chleb ziołowy po pierwszej próbie:** 3 ząbki czosnku, natka i bazylia po 15 g (*założenie Claude* do „trochę więcej ziół”); zdrowsza wersja 400 g pszennej + 200 g razowej i 310 g wody; przy wyrabianiu najwyżej 2 łyżki mąki, w Thermomixie 5 minut przerwy i jeszcze 1–2 minuty trybu ciasta; do keksówki 30 × 11 najwyżej ⅔ kawałków; stosy po 3 paski jako alternatywa we wskazówkach; „wariant poniżej” to odnośnik. Wybór użytkownika. Odrzucone: ⅔ porcji przyciskiem − jako główny sposób na keksówkę.
- *Założenie Claude:* nagłówki przepisu na stronie dostają identyfikatory jak na GitHubie (małe litery, polskie znaki zostają, spacje → „-”), więc ten sam odnośnik działa na stronie i w podglądzie GitHuba; kliknięcie przewija, nie zmienia adresu.
- **Curry: cała puszka mleka kokosowego (400 ml) w obu wersjach**, żeby nic nie zostawało. Prośba użytkownika po pierwszym gotowaniu. *Założenie Claude:* wody 100 ml zamiast 250 ml, żeby sos miał tę samą gęstość; kcal: 490 (podstawowa) i 420 (zdrowsza) na porcję bez ryżu.
- **Puszki zawsze całe** przy zmianie porcji, do najbliższej całej (5 porcji curry → 1 puszka, 7 → 2); ilość w nawiasie („(400 g)”) liczona od tej liczby puszek; na liście zakupów też całe. Zmienia zaokrąglanie puszek do ½. Wybór użytkownika (po nagraniu: „1½ puszki (500 g)”). Odrzucone: połówki z listą w górę, ćwiartki.
- *Założenie Claude:* gdy na liście są tylko dopisane rzeczy, bez przepisów, napis nie mówi „Lista jest pusta”, tylko podpowiada „+ do zakupów”.

## 2026-12-13 – centrala zamiast startera

- **Propozycje zasad dla innych projektów idą do `.claude/do-centrali/`**, przejmuje je edytor centrali. „Starter” to stara nazwa. Wybór użytkownika. Skille obsługi wzoru (`/aktualizuj-projekt`, `/nowy-projekt`, `/sprawdz-izolacje`) i plik `.claude/starter-wersja` zostają bez zmian – przychodzą z centrali.

## 2026-12-13 – aktualizacja z centrali 05c79ba → adbdfea

- Skille `/aktualizuj-projekt`, `/nowy-projekt`, `/sprawdz-izolacje` podmienione w całości: nazwa „centrala” zamiast „starter”; aktualizacja czyta odtąd `.centrala-aktualizacja/`, wersja wzoru w `.claude/centrala-wersja` (dawny `.claude/starter-wersja` usunięty).
- `CLAUDE.md`: karta nowej biblioteki podaje też kraj pochodzenia; nowa sekcja „Źródła i licencje” (open source, europejskie przy podobnych opcjach, bez płatnych usług, grafiki z domeny publicznej ze źródłem). Pokrywa się z ogólnymi zasadami użytkownika, nie kłóci się z nimi. Linia o `.claude/do-centrali/` była już naniesiona.
- Mapa konfiguracji i komentarz w `.gitignore`: „centrala” zamiast „starter”; wpisy projektu zostają.
- Pominięte: nic. Ustawienia (`.claude/settings.json`) bez zmian w tej aktualizacji.
- **Sekcja „Źródła i licencje” zostaje tylko w ogólnych zasadach użytkownika** (`~/.claude/CLAUDE.md`), z projektu usunięta: treść była identyczna. Wybór użytkownika. Następna aktualizacja z centrali jej nie przywróci (liczy od adbdfea); gdyby wzór ją kiedyś zmienił, przy aktualizacji porównać z ogólnymi zasadami.

## 2026-12-13 – aktualizacja z centrali adbdfea → 7ce0c3c

- Edytor centrali naniósł sam: skille `/aktualizuj-projekt` i `/sprawdz-izolacje`, `narzedzia/README.md` oraz nowe narzędzie stylów `narzedzia/style-zmienne.js` z listą starych miejsc `narzedzia/style-wyjatki.txt` (zgodna z obecnym stanem strony).
- Bramka przed commitem: dopisane sprawdzanie stylów (kolory, odstępy, zaokrąglenia tylko ze zmiennych w `:root`; blokuje tylko nowe miejsca). Ustawienia projektu (`npm run verify`) bez zmian.
- `CLAUDE.md`: po skończonym zadaniu agent sam pisze `HANDOVER.md`; nowy element wzoruje się na najbliższym podobnym; w „Zaproponuj w porę” `/przekazanie` tylko „w trakcie zadania” – połączone z dopiskami projektu (wybór użytkownika).
- Mapa: skrypt centrali `./wgraj-ogolne` zamiast `./zainstaluj-globalne`.
- *Założenie Claude:* narzędzie stylów padało w tym projekcie („require is not defined in ES module scope”), bo `package.json` ma `"type": "module"`. Dodany `narzedzia/package.json` z `"type": "commonjs"`; plik centrali bez zmian. Propozycja do centrali: `.claude/do-centrali/style-zmienne-w-module-es.md`.
- *Założenie Claude:* `przekazanie` ma w ustawieniach `user-invocable-only`, więc agent nie wywołuje skilla, tylko pisze `HANDOVER.md` według jego pliku. Ustawienia bez zmian.
- Pominięte: nic.

## 2026-12-13 – „Nie wygaszaj” i ciemny motyw (makiety)

- **„Nie wygaszaj”: ikonka 🔆 w górnym pasku przepisu**, obok koszyka, podświetlona, gdy włączona; wyłącza się po wyjściu z przepisu (jak ustalono 2026-12-11). Wybór użytkownika z makiet. Odrzucone: wiersz z suwakiem i podpisem pod wersjami (polecany), suwak obok „Wyczyść”.
- **Ciemny motyw: przycisk 🌙/☀️ w górnym pasku na każdym ekranie.** Na start motyw jak w telefonie, przycisk przełącza, wybór zostaje zapamiętany. Odrzucone: zawsze jasna na start, trzy stany (auto/jasny/ciemny).
- *Założenie Claude:* ciemna paleta w odcieniach ciepłego brązu (tło #1d1813, akcent #d38d5f), jak na makiecie.
- **Ikonki w górnym pasku: motyw zawsze 🌓, „Nie wygaszaj” ☕** (zmiana 2026-12-13 po podglądzie). Powód: w ciemnym motywie 🔆 i ☀️ wyglądały prawie tak samo. Wybór użytkownika z makiety. Odrzucone: 🔆 z 🌙/☀️, żarówka 💡.
- *Założenie Claude:* przeglądarka może odmówić „Nie wygaszaj” (np. w trybie oszczędzania baterii); wtedy ikonka zostaje niepodświetlona, bez komunikatu.

## 2026-12-13 – górny pasek i szukanie

- **Ekran startowy:** tytuł „przepisy” małą literą; pod nim zawsze widoczne pole „Szukaj przepisu albo składnika…” (bez 🔍); szuka w nazwie i składnikach, razem z filtrem kategorii. W pasku 🌙/☀️ i 🛒. Wybór użytkownika. Odrzucone: 🔍 rozwijające pole, szukanie tylko po nazwie.
- **Kolejność w pasku:** 🛒 zawsze skrajnie po prawej.
- **Motyw znowu 🌙/☀️** (zamiast 🌓): w przepisie nie ma już przycisku motywu, więc ☀️ nie stoi obok innej ikonki-słońca. Motyw na ekranie startowym i na liście zakupów.
- **Przepis:** ⏲️ minutnik (pigułka z czasem, gdy liczy) · ☕ nie wygaszaj · 🛒. Bez przycisku motywu.
- **Lista zakupów:** ☕ nie wygaszaj (przydatne w sklepie) i motyw.
- **Minutnik:** przed budowaniem `/wypytaj`. **Pasek przyklejony u góry przepisu** (skrócony tytuł, skoki do sekcji): po minutniku.
- Odrzucone: menu ⋯ na rzadkie rzeczy.
- **Zmiana po rozmowie o pasku:** motyw 🌙/☀️ **tylko na ekranie startowym**; lista zakupów ma w pasku samo ☕. Odrzucone: motyw także na liście.
- **Minutnik widoczny na każdym ekranie, gdy liczy** (pigułka „⏲️ 12:40” na lewo od pozostałych przycisków). Szczegóły minutnika – `/wypytaj`.
- **Wąski telefon (poniżej ok. 360 px):** zamiast „← przepisy” sama strzałka „←”.
- **Dymek po kliknięciu ☕** na ok. 2 s: „ekran nie zgaśnie” / „ekran może gasnąć”.
- **Małe litery w napisach interfejsu:** tytuły ekranów, powrót, filtry, wersje, nagłówki sekcji przepisu, przyciski. Nazwy przepisów, składniki i zdania (komunikaty) bez zmian. *Założenie Claude* co do zakresu, do potwierdzenia na makiecie.
- *Założenie Claude:* okrągłe przyciski w pasku 44 px zamiast 48 px, żeby przy liczącym minutniku ekran startowy mieścił się na telefonie 375 px.
- *Założenie Claude (szukanie):* szuka w nazwie i składnikach wersji podstawowej (zdrowsza nie jest wczytywana na starcie); bez znaczenia wielkość liter i polskie znaki; słowo pasuje też bez końcówki („bataty” → „batatów”, „maka” → „mąki”); kilka słów – przepis musi mieć wszystkie. Wpisany tekst zostaje po powrocie z przepisu, znika po odświeżeniu strony.

## 2026-12-13 – minutnik (wypytanie)

- **Start:** klik w czas w krokach przygotowania (Plan i Wskazówki bez zmian) albo ⏲️ w pasku przepisu: szybkie 5/10/15/20/30 min i pole minut. Wybór użytkownika. Odrzucone: klik także w Planie, tylko w Planie, tylko ręcznie, tylko klik.
- **Zakres** („30–35 min”): liczy krótszy czas; w alarmie „+5 min”. Odrzucone: wybór przy kliknięciu, dłuższy.
- **Kilka naraz**, podpis z nazwy kroku (ręczny: „minutnik”). Pigułka z najbliższym i liczbą pozostałych („⏲️ 4:12 +1”); klik – lista z czasem, „+1” i ✕. Odrzucone: jeden naraz, pauza.
- **Po upływie**, na każdym ekranie: okienko „<krok> – czas!”, dźwięk co 2 s i wibracja aż do „ok”, przycisk „+5 min”. Gdy coś liczy, ☕ trzyma ekran sam; po ostatnim wraca do wyboru użytkownika. Odrzucone: powiadomienia systemu (zgoda, na iPhonie tylko po dodaniu do ekranu głównego), samo okienko.
- **Po odświeżeniu liczą dalej** (godzina końca w pamięci przeglądarki; minięty – alarm od razu). Odrzucone: znikają.
- **Dźwięk:** plik PD/CC0 z Wikimedia Commons, użytkownik wybiera z 2–3 do odsłuchania; źródło w decyzjach. Odrzucone: pisk generowany w przeglądarce (wbrew zasadzie o dźwiękach).

## 2026-12-13 – uwagi do pasków i napisów (prototyp minutnika)

- **☕ zawsze widoczna na każdym ekranie** (także startowym) i trzyma się do ponownego przełączenia, także przy przejściu między ekranami. Zmienia wcześniejsze „☕ tylko w przepisie i na liście”. Gdy liczy minutnik, ☕ włączona sama.
- **Lista zakupów:** w miejscu 🛒 okrągła ikona ↩️ – wraca tam, skąd przyszedłeś (przepis albo ekran główny); ☕ na lewo od niej; po lewej zawsze „← przepisy” do ekranu głównego. Odrzucone: ikona 📖/🏠, pigułka z nazwą, wciśnięty 🛒.
- **Wielkie litery:** pełne zdania („Ekran nie zgaśnie”) i nagłówki (tytuły ekranów, „Plan”, „Składniki”, „Przygotowanie”, działy listy). Zmienia wcześniejsze „małe litery w napisach interfejsu” dla nagłówków. *Założenie Claude:* przyciski i filtry („wszystkie”, „wyczyść”, „+ do zakupów”) zostają małymi.
- **Kafelki ekranu głównego:** trudność w rodzaju męskim („łatwy”, „średni” – przepis); w przepisie bez zmian „trudność łatwa”.
- **„Wyczyść” pod listą składników** (było przy nagłówku, daleko od listy). Odrzucone: tuż nad listą.
- **Do rozstrzygnięcia makietami** (`docs/design/DESIGN-BRIEF.md`): górny pasek ekranu głównego, gdy liczy minutnik – tytuł, ☕, motyw, 🛒 i pigułka nie mieszczą się w rzędzie na 375 px. Użytkownik dopuszcza ekran bez tytułu i bez powrotu na główną.
- **Makiety zamiast Claude Design:** zrobił je Claude w podglądzie (użytkownik nie chce ręcznych kroków). Brief zostaje jako opis wymagań.

## 2026-12-13 – górny pasek: kierunek A „jeden pasek wszędzie”

- **Na każdym ekranie po prawej ten sam porządek:** pigułka minutnika (gdy liczy; w przepisie bez liczenia ⏲️) · ☕ · 🛒. Po lewej: ekran główny – mniejszy tytuł „Przepisy”; przepis i lista – „← przepisy”; przepis po przewinięciu – przyklejony pasek ze strzałką i skróconą nazwą przepisu, pod nim skoki „plan / składniki / przygotowanie”.
- **Motyw (☀️/🌙)** przeniesiony z paska na dół ekranu głównego (przycisk „jasny motyw” / „ciemny motyw”).
- **Lista zakupów:** w miejscu 🛒 okrągły przycisk **✕ (zamknij listę)** – wraca tam, skąd przyszedłeś. Zastępuje ↩️. Odrzucone: ↩ kreska, ←, 🛒 z krzyżykiem.
- Odrzucone kierunki: B „kuchnia na dole” (dok z minutnikiem i ☕ przy kciuku), C „pasek stanu” (osobny pasek ze wszystkimi czasami).

## 2026-12-13 – minutnik i pasek A: wykonanie (założenia Claude)

- *Założenie Claude:* przyciski czasu tylko w krokach przygotowania (lista numerowana); nazwa minutnika z pogrubionego początku kroku („Pieczenie.” → „pieczenie”), więc „Studź ok. 15 minut” w kroku „Pieczenie” liczy jako „pieczenie”. Łapane jednostki: minuty i godziny (też „pół”, „półtorej”, „1,5”), bez sekund i temperatur; „po 20 minutach” też jest przyciskiem.
- *Założenie Claude:* klik w ☕, gdy minutnik liczy, nie przełącza – pokazuje dymek „Ekran nie zgaśnie, dopóki minutnik liczy”.
- *Założenie Claude:* na telefonie węższym niż 360 px, gdy minutnik liczy, tytuł „Przepisy” chowa się wizualnie (zostaje dla czytnika ekranu), żeby 🛒 mieścił się w pasku.
- *Założenie Claude:* alarm nie zamyka się klawiszem Escape – tylko „ok” albo „+5 min”. Okno nastawiania zamyka „zamknij”, Escape albo dotknięcie tła.
- *Założenie Claude:* przyklejony pasek ma skoki tylko do „plan / składniki / przygotowanie” (istniejących w przepisie).
- Nowy zapis w pamięci przeglądarki: klucz `przepisy:minutniki` (lista: id, nazwa, godzina końca). Nowe dane, stare formaty bez zmian.

## 2026-12-13 – dźwięk alarmu minutnika

- **Wybrany: „piknięcie interfejsu”** – `strona/dzwiek/alarm.mp3` (1,15 s, 20 kB), elektroniczne „bip”, gra co 2 s aż do „ok”. Wybór użytkownika z 9 kandydatów (3 rundy: dzwonki, dzwonki i sygnały, klimat sci-fi/retro jak Half-Life 2 i Fallout 3 – bez dźwięków z samych gier, bo chronione).
- **Źródło:** Wikimedia Commons, `File:Simple Happy Beep.ogg` – https://commons.wikimedia.org/wiki/File:Simple_Happy_Beep.ogg (transkod MP3 z Commons). Autor: waveplaySFX (pierwotnie freesound.org/people/waveplaySFX/sounds/518147/). Licencja: CC0 (Creative Commons Zero, Public Domain Dedication) – sprawdzona w API Commons.
- Odrzucone m.in.: dzwonki rowerowe i dzwoneczek (CC0), „ding” maszyny do pisania, ding-dong, sygnał „gotowe”, Morse „F”, sygnał Sputnika (NASA, PD).

## 2026-12-13 – naleśniki na wodzie gazowanej

- **Przepis:** ze zrzutu Kwestii Smaku z dopisanym „2” przy mące, w nowej kategorii „Śniadania i desery” (folder `sniadania-i-desery/`; wybór użytkownika, odrzucone: „Obiady”). Przy 2 szklankach mąki i niezmienionym płynie ciasto miało ok. 180 g płynu na 100 g mąki zamiast ok. 350–385 g jak w porównanych przepisach, więc całość podwojona (wybór użytkownika, odrzucone: powrót do 1 szklanki mąki).
- **Przyjęte zmiany:** 5 łyżek oleju kokosowego w cieście (wybór użytkownika zamiast proponowanych 4 łyżek oleju lub masła), ½ łyżeczki soli, kroki z temperaturą i oznakami gotowości, gramy w nawiasach przy szklankach, zdrowsza wersja (połowa mąki razowej typ 2000, 2 łyżki oleju rzepakowego, mleko 2%).
- **Odpoczynek ciasta:** 30 minut za długo dla użytkownika. *Założenie Claude:* 15 minut.
- *Założenie Claude:* mąka typ 450, szklanka mąki ok. 150 g; mleko i jajka w temperaturze pokojowej, olej na końcu, żeby kokosowy nie krzepł w grudki.
- **Słownik zakupów:** nowe „Olej kokosowy” i „Woda gazowana” (dotąd trafiałyby do oleju rzepakowego i wody z kranu „w domu”). Testy przepisów obejmują folder nowej kategorii.
- **Obraz:** Pieter Aertsen, „Pieczenie naleśników” (1560), domena publiczna (sprawdzone w API Commons) – https://commons.wikimedia.org/wiki/File:Pieter_Aertsen_%E2%80%94_The_Pancake_Bakery.jpg. Wybór użytkownika z 4. Odrzucone: Jan Steen, „Dzieci smażące naleśniki” (CC0), Rembrandt, „Kobieta smażąca naleśniki” (CC0), Fragonard, „Naleśnikarka” (PD) – na nich naleśników prawie nie widać. Kadr szeroki (ok. 2:1), bez przycinania.
- **Poprawki użytkownika (ten sam dzień):** nazwa „Naleśniki” (było „Naleśniki na wodzie gazowanej”); woda zwykła zamiast gazowanej, gdy jej nie ma (obie wersje); olej kokosowy rozgrzany na patelni i wlany do ciasta pod koniec odpoczynku (było: roztopiony osobno przed ciastem). *Założenie Claude:* na liście zakupów zostaje „Woda gazowana”.
- **Skoki w przyklejonym pasku przepisu („Plan / Składniki / Przygotowanie”) z wielkiej litery**, jak nagłówki sekcji, które powtarzają (prośba użytkownika). Zmienia założenie z 2026-12-13 „przyciski i filtry małymi” tylko dla skoków; filtry kategorii i czasy minutnika zostają małymi.
- **Szklanki zaokrąglane do ¼** (było do ½, wpis z 2026-12-11 wyżej), zgoda użytkownika: przy 2 porcjach naleśników „1 szklanka wody (188 ml)” nie zgadzało się z mililitrami, teraz „¾ szklanki”.

## 2026-12-13 – placki owsiane

- **Przepis z czterech zrzutów** (placki owsiane z jabłkiem, placki bananowe, omlet owsiany z otrębami, omlet owsiany z bananem i kakao): połączone w jeden przepis z wariantami (wybór użytkownika, odrzucone: osobne przepisy). Proporcja ok. 33 g płatków na jajko – środek między omletem (11–18 g) a zwartymi plackami (80 g).
- **Przyjęte zmiany (wszystkie rekomendacje):** baza na 2 porcje – 100 g zmielonych płatków, 3 jajka, banan, szczypta soli, cynamon, 1–2 łyżeczki tłuszczu; technika z placków bananowych (miksowanie, 10 min odpoczynku, średnio-mały ogień, obracanie przy bąbelkach); poprawianie gęstości wodą albo płatkami; wariant jabłkowy z łyżką mąki orkiszowej i opcjonalnie pół banana; proszek do pieczenia opcjonalnie; duży omlet obracany przez talerz jako dopisek; bez osobnej zdrowszej wersji (baza bez cukru dodanego), za to skyr albo jogurt w dodatkach i ostrzeżenie o syropie.
- *Założenie Claude:* główna wersja bananowa, jabłko, kakao i omlet jako podsekcje „Wariant…” pod krokami (jak keksówka w chlebie ziołowym); na liście zakupów jest tylko wersja bananowa. Proszek do pieczenia dodawany po odpoczynku. Banan w gramach (120 g bez skórki), żeby nie dopisywać odmian „duży/banan”.
- **Obraz:** Jozef Israëls, „Placki” (ok. 1875), Cleveland Museum of Art, CC0 (sprawdzone w API Commons) – https://commons.wikimedia.org/wiki/File:Jozef_Isra%C3%ABls_-_The_Pancakes_-_1916.1031_-_Cleveland_Museum_of_Art.tif. Wybór użytkownika z 4. Odrzucone: Adriaan de Lelie, „Kobieta smażąca placki” (PD), O. W. Thomé, rycina owsa (1885, PD), B. Hoola van Nooten, banan (1863, PD). Kadr 4:3 ze środka (kobieta z patelnią i dziecko).
- **Słownik zakupów:** nowe „Banany”, „Proszek do pieczenia” (w domu), „Cynamon” (w domu).

## 2026-12-13 – omlet jogurtowy z borówkami

- **Przepis ze zrzutu** (160 g jogurtu, 2 jajka, łyżka miodu, 70 g mąki, proszek, garść borówek, piana z białek, smażony powoli i odwracany), porównany z 4 polskimi (Smaker: omlet z jagodami, „lekki jak chmurka”, placuszki jogurtowe; Fitatu: omlet pieczony z borówkami) i 3 zagranicznymi (Gourmande in the Kitchen: blueberry lemon puffed omelette; Munaty Cooking: pancake soufflé; Utopia: Heidelbeerpfannkuchen). Proporcja 35 g mąki na jajko – między omletem (4–12 g) a plackami (60–100 g); Tesco odmówiło dostępu (403).
- **Przyjęte zmiany (wszystkie rekomendacje):** szczypta soli; skórka z ½ cytryny; gramatury (20 g miodu, 100 g borówek, 2 porcje); patelnia 24–26 cm, pokrywka, mały ogień 7–9 min, odwracanie talerzem, oznaki gotowości; wersja z piekarnika 180 °C bez odwracania; piana łączona w dwóch ruchach, mrożone borówki bez rozmrażania; zdrowsza wersja (pełnoziarnista mąka orkiszowa, 10 g miodu, 150 g borówek, łyżeczka masła).
- **Skyr zamiast jogurtu** (prośba użytkownika): 150 g, całe opakowanie; w podstawowej wersji dopuszczony gęsty jogurt naturalny, w zdrowszej sam skyr.
- *Założenie Claude:* wartości odżywcze liczone dla skyru; dopisek z jogurtem greckim 10%. Wersja z piekarnika jako podsekcja pod krokami.
- **Słownik zakupów:** nowe „Borówki amerykańskie”, „Skyr naturalny”, „Mąka orkiszowa pełnoziarnista”, „Miód”.
- **Obraz:** Otto Piltz, „Omlet” („Das Omelett”, 1873), domena publiczna (sprawdzone w API Commons) – https://commons.wikimedia.org/wiki/File:Otto_Piltz_-_Omelette.jpg. Wybór użytkownika z 4. Odrzucone: J. Marion Shull, akwarele borówek Catawba i Redskin (1940, PD), Carlo Magini, martwa natura z jajkami (XVIII w., PD). Kadr 4:3 z górnej części (kobieta podrzucająca omlet); plik ma tylko 598 px szerokości.

## 2026-12-13 – serniczki

- **Przepis z PDF-a** (PrzyslijPrzepis.pl, „Serniczki”: 250 g twarogu, jajko, łyżka cukru z wanilią, 2 kopiaste łyżki mąki, masło klarowane, 2 min na stronę na małym ogniu), porównany z 4 polskimi (smaki.pl, tadar.pl, kulinarnecuda.pl, winiary.pl – syrniki z budyniem) i 3 zagranicznymi (Alyona’s Cooking, Sainsbury’s Magazine, T—Ж „idealne syrniki”). Na 250 g twarogu: mąka 11–80 g (przepis ok. 40 g, środek), cukier 12–28 g (przepis 15 g, nisko); Kwestia Smaku i Ania Gotuje – strony 404.
- **Przyjęte zmiany:** gramatury (40 g mąki do masy + 10 g do obtaczania, 15 g cukru z wanilią); szczypta soli; twaróg półtłusty z kostki, mokry odciśnięty; twaróg przez sito albo blender; smażenie średnio-mały ogień 3–4 min na stronę + 2 min pod przykryciem, oznaki gotowości; 8 placków 1,5 cm × 6 cm; kroki z Planem (patelnia grzeje się przy formowaniu); zdrowsza wersja (mąka owsiana, 8 g cukru, łyżeczka oleju rzepakowego, jogurt i owoce zamiast dżemu i cukru pudru).
- **Odrzucone:** samo żółtko zamiast jajka (wybór użytkownika: całe jajko, placki pulchniejsze).
- *Założenie Claude:* 2 porcje po 4 placki; w zdrowszej wersji 5 minut odpoczynku masy, bo mąka owsiana wolniej pije wilgoć; jogurt i owoce tylko w podaniu, nie w składnikach.
- **Słownik zakupów:** nowe „Twaróg półtłusty” (ikonka 🥣 – wybór użytkownika zamiast żółtego sera 🧀), „Masło klarowane”, „Mąka owsiana”, „Cukier puder” (w domu).
- **Źródła ukraińskie** (prośba użytkownika): Klopotenko (novyny.live, 24tv.ua) i trzy przepisy z unian.net (klasyczne, z kaszą manną, z bananem i płatkami). Na 250 g twarogu: ok. ⅔ jajka, ok. 20 g mąki, ok. 30 g cukru, 2–2,5 łyżki oleju; klopotenko.com (obrazek zamiast strony), fair.org.ua (429) i thepage.ua (403) nieczytelne. Przyjęte zmiany (wszystkie 5): mąka do masy 30 g + do 10 g, gdy masa się klei (obie wersje); wersja z piekarnika 180 °C, 20 min, bez tłuszczu (zdrowsza); mrożenie, natłuszczone dłonie i wariant z kaszą manną (15 min pęcznienia) jako wskazówki. Nie przejęte: więcej cukru i oleju.
- *Założenie Claude:* wartości odżywcze liczone dla 40 g mąki (30 + 10 do obtaczania); wersja z piekarnika tylko w zdrowszym pliku, jako podsekcja jak w omlecie.
- **Obraz:** Antoine Vollon, „Martwa natura z serem” („Still Life with Cheese”, prawdopodobnie koniec lat 70. XIX w.), Metropolitan Museum of Art, CC0 (sprawdzone w API Commons) – https://commons.wikimedia.org/wiki/File:Still_Life_with_Cheese_MET_DT1989.jpg. Wybór użytkownika z 4. Odrzucone: Clara Peeters, „Martwa natura z serami, migdałami i preclami” (ok. 1615, PD), Floris van Dijck, „Martwa natura z serami” (ok. 1615, PD), Adriaan de Lelie, „Kobieta smażąca placki” (PD). Krawędź płótna przycięta, kadr 4:3 z dolnej części (ser, misa z mlekiem, pomidory).

## 2026-12-14 – poprawki z oceny projektu (`/ocena-projektu`)

Wszystkie rekomendacje przyjęte przez użytkownika („wszystko ok”).

- **Chleb: dwa stosy po 3 paski krojone co 4 cm jako główny sposób** (20 kawałków, zgodnie z metryczką i porcjami). Zmienia wpis z 2026-12-12 („stosy po 3 paski jako alternatywa”) – nowy powód: krok 5 dawał 8 kawałków przy 20 w metryczce. Odrzucone: zostawić 8 stosików i przeliczyć porcje.
- **Naleśniki: ok. 20 sztuk** (ok. 1,3 l ciasta po ¼ szklanki), smażenie ok. 30 min. Odrzucone: ⅓ szklanki na naleśnik.
- **Linie z „+” (np. „600 g mąki + trochę do podsypania”) przeliczają się w przepisie** – część przed „+”, jak na liście zakupów; dodatek po „+” zostaje.
- **Odhaczenia zapisane bez daty** dostają datę pierwszego wczytania i wygasają po zwykłych 12 h. Format danych bez zmian.
- **Bramka sprawdza też `README.md`, `SKLADNIKI.md` i foldery kategorii** (ze spisu w README, jak testy), bo testy je czytają.
- **Źródła:** link tylko, gdy oryginał pewnie odnaleziony – curry (Kwestia Smaku) i serniczki (PrzyslijPrzepis.pl). Naleśniki bez linku (najbliższy przepis Kwestii Smaku nie ma oleju kokosowego), omlet i placki ze zrzutów bez nazwy strony.
- **Słownik zakupów:** nieużywane wpisy (Chleb, Pierś z kurczaka, Boczek, Groszek mrożony) zostają na przyszłe przepisy.
- Test spisu README na stałym przykładzie – nowy przepis nie wymaga zmian w testach (zgodność spisu z plikami sprawdza test prawdziwych przepisów).
- *Założenie Claude:* placki – „2 łyżeczki oleju rzepakowego *(do smażenia; może być masło klarowane)*”; ilości w krokach pisane wprost w zdaniu (strona ich nie przelicza, pokazuje „Ilości w krokach są na N porcji”).

## 2026-12-14 – testy głównych ścieżek na udawanej przeglądarce

- **happy-dom 21.0.4** (MIT, autor ze Szwecji, 7 zależności na licencjach MIT i BSD) jako narzędzie testów. Wybór użytkownika. Odrzucone: jsdom (nie obsługuje okien `dialog` minutnika), same scenariusze w panelu podglądu (ręczne, poza bramką). Prawdziwa przeglądarka bez okna (np. Playwright) nie działa w sandboxie.
- Testy wczytują prawdziwe `index.html`, skrypty i przepisy z dysku przez „wirtualny serwer” happy-dom – bez podmieniania kodu strony. 5 ścieżek: start (filtr, szukanie), porcje w przepisie, lista zakupów, alarm minutnika, złe adresy. Wygląd, dotyk i dźwięk zostają do podglądu i telefonu.
- *Założenie Claude:* włączone wykonywanie skryptów w happy-dom z wyciszonym ostrzeżeniem – wykonywany jest tylko kod strony z folderu projektu.

## 2026-12-15 – alarm minutnika przy zgaszonym ekranie

- **Błąd z telefonu:** Android, Firefox i jego odmiany – po zgaszeniu ekranu przyciskiem alarm dzwonił dopiero po zapaleniu; Brave działał. Przyczyna: Firefox usypia stronę, więc odliczanie w stronie staje.
- **Wybór użytkownika: dzwonek zaplanowany z góry** w silniku dźwięku przeglądarki (Web Audio, bez biblioteki): przy starcie minutnika sygnały na godzinę końca, co 2 s przez 5 minut, plus cicha pętla, żeby silnik nie zasnął. Plan od nowa po każdej zmianie (start, +1, ok, +5 min, usunięcie); gdy nic nie liczy – cisza i uśpienie. Okienko i wibracja jak dotąd, po zapaleniu ekranu; wtedy okienko przejmuje dzwonienie. Odrzucone: sama cicha pętla (mniej pewna), tylko napis o ograniczeniu.
- Działanie przy zgaszonym ekranie do sprawdzenia na telefonie; możliwy odtwarzacz na ekranie blokady.
- *Założenie Claude:* po przeładowaniu strony z liczącym minutnikiem dzwonek ożywa dopiero po dotknięciu („+1”, „+5 min”, nowy minutnik), bo przeglądarki włączają dźwięk tylko po geście.

## 2026-12-15 – nowy wygląd okna minutnika (makiety)

- **Wybór użytkownika: kierunek A „Tarcza”** (makiety z `docs/design/BRIEF-MINUTNIK.md`): najbliższy koniec w dużym kółku postępu z dużymi cyframi, nazwą i pauzą w środku; „+1 min” i „usuń” pod kółkiem; pozostałe minutniki jako małe pozycje „dalej” z kółkiem (dotknięcie przenosi na tarczę); gotowe czasy 5–30 min startują jednym dotknięciem. Odrzucone: B „Kafelki” (równorzędna siatka, mniejsze cyfry), C „Minutnik w kroku” (licznik w tekście przepisu).
- **Uwagi użytkownika do A:** mniej podpowiedzi, same nazwy („nowy” zamiast „nowy minutnik · dotknij czasu, liczy od razu”, „dalej”, bez „własna liczba minut”). **Alarm z połączenia B i C:** cały ekran w kolorze akcentu z pulsującym obrzeżem, duże „ok” i „+5 min” na środku, bez napisu o dzwonieniu, na dole „dalej liczą” z kółkami.
- **Bez pauzy** (wybór użytkownika przed wdrożeniem; zostaje decyzja z 2026-12-13). Odrzucone: pauza z polem „wstrzymany, zostało X” w zapisie.
- **Zapis minutnika dostaje pełną długość** (do kółka postępu): „+1” wydłuża ją o minutę, „+5 min” w alarmie liczy nowe 5 minut. Stare zapisy bez niej dalej się wczytują – kółko liczy wtedy od chwili wczytania.

## 2026-12-15 – wycofany dzwonek z planu; licznik po czasie; płynne kółko

- **Z telefonu:** Firefox na Androidzie nie dzwonił w tle mimo dzwonka planowanego z góry (także po przełączeniu aplikacji) – usypia też silnik dźwięku strony. Brave dzwonił przy zgaszonym ekranie, ale cicha pętla ściszała i podgłaśniała muzykę użytkownika.
- **Wybór użytkownika: dzwonek planowany z góry wycofany** (zmienia decyzję „alarm minutnika przy zgaszonym ekranie” z tego dnia). W Firefoksie na Androidzie przy starcie minutnika napis: „Firefox zadzwoni tylko przy otwartej stronie” (5 s). Odrzucone: zwykły odtwarzacz dźwięku w tle (niepewny, zatrzymałby muzykę i pokazał odtwarzacz na ekranie blokady).
- **Alarm liczy dalej po końcu:** duże „+2:13” pod tytułem, co sekundę – po odblokowaniu telefonu widać, kiedy minutnik się skończył.
- **Kółko postępu przesuwane w każdej klatce** zamiast przejścia co sekundę (odliczanie co sekundę nie trafia równo i ruch szarpał). Przy wyłączonym ruchu w systemie – przeskok co sekundę. Tylko przy otwartym oknie albo alarmie.

## 2026-12-15 – okno minutnika bez „dalej”, zmiana nazwy, dźwięk w Brave

- **Bez napisu „dalej”** nad pozostałymi minutnikami (wybór użytkownika: widać, że to inne minutniki); zostaje odstęp. *Założenie Claude:* odstęp zamiast linii; „dalej liczą” w alarmie bez zmian.
- **Zmiana nazwy w dużym kółku** (prośba użytkownika): dotknięcie nazwy zamienia ją w pole; Enter albo wyjście z pola zapisuje, Escape porzuca, pusta nazwa nic nie zmienia. *Założenie Claude:* nazwa podkreślona kropkami jako znak, że da się ją dotknąć; najwyżej 40 znaków. Zapis bez zmian formatu (pole `nazwa` już było).
- **Z telefonu (Brave):** muzyka ściszała się przy starcie minutnika i na przemian ściszała i wracała przy alarmie; Firefox dzwoni dopiero po odblokowaniu (jak zapowiada napis).
- *Założenie Claude:* przyczyna to przejmowanie dźwięku przez Androida przy każdym odtworzeniu. Ciche odtworzenie przy starcie zostaje tylko na iPhonie i iPadzie (Safari bez niego nie zagra alarmu); Android i komputer grają alarm po wcześniejszym dotknięciu strony. Alarm gra jednym odtwarzaniem w pętli: `alarm.mp3` dopełniony ciszą do 2 s (rytm „bip co 2 s” bez zmian, ten sam dźwięk CC0 ze źródła z 2026-12-13), więc muzyka cichnie raz na cały alarm. Do sprawdzenia na telefonie.
- **Tylko Android na razie** (użytkownik, 2026-12-15): ciche odtworzenie przy starcie dla iPhone'a usunięte – strona nic nie odtwarza przy starcie minutnika. Na iPhonie alarm może nie zagrać bez dotknięcia; poza zakresem. Zachowanie dźwięku w udawanych Brave i Firefoksie sprawdza `testy/dzwiek-telefonu.test.js`.

## 2026-12-15 – dzwonek z planu wraca, z niesłyszalnym szumem (sprawdzone na telefonie przez adb)

- **Próby na telefonie użytkownika (Brave, Android, adb + dziennik `dumpsys audio`):** bez niczego grającego Brave wstrzymuje stronę przy zgaszonym ekranie – alarm dopiero po odblokowaniu. Zwykły element dźwięku przy każdym odtworzeniu prosi Androida o ściszenie innych (stąd skakanie muzyki co bip). Silnik dźwięku (Web Audio) o ściszenie nie prosi; po 30 s cyfrowej ciszy Brave go wyłącza, z pętlą niesłyszalnego szumu (ok. −80 dB) pracuje dalej i strona żyje.
- **Wybór użytkownika (po próbie):** w Brave dopóki coś liczy, gra niesłyszalny szum; bipy zaplanowane z góry w silniku dźwięku; na końcu alarm z elementem dźwięku w pętli – muzyka cichnie raz, na cały alarm. Sprawdzone: bipy przy zgaszonym ekranie, muzyka nieściszana podczas liczenia, jedno stałe ściszenie przy alarmie. Firefox na Androidzie bez dzwonka z planu (usypia silnik), z napisem przy starcie.
- Odrzucone: sama cyfrowa cisza (silnik gaśnie po 30 s), ciche odtworzenie elementu przy starcie (ścisza muzykę na starcie).

## 2026-12-15 – przegląd otwartych spraw

- **Warianty na liście zakupów** (wybór użytkownika: „robię z jabłkiem, to nie kupię banana”; zmienia *założenie Claude* z 2026-12-13, że na liście jest tylko wersja bananowa): grupa składników `### Wariant …` w sekcji Składniki to wariant do wyboru, reszta to baza. Na kafelku przepisu na liście zakupów pigułki wariantów (jak „Zwykła / Zdrowsza”); lista ma bazę i wybrany wariant, bez wyboru – pierwszy. Zapis listy dostaje pole `wariant` tylko przy wybranym; stare zapisy wczytują się bez zmian. Odrzucone: osobne grupy wszystkich wariantów na liście do ręcznego odhaczania.
- *Założenie Claude:* placki – banan przeniesiony z bazy do „Wariant bananowy” i „Wariant kakaowy”; pół banana w wariancie jabłkowym zostaje tylko w tekście (opcja, nie na liście); jabłko w gramach (180 g). Nowe wpisy słownika: Jabłka 🍎, Mąka orkiszowa 🌾. „Jeden duży omlet” bez własnych składników, więc bez pigułki.
- **Drożdże 🟨** (wybór użytkownika; świeże i suszone) zamiast 🥄 – ogólnej ikony składnika bez pasującego emoji (zasada słownika; ta sama co dla składnika spoza słownika). Pozostałe 🥄 (cukry, przyprawy, proszek do pieczenia) bez zmian. Odrzucone: 🧩 (wygląda jak puzzel), 🫙 słoik, 🍞 (ma go chleb).
- **Minutnik kończący się w trakcie alarmu innego** (wypytanie, wybory użytkownika): jego kafelek pod alarmem zostaje w miejscu, w kolorach „ok” i liczy „+m:ss” od swojego końca (było: „0:00” do „ok”). Po „ok” / „+5 min” od razu alarm tego minutnika, jak dotąd. Bez osobnego dźwięku (alarm już gra). Odrzucone: napis „koniec”, znikanie kafelka, przeniesienie na górę pod „też gotowe”, jedno „ok” na wszystkie.
- **Źródła przepisów** (użytkownik): Claude nie pyta o brakujące linki do źródeł (naleśniki, omlet, placki); zmianę źródła proponuje użytkownik.
- **Bez własnych zdjęć** (użytkownik): tylko tematyczne obrazy z domeny publicznej, jak dotąd. Zamyka sprawę „podmienić na własne zdjęcie”.
- **Zdjęcie omletu zostaje** (598 px, użytkownik): bez szukania większego.
- **Alarm bez napisu „dalej liczą”** (użytkownik, jak w oknie minutnika); kafelki oddziela dotychczasowa cienka linia. Skończone przed otwarciem alarmu (inne niż ten, który dzwoni) też są kafelkami „+m:ss”.

## 2026-12-16 – aktualizacja z centrali 7ce0c3c → c69a011

- Edytor centrali naniósł sam: skille `/aktualizuj-projekt` i `/sprawdz-izolacje`, `narzedzia/README.md`, `narzedzia/package.json` (ten sam co nasz z 2026-12-13).
- Bramka przed commitem: dopisany gitleaks, gdy jest w systemie (jest). Ustawienia projektu (`npm run verify`, komplet plików) bez zmian.
- `CLAUDE.md` ze wzoru: drobiazgi i sprawdzenia z zadania przed raportem; po skończonym zadaniu zalecana nowa sesja; `cel: projekt` w propozycjach; podagent tylko do dużego problemu, domyślnie Sonnet (dotąd każdy problem, Opus); nowa zasada „Pisanie kodu”; wyjątek w ustawieniach jako propozycja „Wgraj do projektu”.
- „Zaproponuj w porę”: `/szkic` przed `/prototyp` ze wzoru, dopiski projektu zostają.
- **Panel podglądu: bez `autoPort`, port 8123 zostaje** (użytkownik). Powód: na stałym porcie opiera się `adb reverse` przy przeglądzie na telefonie. Z zasady wzoru wzięte tylko „najpierw `preview_list`” – dopisane do pułapki o podglądzie. Odrzucone: zasada w całości, pominięcie.
- Pominięte: zasada wzoru o sprawdzaniu przed telefonem (projekt ma własną, dokładniejszą w „Ten projekt”); „Dopóki Ten projekt nie jest uzupełniony” (jest).

## 2026-12-16 – omlet cesarski (Kaiserschmarrn)

- **Źródło:** [Kwestia Smaku, „Kaiserschmarrn – omlet cesarski”](https://www.kwestiasmaku.com/przepis/kaiserschmarrn-omlet-cesarski). Porównanie z austria.info, Salzburgerland, Winiary, Figlmüller, ORF i Smitten Kitchen.
- **Przyjęte zmiany** (użytkownik: wszystkie z raportu, cukier ograniczony): cukier do piany i karmel z masłem na koniec, skórka z ½ cytryny, rodzynki na wierzch zamiast do masy, 10 min odpoczynku masy, rwanie przy lekko wilgotnym wierzchu (kremowe środki), gramatury zamiast szklanek, zdrowsza wersja (połowa mąki orkiszowej pełnoziarnistej, 15 g masła, bez karmelu i pudru, z prażonymi jabłkami).
- **Cukier najwyżej 5× tyle co w oryginale** (użytkownik). *Założenie Claude:* liczy się cukier w cieście i w karmelu, bez pudru do posypania: oryginał ma ok. 4 g (łyżeczka cukru wanilinowego), więc razem 20 g – 4 g wanilinowego + 8 g do piany + 8 g do karmelu. Odrzucone: 12 g do piany + 12 g do karmelu (ok. 8× oryginału).
- *Założenie Claude:* ocieplanie jajek w ciepłej wodzie z oryginału zostaje; wersja z piekarnika tylko jako wskazówka dla 4 osób. Nowe wpisy słownika: Rodzynki 🍇, Powidła śliwkowe 🫙, Rum 🥃.
- **Obraz** (wybór użytkownika z trzech): Hans Francken (przypisywany), „Zimowa martwa natura z naleśnikami”, ok. 1600, domena publiczna – https://commons.wikimedia.org/wiki/File:Hans_Francken_-_christoforos-winter-still-life-with-pancakes_KMSKB.jpg (kadr 960×720). Odrzucone: Anton Hartinger, śliwki i brzoskwinie (1848); Emilie Preyer, śliwki i morele; Gerard Dou, „Pancake Baker” (tylko 497 px).
- **Skill `/przepis`** (użytkownik): najpierw ustalić źródło przepisu i przeczytać oryginał z komentarzami, wyszukiwarką strony źródła, bez zgadywania adresu.

## 2026-12-16 – zapis ilości składników

- **Reguła** (wybór użytkownika): od 15 g najpierw g albo ml, łyżki i szklanki w nawiasie; poniżej 15 g najpierw łyżeczki i łyżki, gramy w nawiasie; przyprawy same łyżeczki; sztuki i puszki bez zmian. W skillu `/przepis` i w `SZABLON.md`; wszystkie przepisy poprawione (naleśniki także w krokach). Odrzucone: zawsze najpierw gramy; reguła tylko dla nowych przepisów.
- *Założenie Claude:* nawiasy z ilościami zawsze kursywą `*( … )*`; sól w chlebie (zakres łyżeczek z podziałem) bez gramów.

## 2026-12-16 – pancakes na maślance

- **Źródło:** zrzut z wyszukiwarki Google sprzed ok. 5 lat; to wariant „Oryginalne amerykańskie” (IHOP) z [Kwestii Smaku, „Pancakes”](https://www.kwestiasmaku.com/dania_dla_dwojga/pancakes/pancakes.html). Pod przepisem tylko 5 opinii (wszystkie dobre), bez komentarzy. Porównanie z Eglos, Wypiekami Beaty, wariantem na mleku z Kwestii Smaku, King Arthur, Joy of Baking i RecipeTin Eats (Sally's Baking Addiction, Brown Eyed Baker, The Kitchn – blokada pobierania).
- **Przyjęte zmiany** (użytkownik: wszystkie z raportu, 1–6): gramy zamiast szklanek; ½ łyżeczki sody i 1½ płaskiej łyżeczki proszku zamiast 1 łyżeczki sody i czubatej łyżeczki proszku (posmak sody, sód); mieszanie suchych i mokrych osobno, krótko, z grudkami, zamiast blendera, 10 min odpoczynku; opis smażenia (60 ml ciasta, oznaki do obracania, piekarnik 80°C); wanilia opcjonalnie; zdrowsza wersja (połowa mąki razowej, 15 g cukru, 30 ml oleju, owoce z jogurtem zamiast syropu).
- **Kefir zamiast maślanki:** odrzucony (użytkownik) – nie jest zdrowszy: probiotyki giną przy smażeniu, kefir 2% ma trochę więcej tłuszczu.
- *Założenie Claude:* szklanka mąki ok. 160 g, ¼ szklanki cukru pudru ok. 35 g; oleju w cieście 55 ml (zamiast pełnej ¼ szklanki, 62 ml). Nowe wpisy słownika: Maślanka 🥛, Soda oczyszczona 🥄, Ekstrakt waniliowy 🥄.
- **Obraz** (wybór użytkownika z czterech): Gabriel Metsu, „Smażenie naleśników” („The Pancake Baker”, ok. 1655–1658), Gemäldegalerie Berlin, domena publiczna (sprawdzone w API Commons) – https://commons.wikimedia.org/wiki/File:Gabriel_Metsu_-_The_Pancake_Baker_-_Gem%C3%A4ldegalerie_Berlin.jpg (kadr 960×720 z dolnej części). Odrzucone: Eastman Johnson, „Sugaring Off” (bez placków, 1024 px); Hieronymus Francken II, martwa natura z naleśnikami (podobna do obrazu omletu cesarskiego); Jan Miense Molenaer, „De pannenkoekenbakster” (ciemna).

## 2026-12-20 – aktualizacja z centrali c69a011 → 865477c

- Edytor centrali naniósł sam: skille `/aktualizuj-projekt` (nowa sesja przy długiej rozmowie, odkładanie samych drobnych zmian) i `/nowy-projekt`.
- `CLAUDE.md` ze wzoru: do trzech pytań na karcie przy wypytaniu; `/komendy-po-jednej` w „Zaproponuj w porę” (dopiski projektu zostają); `zbuduj`, `narzedzia/` i `.githooks/` to pliki projektu – zmiany Edit/Write za zgodą w oknie, nie propozycją do centrali.
- Ustawienia: propozycja `.claude/do-centrali/aktualizacja-ustawien.md` – lista `allow` z narzędziami podglądu i artefaktów tylko do odczytu; wgrywa użytkownik.
- Pominięte: zasada o poziomie kontenera (projekt nie działa w kontenerze); zasada o `autoPort` z wyjątkiem dla stałego portu (projekt ma ją po swojemu w pułapce o podglądzie, port 8123 dla `adb reverse`).

## 2026-12-20 – przegląd na telefonie; fokus nazwy minutnika kolorem

- Przegląd przez adb (Brave, Android): pigułki wariantów na liście zakupów (zmiana wariantu podmienia składniki), przyklejony pasek, okno alarmu z „+m:ss”, „+5 min”, okno minutnika, zmiana nazwy z klawiaturą Androida – działają.
- Usterka: po ✓ na klawiaturze wokół nazwy w kole zostawała prostokątna ramka fokusu, wystająca poza koło na pierścień.
- Wybór użytkownika: fokus nazwy pokazuje kolor akcentu, bez ramki. Zasada: elementy w kole nie mogą się stykać (ramka z pierścieniem, ramka z literami i kropkowanym podkreśleniem).
- Odrzucone: zaokrąglona ramka przy tekście – najdłuższa nazwa (dwa pełne rzędy) wypełnia cięciwę, więc każda ramka dotyka liter albo pierścienia; węższa nazwa z ramką – mniej znaków w rzędzie i przeróbka przycinania.

## 2026-12-21 – pomiar wydajności minutnika na telefonie (Brave, Android)

- **Ekran włączony, telefon na USB, jeden minutnik 10 min liczy** (`top`, 2 odczyty po 10 s; 100% = jeden z ośmiu rdzeni): okno zamknięte ok. 28% (karta strony ok. 17%, aplikacja Brave ok. 5%, grafika ok. 3,5%, dźwięk ok. 3%); okno otwarte ok. 100% (karta ok. 45%, grafika Brave ok. 27%, `surfaceflinger` ok. 15%, aplikacja ok. 6%, dźwięk ok. 3,5%, kompozytor ekranu ok. 3%). Poprzedni pomiar (2026-12-15) dawał ok. 56% przy zamkniętym oknie, ale z dodatkową, zbędną kartą.
- **Przyczyna kosztu okna:** kółko przesuwane w każdej klatce (`requestAnimationFrame`, `plynneKola` w `strona/minutnik-ekran.js`), na ekranie ok. 120 Hz. Gdy okno jest zamknięte, strona liczy tylko co sekundę.
- **Bateria (przy zgaszonym ekranie):** wczorajszy pomiar użytkownika (od 2026-12-20 20:54, statystyki od 19:45) dał dla Brave 125 mAh z 1951 mAh całego telefonu, z tego 101 mAh za 1 h 32 min usługi pierwszoplanowej (dźwięk). Liczba jest górną granicą: część czasu okno dodawania minutnika było otwarte, a w statystykach są też wcześniejsze próby dźwięku. Czystego pomiaru z odłączonym USB nie ma.
- **Wybór użytkownika:** zostaje płynne kółko, ale bez pracy w każdej klatce. *Założenie Claude* co do sposobu: zamiast jednej animacji przeglądarki (odciąża skrypt, ale rysowanie łuku zostaje w każdej klatce) łuk jest zapisywany tylko, gdy przesunął się o ok. 0,8 px (stała `NAJMNIEJSZY_RUCH_LUKU`); dla minutnika 10-minutowego to kilka przerysowań na sekundę zamiast ok. 120, dla krótkich nadal każda klatka. Odrzucone: kółko co sekundę (ruch skokami), zostawienie bez zmian.
- **Pomiar po zmianie (2026-12-21, ten sam układ, minutnik 15 min, pamięć Brave wyczyszczona, serwer potwierdził pobranie nowych plików):** okno zamknięte ok. 30% (bez zmian), okno otwarte ok. 66% (było ok. 100%): karta strony ok. 34% (było 45%), grafika Brave ok. 9,5% (27%), `surfaceflinger` ok. 11% (15%). Koszt otwartego okna ponad zamknięte spadł z ok. 70 do ok. 36 punktów, czyli o połowę, ale nie zniknął. Przyczyna reszty nieustalona (przy 15 min łuk przerysowuje się ok. 2 razy na sekundę, więc to nie sam łuk); podejrzenia: pętla `requestAnimationFrame` wymusza pełne klatki, przebudowa okna co sekundę, okno modalne nad stroną. Do ustalenia profilem (zdalne narzędzia Brave) albo próbą bez pętli klatek.
- **Wybór użytkownika (2026-12-21):** zostawić jak jest. Powód: koszt jest tylko przy otwartym oknie, a przy gotowaniu okno jest zwykle zamknięte (ok. 30%). Odrzucone: dalsze szukanie przyczyny, kółko co sekundę. Temat zamknięty; wracamy do niego, gdy baterię albo grzanie telefonu użytkownik zauważy w kuchni.
- Uwaga do pomiarów: `adb` z potokiem (`|`) idzie w piaskownicy i „nie widzi” telefonu (`no devices/emulators found`); komendy dawać samodzielnie.

## 2026-12-21 – pomysły z zewnętrznego promptu

- Użytkownik przyniósł prompt z czterema funkcjami (składniki jako dane, spiżarnia, notatki i warianty, eksport) od agenta, który nie znał projektu. Prompt zakładał bazę danych, serwer i konta.
- **Do zrobienia od razu** (użytkownik): kakao w słowniku i zasada, że słowo po „bez” nie decyduje o składniku („kakao bez cukru” trafiało na listę jako cukier); oznaczenie składników opcjonalnych na liście zakupów; dopisek, z którego przepisu jest składnik, gdy na liście jest kilka przepisów.
- **Potem** (użytkownik: tak): krótka lista zmian w składnikach pod przełącznikiem „Zwykła / Zdrowsza”, najpierw szkic wyglądu.
- **Czeka** (użytkownik): „Ugotowałem” z historią gotowania. Powód: zapis tylko w telefonie, a z notatek prawie nie korzystamy (1 z 17 plików).
- **„Co ugotuję z tego, co mam”** bez prowadzenia spiżarni: wracamy przy ok. 25–30 przepisach (użytkownik: ok). Powód: przy 9 wystarcza szukanie.
- *Założenie Claude* (przedstawione użytkownikowi, bez sprzeciwu): pominięte baza danych, konta, głosy, kody kreskowe, daty ważności, kopie zip, Cooklang, LLM w aplikacji (wymagają serwera albo stałego wpisywania, a korzysta jedna osoba) oraz połówki sztuk i przeliczanie na gramy (odrzucone już 2026-12-11).

## 2026-12-21 – składniki jako dane

- **Bez przebudowy** (ocena Claude, przedstawiona użytkownikowi): strona już rozbija linię na ilość, zakres, jednostkę, nazwę, dopisek i grupę. Problemem są ciche pomyłki, więc poprawiamy je i dokładamy testy.
- **Do zrobienia teraz** (użytkownik):
  - **Strażnik słownika:** nieznane słowo obok frazy ze słownika zatrzymuje commit, zwykłe określenia („letniej”, „miękkiego”) są na liście dozwolonych. Powód: dziś „mleka migdałowego” trafiłoby na listę jako „Mleko”, a „makaronu jajecznego” jako „Jajka”, i test by przeszedł.
  - **Błędy przy zmianie porcji:** nieprzeliczony nawias w liniach z „+” (sól w zdrowszym chlebie) i odmiana w nawiasach („2 duży”, „1 płaskie łyżki”).
  - **Szklanki zaokrąglane także do ⅓ i ⅔.** Zmienia wpis z 2026-12-13 (szklanki do ¼). Powód: połowa z „⅔ szklanki” dawała „¼ szklanki” zamiast „⅓”.
  - **Test zapisu ilości:** nie przepuszcza „1/2”, „pół”, „półtora”, „dag”. Odrzucone: nauczenie strony tych form (szablon ich nie używa).
- **Później** (użytkownik): sprawdzanie kalorii sumą składników. Wymaga wartości odżywczych dla ok. 60 pozycji słownika oraz wag sztuk i łyżek.
- *Założenie Claude* (przedstawione użytkownikowi, bez sprzeciwu): pominięte hierarchia produktów (przydaje się dopiero ze spiżarnią), gęstości, edytor składników i LLM (przepisy zapisuje `/przepis`).

## 2026-12-21 – składniki i lista zakupów: wykonanie

- Zrobione wszystkie punkty „od razu” z dwóch wpisów powyżej (słownik ze strażnikiem, porcje, szklanki, test zapisu, „opcjonalnie”, z którego przepisu).
- *Założenia Claude:*
  - Kakao: 🥄, dział z mąką i cukrem, nie „zwykle w domu”.
  - Zwykłe określenia („letniej”, „miękkiego”) są na liście `ZWYKLE_OKRESLENIA` w `testy/slownik.test.js`, bo potrzebuje ich tylko test; zasada opisana w `SKLADNIKI.md`.
  - Szklanki przy remisie (1⅛) w górę, jak dotąd.
  - Przymiotniki w ilościach („duży”, „średni”, „płaski”) odmieniane według rodzaju rzeczownika, także sam przymiotnik w nawiasie („2 łyżeczki proszku (płaskie)”). Nowy przymiotnik po liczbie zatrzyma test.
  - „opcjonalnie” stoi po ilości („30 ml · opcjonalnie”), tytuły przepisów pod nazwą, tym samym małym tekstem co ilość, bez dopisku w nawiasie („Omlet cesarski”). Pokazujemy wszystkie tytuły, także przy kilku liniach tekstu.
- Test porcji, który zapisywał stary błąd (nawias po „+” bez przeliczenia przy soli w chlebie), zmieniony zgodnie z decyzją użytkownika o poprawce.

## 2026-12-21 – „Co się zmienia” w zdrowszej wersji

- **Wybór użytkownika:** wariant A ze szkicu – zwinięta linia pod przełącznikiem „Zwykła / Zdrowsza”, w obu wersjach, lista po dotknięciu. Powód: ekran zostaje krótki. Odrzucone: lista zawsze widoczna w grupach (składniki niżej przy każdym otwarciu), dopiski przy składnikach (nie widać całości ani tego, co wypadło).

```
[ Zwykła ] [●Zdrowsza ]
▾ Co się zmienia: 6 składników
  + ciecierzyca        1 puszka
  + szpinak            100 g
  mleko kokosowe       → light
  sól                  1 → ½ łyżeczki
  orzechy nerkowca     70 → 40 g
  ryż                  → brązowy
```

- *Założenia Claude:*
  - Listę liczy strona z obu plików przepisu i słownika składników; w przepisach nic się nie dopisuje. Kierunek zawsze „zwykła → zdrowsza”.
  - Kolejność: nowe („+”), zmienione, usunięte („−”). Nazwy ze słownika, jak na liście zakupów.
  - Ilości idą za wybraną liczbą porcji. Przy różnych miarach (łyżka i łyżeczka) porównanie w mierze, którą mają obie wersje, zwykle w gramach z nawiasu.
  - Ten sam rodzaj produktu (pierwsze słowo nazwy: „Olej kokosowy”, „Olej rzepakowy”) to jedna zamiana, a nie „odpada” i „dochodzi”.
  - Różnice w samych uwagach są pomijane (np. „mleka 2%”, dodatkowa łyżka soku z tej samej połówki cytryny).
  - Otwarta lista zostaje otwarta przy przełączaniu wersji, do odświeżenia strony.

## 2026-12-26 – aktualizacja z centrali 865477c → 6a03f32

- Aktualizacja z centrali 865477c → 6a03f32 (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: zasada o przekazaniu po sesji bez commita, blok JSON w propozycjach ustawień, „elementy się nie stykają”, narzędzia z katalogu domowego (Claude Code pomija `allowRead` pod `~/`).

## 2026-12-26 – ✕ w polach i bip przy starcie minutnika

- **✕ do czyszczenia** (użytkownik): w szukaniu i w „Dopisz” na liście zakupów, tylko przy wpisanym tekście. *Założenia Claude:* wygląd jak ✕ przy przepisie na liście zakupów, kursor zostaje w polu, ✕ przeglądarki w szukaniu ukryty.
- **Alarm przy wyciszonych multimediach:** strona nie może odczytać ani zmienić głośności telefonu, a wibruje tylko, gdy jest widoczna. **Wybór użytkownika:** krótki bip przy starcie każdego minutnika (ten sam dźwięk co alarm) i napis w oknie minutnika „Alarm gra głośnością multimediów”. Powód: od razu słychać, czy alarm będzie głośny. Powiadomienie systemowe (własna głośność i wibracja, wymaga zgody i próby na telefonie) – wrócić, jeśli mimo bipu alarm zostanie przegapiony.
- *Założenia Claude:* bip gra silnik dźwięku, więc według prób z 2026-12-15 nie powinien ściszać muzyki; „+1” i „+5 min” bez bipu; napis tylko na Androidzie; bip także w Firefoksie, który dalej dzwoni tylko przy otwartej stronie.
- **„Sprawdź w domu”** zostaje według znacznika w `SKLADNIKI.md`; listę 15 składników może poprawić użytkownik.

## 2026-12-26 – alarm minutnika w tle: próby na telefonie (Android 17, Brave)

- **Android 17 wycisza stronę w tle.** Gdy Brave nie jest na wierzchu, po ok. 5 s jego dźwięk milknie, a po ok. 90 s przy zgaszonym ekranie cała przeglądarka jest zamrażana. Dzwonek planowany z góry z niesłyszalnym szumem (2026-12-15) już więc nie wystarcza. Na wierzchu minutnik i alarm działają. Opis: <https://developer.android.com/about/versions/17/changes/bg-audio>.
- **Wibracja przy dotyku w telefonie zostaje wyłączona** (użytkownik), więc wibracja wysyłana przez stronę nie działa; Android liczy ją jako dotyk.
- **Powiadomienie systemowe wysyłane przez stronę** (wybór użytkownika do próby): 30 s w tle – przyszło o czasie, z wibracją; 10 min przy zgaszonym ekranie – nie przyszło. **Odrzucone** jako samodzielne rozwiązanie. Powód: zamrożona strona nie ma jak go wysłać.
- **Powiadomienie zlecane serwerowi ntfy** (wybór użytkownika do próby; otwarta aplikacja, licencja Apache 2.0): publiczny serwer ntfy.sh odrzuca zlecenia ze stron internetowych (sprawdzone w podglądzie, zgodnie z dokumentacją <https://docs.ntfy.sh/publish/>). **Odrzucone**, chyba że powstanie własny serwer; strona na GitHub Pages go nie ma.
- **Otwarte:** próba zwykłego odtwarzacza przez cały czas liczenia (może zapobiec zamrożeniu, ale ścisza albo zatrzymuje muzykę i pokazuje odtwarzacz na ekranie blokady) albo napis przy starcie „alarm zadzwoni tylko przy otwartej stronie”, jak w Firefoksie. Kod strony na razie bez zmian.

## 2026-12-27 – aktualizacja z centrali 805c8bf → 1f46bdb

- Aktualizacja z centrali 805c8bf → 1f46bdb (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: krótka instrukcja użycia w raporcie, gdy narzędzie jest gotowe; wynik komendy uruchamianej przez użytkownika agent czyta z pliku.

## 2026-12-27 – aktualizacja z centrali 1f46bdb → 72aa629

- Aktualizacja z centrali 1f46bdb → 72aa629 (naniesiona z sesji centrali na prośbę użytkownika). Naniesione w `CLAUDE.md`: po „dalej” agent zaczyna ustalony krok bez osobnego „ok”.

## 2026-12-27 – kasza manna na mleku

- **Źródło:** zrzut ekranu od użytkownika; oryginał to „Kasza manna na mleku” z nieistniejącego już Allrecipes.pl (autorka: Jola), odczytany z kopii w archiwum internetowym. Porównanie: Ania Gotuje, Moje Wypieki, Mała Porcja, Offbeat Budapest (Węgry), North Wild Kitchen (Norwegia), Wikibooks (Niemcy).
- **Przyjęte zmiany** (użytkownik): 110 g kaszy zamiast 10 czubatych łyżek (ok. 150–200 g, bardzo gęsta); cukier z wanilią zamiast części cukru; gotowanie na małym ogniu z oznaką gotowości; dodatki z ilością; płukanie talerzy tylko przy podaniu na zimno; zdrowsza wersja z kaszą razową i malinami.
- **Masło** (użytkownik): opcjonalne, nie wliczone do wartości odżywczych.
- *Założenia Claude:* sok malinowy opcjonalny, zamiast cukru z cynamonem; maliny w zdrowszej wersji podgrzane, żeby puściły sok; na liście zakupów „Kasza manna razowa” to osobna pozycja.
- **Obraz** (wybór użytkownika z czterech): William Hemsley, „Porridge” (najpóźniej 1893, domena publiczna), kadr poziomy: <https://commons.wikimedia.org/wiki/File:William_Hemsley_Porridge.jpg>. Odrzucone: Bouguereau, Metsu, Jordaens.

## 2026-12-27 – zupa massaman z tofu

- **Źródło:** zrzut ekranu od użytkownika, oryginału nie znaleziono. Porównanie: Rudzielec w kuchni, Adonai.pl, PrzyslijPrzepis.pl, Hot Thai Kitchen, Taste Better From Scratch, Well Plated, RecipeTin Eats.
- **Przyjęte zmiany** (użytkownik): mniej słonego sosu i limonki (½, reszta do smaku), podsmażona cebula, dokładne ilości warzyw, wody i przypraw, cynamon w korze i anyż, przyprawy do wersji z czerwoną pastą curry, zdrowsza wersja (lekkie mleko kokosowe, fasolka, szpinak, mniej oleju, cukru i masła orzechowego).
- **Wersja wege zamiast kurczaka** (użytkownik): tofu w obu wersjach.
- **Masło orzechowe crunchy** (użytkownik); gładkie masło z prażonymi orzeszkami jako zamiennik we wskazówkach.
- *Założenia Claude:* sos sojowy zamiast rybnego (rybny nie jest wegetariański), uwaga o krewetkach w pastach; 4 porcje; nowa kategoria „Zupy” (folder `zupy/`); nowy dział zakupów „Tofu”; miary „sztuka”, „kawałek”, „ziarno” i „gwiazdka” zawsze całe przy zmianie porcji.
- **Obraz** (wybór użytkownika z czterech): Jean-Siméon Chardin, „Warzywa na zupę” (ok. 1732, domena publiczna), kadr poziomy: <https://commons.wikimedia.org/wiki/File:Chardin,_Jean-Sim%C3%A9on_-_Vegetables_for_the_Soup_-_Google_Art_Project.jpg>. Odrzucone: Blanco (orzeszki ziemne), Renoir (Coco je zupę), Hicks (kuchnia parafialna).
- **Białko, zmiana tego samego dnia** (użytkownik): podstawowa wersja z ciecierzycą z puszki, zdrowsza z tofu; tylko te dwie wersje, bez listy zamienników białka. Zastępuje tofu w obu wersjach. Podstawowa ma teraz 500 kcal i 13 g białka na porcję (było 600 kcal i 22 g).

## 2026-12-27 – alarm minutnika w tle: zwykły odtwarzacz działa (Android 17, Brave)

- **Trzy próby na telefonie**, każda 10 min przy zgaszonym ekranie i udawanej pracy na baterii, za zgodą użytkownika. Strona odtwarza szum elementem `<audio>` przez cały czas liczenia.
- **1. Szum jak w dzwonku (amplituda 0,0001):** alarm nie zagrał. Brave zatrzymał odtwarzacz i uśpił kartę 60 s po zgaszeniu ekranu. Prawdopodobnie uznał ją za milczącą.
- **2. Głośniejszy szum (0,0017, ok. −60 dB, uchem niesłyszalny przy głośności 3/16), 10-sekundowa pętla zamieniana na plik alarmu:** strona liczyła całe 10 min, alarm zagrał o czasie, ale po 5 s Android go wyciszył. Przy zamianie na krótki dźwięk Brave traci status odtwarzacza.
- **3. Ten sam szum i alarm w jednym nagraniu, bez zamiany:** alarm zagrał o czasie i przez pełną minutę (użytkownik słyszał). Ekran wybudził się po ok. 15 sygnałach, najpewniej od cofnięcia udawania baterii; do tej chwili alarm grał przy zgaszonym ekranie bez wyciszenia.
- **Koszt:** na czas liczenia Brave prosi Androida o cały dźwięk (`req=1`), więc muzyka z innej aplikacji zwykle się zatrzyma (z prawdziwą muzyką nie sprawdzone); na ekranie blokady jest odtwarzacz.
- **Do rozwiązania przy budowie:** kilka minutników, „+1” i „+5 min” wymagają nowego nagrania, a przy zgaszonym ekranie nie wolno go zamieniać; długie minutniki to duże nagrania (próbne: ok. 2 MB na minutę).
- **Otwarte (decyzja użytkownika):** alarm zawsze pewny kosztem muzyki (rekomendacja), przełącznik w oknie minutnika albo muzyka bez zmian i napis „alarm zadzwoni tylko przy otwartej stronie”. Kod strony na razie bez zmian.

## 2026-12-27 – alarm w tle: muzyka bez zmian, napis przy starcie

- **Wybór użytkownika:** muzyka z innej aplikacji gra bez zmian; przy starcie minutnika na Androidzie (Brave, Firefox i inne) napis „Alarm zadzwoni tylko przy otwartej stronie” (5 s). Na komputerze bez napisu.
- **Odrzucone:** alarm zawsze pewny kosztem zatrzymanej muzyki (odtwarzacz przez cały czas liczenia) i przełącznik w oknie minutnika. Próbna strona odtwarzacza usunięta; opis prób wyżej.
- *Założenia Claude:* napis zastępuje dawny „Firefox zadzwoni…”; dzwonek planowany z góry zostaje (nie zmienia muzyki, a na starszym Androidzie może zadziałać); dymek z dłuższym tekstem zawija się, zamiast wychodzić poza ekran.

## 2026-12-27 – aktualizacja z centrali 72aa629 → a2b7100

- Aktualizacja z centrali 72aa629 → a2b7100 (z sesji centrali, za zgodą użytkownika). Propozycje ustawień tylko dla tego projektu idą do `.claude/do-projektu/` (nagłówek: samo `dlaczego:`), nie do `do-centrali/`; naniesione w `CLAUDE.md` i skillach obsługi. Propozycja `nazwa-propozycji-projektu` zrealizowana i usunięta.

## 2026-12-27 – ekran startowy: dwie kolumny na komputerze, kolejność od A do Z

- **Wybór użytkownika:** na komputerze przepisy w dwóch kolumnach, wszędzie ułożone alfabetycznie. Zmienia „jedną kolumnę” z 2026-12-11 tylko na szerokim ekranie; telefon zostaje przy jednej kolumnie.
- *Założenia Claude:* dwie kolumny od 900 px (próg z okna minutnika); poszerza się tylko ekran startowy, przepis i lista zakupów zostają wąskie; polskie litery na swoim miejscu („Ł” po „L”); kategorie w filtrze i spis w `README.md` bez zmiany kolejności.

## 2026-12-27 – serwer podglądu bez starych plików

- **Wybór użytkownika:** podgląd wysyła `Cache-Control: no-cache` (`narzedzia/serwer-podgladu.py`), więc telefon przed użyciem zapamiętanego pliku pyta, czy się zmienił. Strona na GitHub Pages bez zmian.
- **Pomiar baterii minutnika** (użytkownik): pominięty, usunięty z planu.
- **„Sprawdź w domu”** (użytkownik): na razie bez zmian.

## 2026-12-27 – minutnik na telefonie: sprawdzenie i napis nad oknem

- Sprawdzone przez adb (Android 17, Brave): kolor nazwy po ✓ jest w kolorze akcentu, bez ramki; napis o alarmie mieści się w dwóch rzędach.
- **Błąd:** po starcie minutnika z okna minutnika napis „Alarm zadzwoni tylko przy otwartej stronie” był pod oknem, niewidoczny. Dymek jest teraz w najwyższej warstwie przeglądarki (`popover`), nad każdym oknem; w starej przeglądarce zostaje jak dawniej.
- **Napisy minutnika mówią „odlicza”, nie „liczy”** (użytkownik), we wszystkich miejscach, także „Nic nie odlicza.” i „odliczają 2”.

## 2026-12-27 – minutnik: krótszy napis po starcie i pomoc pod ⏲️

- **Napis po starcie w dwóch rzędach** (użytkownik): „Odliczanie – 5 min – minutnik”, pod nim „Alarm zadzwoni tylko przy otwartej stronie” (drugi rząd tylko na Androidzie).
- **Pomoc o dźwięku alarmu pod ⏲️ w tytule okna minutnika** (wybór użytkownika) zamiast stałego napisu „Alarm gra głośnością multimediów”. Mówi też o krótkim dźwięku przy włączeniu; na komputerze tylko o nim. Odrzucone: osobny znak „?” (dodatkowy przycisk), ikonka w napisie po starcie (znika po 5 s).
- *Założenia Claude:* pomoc rozsuwa się pod tytułem, niczego nie zasłania, a po zamknięciu okna sama się chowa.

## 2026-12-28 – batoniki bananowo-orzechowe

- **Źródło:** Poradnik Zdrowie, z książki Iwony Bates „Sportowe kalorie” (link w przepisie). Podane tam 102,5 kcal na batonik to błąd: z gramatur wychodzi ok. 240 kcal, a prawie te same liczby stoją przy „kulkach mocy” na tej samej stronie.
- **Zmiany przyjęte przez użytkownika:** kakao 30 g (było 40 g; propozycja 25 g), daktyle 80 g (było 50 g), banan zostaje 120 g; woda z daktyli odlana; prażone orzechy laskowe i przy okazji inne składniki; część orzechów i słonecznika grubo posiekana; sól i cynamon; najpierw mielenie suchych; 8 batoników zamiast 5; masa z foremki krojona po 2 h; przechowywanie.
- **Bez zdrowszej wersji** (użytkownik): różnica to tylko ok. 2 g cukru na batonik.
- *Założenia Claude:* „banan ma być” znaczy, że banan zostaje obok większej ilości daktyli; prażony jest też słonecznik, a len i konopie nie (tłuszcze omega-3 źle znoszą prażenie).
- **Obraz** (wybór użytkownika z czterech): Albert Eckhout, „Banany, gujawy i inne owoce” (XVII w., domena publiczna), kadr poziomy: <https://commons.wikimedia.org/wiki/File:Albert_Eckhout_-_Bananas,_goiaba_e_outras_frutas.jpg>. Odrzucone: Bouguereau (Orzechy laskowe), Dunstall (Studia orzechów).
- **Obraz na później** (użytkownik): Pedro Alexandrino, „Banany i metal” (1900, domena publiczna), do przyszłego przepisu z bananami w roli głównej: <https://commons.wikimedia.org/wiki/File:Pedro_Alexandrino_-_Bananas_e_metal.jpg>.

## 2026-12-28 – jednakowe stopki przepisów

- **Stopka** (użytkownik): jedno zdanie, skąd albo czyj jest przepis, bez linku; pod nim domyślnie zwinięta krótka lista zmian. Zastępuje decyzję z 2026-12-12 („tylko jedno zdanie o źródle”, bez listy „Zmiany”).
- **Zdrowsze wersje** (wybór użytkownika): lista tylko względem zwykłej wersji. Odrzucone: względem oryginału; bez listy w zdrowszych.
- *Założenia Claude:* w zdrowszych napis „Zmiany względem zwykłej wersji”, bo samo „Zmiany” pod zdaniem o źródle znaczyłoby zmiany względem oryginału; najwyżej 6 punktów; styl linii jak „Co się zmienia”; bez znanego źródła „przepisu nieznanego autora” (omlet jogurtowy) albo „przepisów z sieci” (placki owsiane, z czterech). Wzoru pilnuje test.
- **Zupa massaman** (użytkownik): autorem przepisu jest Jan, wzorował się na „Zupie Tajskiej” z Żabki. Uzupełnia wpis z 2026-12-27 („oryginału nie znaleziono”).
- **Linki do oryginałów** (przeniesione ze stopek):
  - curry: <https://www.kwestiasmaku.com/przepis/curry-warzywne-z-batatami-kalafiorem-i-orzechami-nerkowca>
  - omlet cesarski: <https://www.kwestiasmaku.com/przepis/kaiserschmarrn-omlet-cesarski>
  - pancakes: <https://www.kwestiasmaku.com/dania_dla_dwojga/pancakes/pancakes.html>
  - serniczki: <https://www.przyslijprzepis.pl/przepis/serniczki-73>
  - jagodzianki: <https://wszystkiegoslodkiego.pl/przepisy/ciasta-drozdzowe/jagodzianki>
  - kasza manna (kopia w archiwum): <https://web.archive.org/web/20160416023010/http://allrecipes.pl/przepis/2910/kasza-manna-na-mleku.aspx>
  - batoniki: <https://fit.poradnikzdrowie.pl/diety-i-zywienie/zdrowe-odzywianie/zdrowe-batony-energetyczne-przepisy-na-batony-domowej-roboty-aa-7p65-SnxG-p3DP.html>

## 2026-12-28 – miary i kolejność składników

- **Miary** (użytkownik; zastępuje próg 15 g z 2026-12-16): od 5 g najpierw g albo ml, łyżki i szklanki w nawiasie. Poniżej 5 g najpierw łyżeczka, bo waga kuchenna słabo mierzy tak małe ilości. Odwrotnie, gdy miara zwyczajowa jest naturalniejsza: średnia cebula, ząbki czosnku, limonka, puszki. Przyprawy i szczypty bez gramów. Odrzucone: gramy zawsze pierwsze.
- **Kolejność** (użytkownik): według pierwszego użycia w krokach, w jednym kroku najpierw główny składnik; do podania i opcjonalne na końcu. Odrzucone: układ według rodzaju (warzywa, nabiał, przyprawy), bo działy ma już lista zakupów.
- *Założenia Claude:* szacunki wagi: średnia cebula 100 g, ząbek czosnku 5 g, 3 cm imbiru 15 g, sok z ½ limonki 15 ml. Banan i jabłka zostają w gramach („120 g *(1 duży)*”), bo ich waga decyduje o cieście. Cytryna na skórkę bez gramów. Wszystkie nawiasy przy składnikach kursywą. W krokach gramy też są pierwsze.
- *Założenie Claude:* przy zmianie porcji waga w nawiasie idzie za zaokrągloną liczbą sztuk, tak jak przy puszkach (połowa porcji: „1 średnia cebula (ok. 100 g)”, a nie „(ok. 50 g)”).
- Miar pilnuje `testy/przepisy.test.js`; kolejności test nie sprawdza.
- **Chleb ziołowy, sól w maśle:** ½ łyżeczki zamiast ½–1 (użytkownik; zastępuje odrzucenie z 2026-12-11). Podział dawał do 3 łyżeczek, a lista 2–2½; teraz suma się zgadza.
- **Masło zawsze niesolone** (użytkownik: „tylko i zawsze”), w każdym przepisie; cała sól jest w składnikach. Zasada w `SZABLON.md` i skillu `/przepis`. *Założenie Claude:* przy samych składnikach bez dopisku „niesolonego”; ½ łyżeczki soli na 80 g masła ziołowego zostaje, bo to i tak więcej niż w kupnym solonym.

## 2026-12-28 – sprawdzenie miar w źródłach

- **Poprawione nawiasy** (użytkownik: wszystkie znalezione; gramy bez zmian): banan 120 g to 1 średni, nie duży; 10 g miodu to 1½ łyżeczki; 5 g cukru pudru to 2 łyżeczki; 100 g szpinaku to 4 garście; 30 g mąki to 3 płaskie łyżki.
- **Potwierdzone:** ząbek czosnku 5 g, średnia cebula 100 g, 3 cm imbiru 15 g, sok z ½ limonki 15 ml, daktyl bez pestki 7 g, konopie 10 g na łyżkę, cukier 4–5 g, sól 6 g, proszek 4 g na łyżeczkę, soda 3 g na ½ łyżeczki.
- **Źródła:** dane USDA przez https://www.nutritionvalue.org, https://www.kingarthurbaking.com/learn/ingredient-weight-chart, https://www.americastestkitchen.com/how-tos/9323-sizing-garlic-cloves, jadłospis Krakowa https://krakow.pl/zalacznik/424787 (banan 120 g, cebula 100 g, czosnek 5 g, szpinak 25 g na garść).

## 2026-12-28 – lista zakupów: odhaczone na miejscu

- **Odhaczony produkt zostaje na swoim miejscu** (użytkownik; zmienia decyzję z 2026-12-11, że spada na dół działu): tak samo jak lista składników w przepisie. Dotyczy też „Sprawdź w domu” i rzeczy dopisanych. Format zapisu bez zmian.

## 2026-12-28 – ikonka karty przeglądarki

- **🥘 potrawa w garnku** (wybór użytkownika z makiety w rozmiarze karty). Odrzucone: 🍳 patelnia (ginie na ciemnej karcie), 🥣 miska, 📖 książka.
- *Założenie Claude:* emoji w pliku `strona/ikona.svg`, bez pobranej grafiki, jak reszta ikonek strony; rysunek zależy od systemu.

## 2026-12-28 – wygląd ekranów zostaje bez zmian

- **Ekran główny, przepis i lista zakupów zostają, jak są** (użytkownik po obejrzeniu klikalnych makiet: „nic nie wybieram z tego - zostaje jak jest”). Powodu nie podał.
- Odrzucone w całości: A „Galeria” (obrazy w ramach, dwie kolumny na telefonie), B „Spis treści” (gęsty indeks według kategorii, zakładki w przepisie), C „Talerze” (kolor kategorii, okrągłe obrazy). Makiety usunięte; spis funkcji i pomiary zostają w `docs/design/BRIEF-TRZY-EKRANY.md`.

## 2026-12-28 – kierunek „Prowadzenie” (`/prototyp`)

- **Wybór użytkownika: wariant 3 „Prowadzenie”** z klikalnego prototypu na pytanie „czego brakuje tej stronie?”. Strona towarzyszy przy gotowaniu: przycisk „Zacznij gotować” i jeden krok na ekranie (duże litery, minutnik w kroku, składniki pod ręką, „dalej” na dole), karta „Gotujesz teraz: krok 3 z 9” na ekranie głównym, znaczek „na liście” na kartach przepisów, pasek „W koszyku 1 z 19” na liście zakupów. Ogólny kształt ekranów i kolory zostają.
- To nowy powód wobec wpisu wyżej: brakowało działania, nie innego układu.
- Odrzucone: 1 „Podpowiedź” („Co na obiad?”, losowanie, „Jem o” z planem na prawdziwe godziny), 2 „Nastrój” (plakaty przewijane w bok, obraz na całą szerokość, pismo szeryfowe).
- **Szczegóły do ustalenia w `/wypytaj`** przed kodem; prototyp pokazuje kierunek, a nie gotowe ustalenia.

## 2026-12-28 – „Prowadzenie”: ustalenia (`/wypytaj`)

- **Początek:** „▶ Zacznij gotować” pod metryczką, po rozpoczęciu „Wróć do kroku 3”. Najpierw ekran „Przygotuj składniki” z tymi samymi odhaczeniami co w przepisie, potem krok 1. Odrzucone: przycisk przy „Przygotowaniu”, start od razu od kroku 1.
- **Przechodzenie:** „←” i „dalej” na dole ekranu gotowania (pasek narzędzi na dole z 2026-12-13 pozostaje odrzucony) oraz dotknięcie odcinka paska postępu – skok do tego kroku (prośba użytkownika). Odrzucone: przesuwanie palcem (przypadkowa zmiana kroku, ruch od krawędzi to „wstecz” Androida).
- **Systemowe „wstecz”** wraca do całego przepisu, krok zostaje zapamiętany. Odrzucone: cofanie o krok.
- **Porcje:** ilości w krokach zostają z przepisu, z uwagą „Ilości w krokach są na 4 porcje”; przeliczona jest lista „Składniki” pod krokiem. Odrzucone: przeliczanie w krokach (trzeba by oznaczyć ilości we wszystkich przepisach).
- **Pod krokiem zwinięte wiersze:** „Składniki” i dodatkowe części przygotowania (np. „Wersja z piekarnika, bez odwracania”). Odrzucone: warianty tylko w całym przepisie.
- **Ekran nie gaśnie** podczas gotowania; po wyjściu wraca ustawienie ☕.
- **Minutnik niezależny od kroków:** „dalej” działa, gdy liczy; po alarmie zostajesz na kroku. Odrzucone: alarm proponujący następny krok.
- **Rezygnacja** (prośba użytkownika): „Zrezygnuj z gotowania” na samym dole treści kroku, z „Cofnij” przez kilka sekund; wraca do całego przepisu. Odrzucone: ✕ u góry obok „cały przepis”.
- **„Gotujesz teraz”:** osobna karta dla każdego gotowanego dania; znika po „Gotowe, smacznego!”, rezygnacji, ✕ na karcie albo po 12 godzinach bez zmiany kroku. Odrzucone: tylko jedno gotowanie naraz, karta bez ✕.
- **Znaczek na karcie przepisu:** sama ikonka 🛒 w rogu, ledwo widoczna (słowa użytkownika). Odrzucone: napis „na liście”.
- **Zakupy:** pasek „W koszyku 7 z 19” liczy tylko rzeczy do kupienia, bez „Sprawdź w domu”, i zostaje u góry przy przewijaniu.
- **Nowy zapis w przeglądarce** (zgoda użytkownika): przepis, krok, liczba porcji i czas ostatniej zmiany kroku. Odrzucone: zapis bez porcji. Pozostałe zapisy bez zmian.
- *Założenie Claude* (pokazane w streszczeniu, przyjęte): start zdrowszej wersji zastępuje gotowanie zwykłej i odwrotnie; ✕ na karcie też ma „Cofnij”.

## 2026-12-28 – „Prowadzenie”: wdrożenie, założenia Claude

- „Przygotuj składniki” liczy się jako krok 0: przycisk w przepisie brzmi wtedy „Wróć do gotowania”, a karta „przygotuj składniki”.
- Dodatkowe części przygotowania są zwinięte także na ekranie „Przygotuj składniki” (np. piekarnik trzeba nagrzać na początku).
- Górny pasek z licznikiem jest przyklejony, żeby minutnik było widać przy długim kroku.
- Zmiana porcji w trakcie gotowania zmienia zapis, ale nie odnawia 12 godzin.
- Znaczek 🛒 ma delikatne kółko w kolorze tła: sama ikonka znikała na jasnym obrazie.
- „Gotowe, smacznego!” nie reaguje przez pół sekundy po pokazaniu ostatniego kroku: podwójne dotknięcie „dalej” kasowałoby gotowanie bez „Cofnij”.
- Po kupieniu wszystkiego pasek zakupów pokazuje „Wszystko kupione 🎉” (z prototypu).

## 2026-12-28 – stopki: „Zmiany” w linii ze źródłem, link do repozytorium

- **Przepis** (użytkownik): rozwijane „Zmiany” zaczynają się w tej samej linii co zdanie o źródle, bo osobna linia zajmowała dużo miejsca. Lista otwiera się pod spodem.
- **Strona główna** (użytkownik): w stopce link do repozytorium.
- *Założenia Claude:* napis „repozytorium na GitHubie”, obok przycisku motywu (na telefonie pod nim), otwiera się w tej samej karcie. Na telefonie długi napis „Zmiany względem zwykłej wersji” zawija się do drugiej linii.

## 2026-12-28 – stopka strony głównej: napis i autor

- **Link:** „zobacz przepisy w repozytorium” zamiast „repozytorium na GitHubie” (użytkownik).
- **Autor:** „© 2026 Piotr Szostak”, jak w stopce <https://piotrszostak.github.io/> (użytkownik).
- *Założenie Claude:* autor w osobnej linii pod linkiem, cichym kolorem; rok wpisany na stałe, jak w portfolio.

## 2026-12-28 – spokojniejsze przyciski w gotowaniu i pod składnikami

- **Powód** (użytkownik): nie podobały mu się napisy i ułożenie „wyczyść”, „cały przepis” i „zrezygnuj z gotowania”. Zmienia wpisy z 2026-12-13 („Wyczyść”) i 2026-12-28 („Rezygnacja”).
- **Gotowanie** (wybór z karty, wzór: aplikacja Cook – strzałka wychodzi, krok zostaje): „← cały przepis” w lewym górnym rogu zamiast „← przepisy”; „zakończ gotowanie” cichym tekstem pod krokiem, nadal z „Cofnij”. Koszt: do listy przepisów dwa dotknięcia. Odrzucone: menu ⋮ przy numerze kroku, dwa linki pod krokiem.
- **Składniki** (wybór z karty): „odznacz wszystkie” cichym tekstem po prawej, widoczne dopiero po zaznaczeniu; miejsce na tę linię jest zawsze (prośba użytkownika), więc treść nie skacze. Odrzucone: ostatni wiersz listy, brak przycisku.
- *Założenia Claude:* ✕ na karcie „Gotujesz teraz” czyta się „Zakończ gotowanie”, a pasek z „Cofnij” mówi „Gotowanie zakończone.”.

## 2026-12-28 – napisy z wielkiej litery

- **Przyciski, filtry, powrót i etykiety zaczynają się wielką literą** („Zakończ gotowanie”, „+ Do zakupów”, „✕ Usuń”; prośba użytkownika). Zmienia założenie z 2026-12-13, że przyciski i filtry są małymi.
- *Założenia Claude:* małą literą zostają dopiski („ok. 45 min · łatwy”, „z 5 min”, „min”). Nazwa minutnika przejmuje wielką literę z nazwy kroku; format zapisu bez zmian, minutniki zapisane wcześniej zachowują swoją nazwę.

## 2026-12-28 – aktualizacja z centrali a2b7100 → c64e53e

- Naniesiona z sesji centrali, na prośbę użytkownika. Zasada „Duże zadanie … najpierw `/wypytaj`” zastąpiła zdanie o większej funkcji: obejmuje też przeprojektowanie, makiety i pracę kilku podagentów. Przejęta propozycja usunięta z `.claude/do-centrali/`.

## 2026-12-28 – zasady ogólne tylko w jednym miejscu

- Z `CLAUDE.md` usunięte zasady, które są też w ogólnych (`~/.claude/CLAUDE.md`); zostały dodatki projektu, a z linii różniących się tylko różnica. Wybór użytkownika, powód: ok. 4,5 tys. tokenów mniej w każdej sesji i jedno źródło zasad. Skutek: bez zasad ogólnych (np. na innym komputerze) projekt nie ma ich kompletu; pełny zestaw jest we wzorze centrali.

## 2026-12-28 – aktualizacja z centrali c64e53e → cac44d5

- Naniesiona z sesji centrali, za zgodą użytkownika. Skill `aktualizuj-projekt` usuwa teraz `.centrala-aktualizacja/` przed sprawdzeniem projektu, a nie po nim, żeby narzędzia nie zgłaszały błędów z tego folderu.

## 2026-12-29 – alarm: zaokrąglone obrzeże

- **Pulsujące obrzeże alarmu ma zaokrąglone rogi** (użytkownik: „jak reszta aplikacji”), od środka takie samo zaokrąglenie jak przyciski i karty.
- *Założenia Claude:* alarm nadal zajmuje cały ekran, a rogi za zaokrągleniem są w kolorze alarmu, żeby nie prześwitywała w nich strona. Przyciski i kafelki stoją 12 px od obrzeża (było 6 px z boków i 2 px na dole). Odrzucone: obrzeże odsunięte od krawędzi (zabierałoby miejsce na telefonie).

## 2026-12-29 – stopka strony głównej: przełącznik motywu

- **Przełącznik ☀️/🌙 zamiast przycisku „Jasny motyw”** (prośba użytkownika), działa jak na <https://piotrszostak.github.io/>. Zapis wyboru bez zmian.
- *Założenia Claude:* wygląd z pigułki „Zwykła / Zdrowsza”, ikonki zostają emoji jak reszta strony; czytnik ekranu mówi „Ciemny motyw, włączony/wyłączony”.
- **Układ stopki** (wybór użytkownika): cienka linia jak w stopce przepisu, po lewej autor i pod nim link małym pismem, po prawej przełącznik. Odrzucone: wszystko na środku małym pismem, bez zmian.

## 2026-12-29 – bip przy starcie minutnika słychać

- Użytkownik sprawdził na telefonie przy muzyce z innej aplikacji: krótki dźwięk słychać. Zostaje bez zmian.
- **Następne zadanie** (użytkownik): kalorie sprawdzane sumą składników.

## 2026-12-29 – kalorie sprawdzane sumą składników

- **Tylko kontrola w tle** (użytkownik): test liczy wartości ze składników i zatrzymuje commit, strona bez zmian. Odrzucone: kcal każdego składnika na ekranie przepisu; kcal liczone przez stronę zamiast wpisanych w plik.
- **Kcal, białko, tłuszcz i węglowodany na porcję, różnica do 10%** (użytkownik). Odrzucone: same kcal; także cukry i błonnik (najbardziej różnią się między produktami); progi 5% i 20%. *Założenie Claude:* przy małych liczbach wolno pomylić się o 2 g. Mały składnik (np. łyżka oleju w zupie, ok. 30 kcal na porcję) mieści się w progu i test go nie wyłapie.
- **Źródło: Ciqual 2025** (użytkownik; ANSES, Francja, CC BY 4.0, <https://zenodo.org/records/17550133>). Odrzucone: Frida (Dania, mniejsza), USDA (produkty amerykańskie). *Założenia Claude:* twarogu, skyru, maślanki, lekkiego mleka kokosowego i pasty massaman w Ciqual nie ma, więc są z etykiet w Open Food Facts; drożdże to szacunek; mąka typ 2000 i razowa kasza manna liczone jak francuska mąka typ 150.
- **Nie liczą się** (użytkownik) składniki „opcjonalnie” i to, co metryczka wyklucza („bez ryżu”). *Założenia Claude:* także przyprawy wyjmowane z garnka i składniki bez ilości; z zakresu („40–50 g”) bierzemy środek.
- **Każdy wariant osobno** (użytkownik): pierwszy to tabela, dalsze mają pod nią „Wariant …: ok. N kcal”.
- *Założenie Claude:* metryczka, tabela i link z drugiej wersji muszą podawać te same kcal.
- **Poprawione liczby** (na porcję): węglowodany w curry 45 → 38 g i w zdrowszym 53 → 43 g (był doliczony błonnik), serniczki: tłuszcz 13 → 15 g i białko 29 → 26 g, zdrowsze: białko 30 → 27 g.
- **Kolejność źródeł** (użytkownik, tego samego dnia): Ciqual, potem Frida, na końcu USDA. Zastępuje etykiety i szacunki: skyr, maślanka i drożdże są teraz z Fridy. Twarogu półtłustego, lekkiego mleka kokosowego i pasty massaman nie ma w żadnej z trzech baz (tylko inne produkty, np. serek wiejski), więc zostają etykiety z Open Food Facts. Po zmianie poprawiony tłuszcz w pancakes: 24 → 21 g na porcję.

## 2026-12-29 – najpierw strona, potem przepisy

- **Na razie bez nowych przepisów** (użytkownik): obecnych wystarczy, żeby dopracować stronę do końca. Przepisy wracają, gdy skończą się pomysły na rozwój strony.

## 2026-12-29 – poprawki po symulacji użytkowników (`/wypytaj`)

Powód zmian: przeszkody z symulacji (9 zadań, 3 osoby grane przez podagentów). Wszystkie wybory użytkownika.

- **Słowo w szukaniu znika po dodaniu przepisu do zakupów albo rozpoczęciu gotowania**; po samym zajrzeniu do przepisu zostaje. Zmienia założenie Claude z 2026-12-13. Odrzucone: czyszczenie zawsze po powrocie, zaznaczanie słowa przy dotknięciu pola.
- **Szukanie obejmuje też zdrowsze wersje.** Gdy pasuje tylko zdrowsza, karta ma dopisek „w zdrowszej wersji” i ją otwiera. Zmienia założenie Claude z 2026-12-13. Odrzucone: dopisek z otwieraniem zwykłej, brak dopisku.
- **☕ przy gotowaniu:** dymek „Ekran nie zgaśnie podczas gotowania” przy każdym rozpoczęciu, bez dymka przy powrocie do zaczętego. Odrzucone: tylko za pierwszym razem, stały napis w „Przygotuj składniki”.
- **Dymek o alarmie w gotowaniu na górze, pod zegarem.** Odrzucone: na dole ze znikaniem po „Dalej”.
- **Lista zakupów: przepis zwinięty do nazwy, porcji i wersji**, sterowanie po dotknięciu, ✕ zawsze widoczny. Nowy powód wobec „zostaje, jak jest” z 2026-12-28: karty spychały produkty z pierwszego ekranu. Odrzucone: jedna linia na wszystkie przepisy, karty pod produktami, ✕ dopiero po rozwinięciu.
- **Przycisk w przepisie: „✓ Na liście · otwórz →”.** Odrzucone: osobny napis i przycisk, dymek po dodaniu.
- **Obrazki:** limonka 🍋‍🟩 (jeśli telefon ją pokazuje), kalafior 🥗, bo emoji kalafiora nie ma.
- **Placki owsiane:** proszek do pieczenia jako osobny krok po odpoczynku.
- **„Zakończ gotowanie” bez zmian.** Odrzucone: ramka, jaśniejszy napis.
- *Założenia Claude:* ilości i nazwy przepisów na liście zakupów 15 px zamiast 13 px; zdrowsze wersje wczytują się dopiero przy wejściu w pole szukania, nie na starcie; tytuł zwiniętego przepisu rozwija go, a do przepisu prowadzi „Otwórz przepis” w środku.
- *Założenia Claude przy wykonaniu:* w gotowaniu na górze pokazują się wszystkie dymki, nie tylko ten o alarmie; dymek ☕ pojawia się tylko, gdy telefon zgodził się nie wygaszać ekranu; bez sieci „Nic nie pasuje…” mówi, że nie sprawdzono zdrowszych wersji; linia zwiniętego przepisu podaje też wariant („bananowy”); proszek w wariancie jabłkowym miesza się łyżką, żeby nie rozbić kawałków jabłka.
- Limonka 🍋‍🟩 sprawdzona na telefonie użytkownika (Android 17, Brave): jeden obrazek, więc zastępuje 🍋.

## 2026-12-29 – alarm oddaje dźwięk po „OK”

- **Z telefonu (Brave, `dumpsys audio`):** po „OK” alarm milkł, ale Brave dalej prosił Androida o ściszenie innych aplikacji (co najmniej minutę po „OK”, prośba nie znikła). Sama pauza elementu dźwięku nie wystarcza; prośba znika od razu po odłączeniu pliku (`removeAttribute("src")` i `load()`).
- *Założenie Claude (poprawka błędu):* plik alarmu jest podłączany przy każdym alarmie i odłączany po „OK” oraz „+5 min”. Sprawdzone na telefonie: oddanie dźwięku od razu po „OK”, następny alarm gra.
- **Bez wycinków w rogach alarmu** (użytkownik): pulsujące obrzeże wypełnia rogi ekranu, zaokrąglone jest tylko od środka. Zmienia założenie Claude z wpisu o obrzeżu alarmu (rogi w kolorze alarmu). *Założenie Claude:* obrzeże pojawia się i znika, zamiast rosnąć od krawędzi. Sprawdzone na telefonie w kilku fazach pulsowania.

## 2026-12-29 – jasny motyw działa także w Brave na Androidzie

- **Z telefonu:** Brave sam przyciemnia jasne strony, gdy telefon jest w ciemnym trybie, więc po przełączeniu na ☀️ strona zostawała ciemna. `color-scheme: only light` tego zabrania, samo `light` nie. Pilnuje tego test.
- *Założenie Claude:* dotyczy tylko motywu wybranego przełącznikiem; bez wyboru strona dalej idzie za telefonem.

## 2026-12-29 – skrypt do prób na telefonie

- **`narzedzia/telefon.py`** (wybór użytkownika po post-mortemie): `strona`, `ekran` i `dzwiek` zamiast ręcznie składanych komend adb, które połączone z inną komendą trafiały do piaskownicy i nie widziały telefonu. Odrzucone: odłożenie (rekomendacja Claude), sama pułapka w zasadach.
- **Wyjątek od piaskownicy** z pełną ścieżką skryptu: względna mogłaby trafić na podłożony skrypt w innym folderze. Wgrywa go użytkownik z edytora centrali.
- *Założenia Claude:* żadnych dowolnych argumentów do adb; zrzut tekstów z ekranu jest kasowany z telefonu po odczycie, a skrypt nie zapisuje przez dowiązania.

## 2026-12-29 – aktualizacja z centrali cac44d5 → 6483352

- Naniesiona z sesji centrali, za zgodą użytkownika. Hook `.claude/hooks/adb-poza-sandboksem.js` odmawia komendom adb, które trafiłyby do sandboksa i nie widzą telefonu; test 31 w `/sprawdz-izolacje`.

## 2026-12-30 – aktualizacja z centrali 42cba5d → bdd6b39

- Naniesiona z sesji centrali, za zgodą użytkownika. Zmienia się tylko numer wersji: zmieniona zasada wzoru (model i wysiłek podagentów) jest w zasadach ogólnych (`~/.claude/CLAUDE.md`), a projekt nie ma jej u siebie.

## 2026-12-30 – aktualizacja z centrali bdd6b39 → db35cbf

- Naniesiona z sesji centrali, za zgodą użytkownika. Zmienia się tylko numer wersji: zmieniona zasada wzoru (model i wysiłek podagentów) jest w zasadach ogólnych (`~/.claude/CLAUDE.md`), a projekt nie ma jej u siebie.

## 2026-12-30 – aktualizacja z centrali db35cbf → c6a5453

- Naniesiona z sesji centrali, za zgodą użytkownika: nowy numer wersji. Okna zgody w `.claude/settings.json` (zgoda użytkownika na osobnej karcie): zwykła karta następnej sesji i odczyt danych sesji bez okna; start sesji w innym folderze, repozytorium, chmurze, zapisanym środowisku albo na innym komputerze dalej pyta.

## 2026-12-31 – aktualizacja z centrali c6a5453 → 0effd72

- Naniesiona z sesji centrali, na prośbę użytkownika. Trzy nowe zasady w `CLAUDE.md`: wiersz „Gdzie” w planie zmiany wyglądu, karta z ustawieniem całości przy trzeciej zmianie tego samego elementu, własne skrypty poza `narzedzia/`. (założenie) Skrypty, które już są w `narzedzia/`, zostają, bo wskazują na nie komendy, bramka albo ustawienia.

## 2027-01-01 – nowe README (`/wypytaj`)

- **Czytelnik: gość, który chce coś ugotować** (wybór użytkownika), bo link w stopce strony prowadzi do README. Odrzucone: wizytówka dla programisty, ściąga dla siebie.
- **Na górze powitanie, link do strony, trzy zrzuty z telefonu i krótka lista, co strona potrafi**; potem spis bez zmian (czyta go strona) i krótka stopka. Powitanie według słów użytkownika: kolekcja sprawdzona, ale wciąż się zmienia, z różnymi wersjami potraw.
- **Zrzuty: ekran startowy, przepis, gotowanie krok po kroku**, w wersji jasnej i ciemnej, dobieranej do motywu GitHuba. Wybór użytkownika. Odrzucone: jeden obraz z kolekcji (polecany, nie starzeje się), pasek trzech obrazów, zrzut z komputera.
- **Instrukcja dodawania przepisu w osobnym pliku** `docs/jak-dodac-przepis.md`, z aktualnym punktem o obrazach (użytkownik: stary wpis nieaktualny). *Założenie Claude:* doszedł punkt o nowym składniku, bo pilnują go testy. W `SZABLON.md` znika wzmianka o własnym zdjęciu (zgodnie z 2026-12-15 „Bez własnych zdjęć”).
- **Bez licencji na kod**, stopka „© 2026 Piotr Szostak” jak na stronie; rok zostaje 2026 w obu miejscach (użytkownik).
- *Założenie Claude:* zrzuty robi skrypt `skrypty/zrzuty-readme.js` uruchamiany przez użytkownika, bo przeglądarka bez okna nie działa w sandboxie. Po zmianie wyglądu strony trzeba go uruchomić ponownie.
- **Powitanie: „Moja kolekcja sprawdzonych przepisów.”** (użytkownik, tego samego dnia), bo „sprawdzona” i „wciąż zmieniająca się” trochę się kłócą. Zastępuje wcześniejsze brzmienie powitania z tego wpisu. Zostaje, mimo że strona nie pokazuje wprost, które przepisy są sprawdzone.
