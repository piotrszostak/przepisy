# Przepisy

@HANDOVER.md

## Ten projekt

Kolekcja przepisów w Markdown; szablon w `SZABLON.md`, spis w `README.md`, instrukcja dodawania w `docs/jak-dodac-przepis.md`.

- Ocena, porównanie i dopracowanie przepisu albo pomysłu: skill `/przepis`.
- Decyzje o kolekcji: `docs/decyzje.md`.
- Strona (GitHub Pages z głównego folderu): `index.html` + `strona/` czyta pliki `.md` w przeglądarce, bez budowania. Kopia biblioteki marked w `strona/lib/` (po aktualizacji marked skopiuj plik z `node_modules/marked/lib/marked.esm.js`; test pilnuje zgodności).
- Komendy (Node z systemu, bez kontenera; `./zbuduj` zostaje zaślepką): `npm test` (jeden plik: `node --test testy/<plik>`), `npm run format`, `npm run verify` (formatowanie, Oxlint, testy – to samo co bramka). Pobieranie bibliotek: `npm install` (sieć: registry.npmjs.org; skrypty instalacyjne wyłączone w `.npmrc`).
- Przed prośbą o sprawdzenie na telefonie najpierw sprawdzasz sam, co się da: testy z udawaną przeglądarką telefonu (`otworzStrone({ telefon })`, np. `testy/dzwiek-telefonu.test.js`) i podgląd w rozmiarze telefonu. Na telefon zostawiasz tylko to, czego nie da się udać (np. ściszanie muzyki przez Androida, zgaszony ekran), i nazywasz to wprost. Na razie tylko Android (iPhone poza zakresem).
- Gotowanie i sprawdzanie przepisów w kuchni to stały etap: nie przypominaj o niesprawdzonych przepisach, wnioski przynosi użytkownik.
- Najpierw dopracowanie strony: nie zachęcaj do nowych przepisów, dopóki są pomysły na jej rozwój. Gdy nie ma otwartej pracy, zaproponuj następne ulepszenie strony.

### Pułapki

- Podgląd przepisu: panel nie otwiera plików spoza projektu. Renderuj Pythonem (`markdown`, rozszerzenie `tables`; pandoc brak) do `_prototyp/` (w `.gitignore`) i potem usuń. Panel pokazuje taki plik jako statyczną kopię, więc zdjęcia ze ścieżki względnej się nie wczytają – wstaw je do HTML jako base64.
- Podgląd strony: najpierw otwórz `http://localhost:8123/` przez `navigate` (serwer często działa już w innej rozmowie); `preview_start` z konfiguracją „strona” (`.claude/launch.json`, port 8123) dopiero, gdy strona nie odpowiada. Przy błędzie „The server's port is already in use” nie uruchamiaj drugiego: `preview_list` pokaże serwer tej rozmowy. Portu nie zmieniaj (`autoPort` pominięty): na 8123 opiera się `adb reverse`. Serwer z Basha jest niewidoczny dla panelu (sandbox). W sandboxie `.claude/launch.json` wygląda jak urządzenie `/dev/null` – zmieniaj go narzędziem Write, nie Bashem.
- Czysta pamięć strony w podglądzie (nowy użytkownik, symulacja): otwórz `http://<dowolna-nazwa>.localhost:8123/` – każda nazwa ma osobne `localStorage`, więc nie trzeba niczego kasować.
- Podmiana obrazu pod tą samą nazwą albo zmiana skryptu w `strona/`: podgląd pokazuje starą wersję z pamięci przeglądarki. Przed oglądaniem pobierz plik ponownie (`fetch(…, {cache: "reload"})` w podglądzie), potem przeładuj.
- Oxfmt bez podanych ścieżek formatuje też pliki `.md` przepisów. Formatuj tylko przez `npm run format` (ścieżki są w `package.json`).
- Wikimedia Commons przez `curl`: bez nagłówka `User-Agent` (`-A "…"`) API szybko odpowiada 429 „too many requests”, a skrypt widzi wtedy pusty wynik zamiast błędu. Dawaj `-A` i krótkie przerwy między zapytaniami.
- Bramka przed commitem sprawdza cały folder: zmienione albo nowe pliki strony, testów, przepisów, `README.md` i `SKLADNIKI.md` spoza commita go blokują („te zmiany nie są w commicie”). Przy pracy równoległej (podagenci) commituj dopiero, gdy wszystkie części są gotowe, albo razem. Lepiej: podagent pracuje w `_prototyp/<temat>/` (poza bramką), a gotowe pliki przenosisz do `strona/` i `testy/` osobnym commitem.
- Bramka stylów liczy wystąpienia `właściwość: wartość`: nowe `border-radius: 999px` czy `padding-inline: 18px` ją zatrzymają, choć takie już są. Dołącz element do istniejącej reguły albo użyj zmiennej z `:root` (np. `--promien-pigulki`).
- Zrzuty ekranu Chromium bez okna nie działają w sandboxie („socket() failed: Operation not permitted”). Oglądaj w panelu podglądu. Zrzuty do README (`docs/zrzuty/`) robi użytkownik w swoim terminalu: `node skrypty/zrzuty-readme.js`; po zmianie wyglądu startu, przepisu albo gotowania poproś o ponowne uruchomienie.
- Wikimedia Commons, szukanie dźwięków: `filemime:audio` pomija pliki OGG (Commons opisuje je jako `application/ogg`) – używaj `filetype:audio`.
- „Nie wygaszaj” (☕) w podglądzie: panel odmawia blokady ekranu („Wake Lock permission request denied”). Do sprawdzenia działania podmień w podglądzie `navigator.wakeLock.request` na udawaną zgodę; prawdziwe działanie tylko na telefonie.
- Zapis pliku `.html` (Write/Edit, także przez podagentów) sam otwiera w panelu kartę ze statyczną kopią (`file://…`): style ze ścieżki `/strona/…` się nie wczytują i strona wygląda na zepsutą. Po zapisie zamknij takie karty (`tabs_context`, `tabs_close`) i pokazuj makiety tylko z `http://localhost:8123/…`; strony makiet linkuj między sobą, bo panel nie ma przycisku „wstecz”.
- Klikanie w podglądzie po współrzędnych przy zmienionym rozmiarze okna często chybia (zrzut jest zmniejszony). Klikaj po `ref` z `find`/`read_page`.
- Nie wchodź `cd` do folderu w `_prototyp/` (np. `mkdir -p … && cd …`): staje się katalogiem roboczym sesji i zabezpieczenie nie pozwoli go potem usunąć. Dawaj pełne ścieżki.
- Motyw w podglądzie idzie za motywem aplikacji Claude (zwykle ciemny). Do oglądania jasnego ustaw `localStorage` `przepisy:motyw` = `jasny`, potem usuń.
- Testy ścieżek (happy-dom, `testy/strona-w-tescie.js`): nie używaj `waitUntilComplete` po starcie strony – czeka na wszystkie liczniki, a minutnik liczy co sekundę, więc test wisi bez końca. Czekaj na stan strony (`czekajNa`). Pamięć przeglądarki ginie przy `goto`: ustawiaj ją po wczytaniu.
- Wikimedia Commons potrafi odpowiadać 429 nawet z `-A` po serii zapytań; pomaga przerwa ok. 90 s (komenda w tle).
- Telefon przez adb (Android użytkownika, debugowanie USB): `adb` działa poza piaskownicą tylko jako sama komenda – bez `|`, `;`, `>` (inaczej idzie w piaskownicy i nie widzi telefonu). Do otwarcia strony, odczytu ekranu i dźwięku używaj skryptu, też jako samej komendy: `python3 -I /home/ps/sandbox/przepisy/narzedzia/telefon.py strona [ścieżka]`, `… ekran` albo `… dzwiek`. „Nie widać telefonu” przy podłączonym telefonie: wyjątek z `.claude/do-projektu/telefon.md` nie jest wgrany; do tego czasu `adb reverse tcp:8123 tcp:8123`, `adb shell am start -a android.intent.action.VIEW -d http://localhost:8123/… -p com.brave.browser` i `adb shell uiautomator dump` + `adb pull`, każda osobno. Prywatnego ekranu nie fotografuj. Zgaszenie ekranu (`KEYCODE_SLEEP`) blokuje telefon – odblokowuje tylko użytkownik. Dźwięk i ściszanie muzyki: `adb shell dumpsys audio` (focus: `req=3` = prośba o ściszenie innych; gracze AAudio = silnik dźwięku).
- Telefon, minutnik w kroku przepisu: przyciski „⏲ 10 minut” nie są w `uiautomator dump` (tekst w akapicie), a dotknięcie po zgadniętych współrzędnych chybia, gdy strona się przewinie. Najpierw `adb shell screencap -p /sdcard/ekran.png` + `adb pull` (gdy na wierzchu jest Brave: `adb shell "dumpsys activity activities | grep topResumedActivity"`), potem `adb shell input tap`, i sprawdź na zrzucie, że licznik w pasku liczy, zanim zaczniesz mierzyć. „could not get idle state” z `uiautomator` przy liczącym minutniku jest normalne.
- Stare pliki strony w Brave na telefonie: serwer podglądu (`narzedzia/serwer-podgladu.py`) wysyła `Cache-Control: no-cache`, więc przeładowanie bierze świeże. Pliki zapamiętane przed 2026-12-27 mogą zostać: wtedy nowy adres `adb reverse tcp:8199 tcp:8123` i `localhost:8199` (osobne `localStorage`; po próbie `adb reverse --remove tcp:8199`). Po zmianie w `strona/` sprawdź w dzienniku serwera (`preview_logs`), czy telefon pobrał plik.
- Dźwięk w tle na telefonie: `state:started` w `dumpsys audio` nie znaczy, że coś słychać. Sprawdź też `AudioHardening … muted` i `muted updated source:opControlAudio` (Android 17 wycisza aplikacje w tle). Próby w tle rób co najmniej 10 min przy zgaszonym ekranie: Brave zamarza dopiero po ok. 90 s, więc krótka próba myli.
- Skill `przekazanie` jest wyłączony dla modelu (`skillOverrides`): `HANDOVER.md` pisz ręcznie w tym samym układzie, według pliku skilla.

# Jak ze mną pracować

Ogólne zasady są w osobistym `~/.claude/CLAUDE.md`; tu tylko dodatki projektu i rozstrzygnięcia.

- W planie przed zmianą jest też punkt „Podagenci: które kroki równolegle”.
- Plan zmiany widocznej na ekranie podaje dosłownie każdy nowy albo zmieniony napis (przycisk, dymek, etykieta, komunikat), w brzmieniu zgodnym z resztą aplikacji.
- Plan zmiany wyglądu albo ruchu ma wiersz „Gdzie”: telefon, komputer i każde inne miejsce z tym samym elementem (np. druga wersja strony, karta, okno), z tym, co się tam zmieni. Domyślnie wszędzie to samo; wyjątek nazywasz i podajesz powód.
- Przy trzeciej prośbie o zmianę tego samego elementu proponujesz kartą ustawienie całości naraz: wartości (tempo, gęstość, jasność, rozmiar) – strona próbna z suwakami w `_prototyp/`, z której bierzesz moje ustawienia; układ (co gdzie stoi) – `/szkic` całego elementu w 2–3 wariantach.
- Moje „ok” na plan to wyraźna prośba o podagentów z punktu „Podagenci”. Po „ok” kroki idą jeden po drugim bez stawania. Przerwa tylko na kartę decyzji, sprawdzenie na telefonie albo błąd.
- Pod koniec kroku usuwasz własne pliki robocze (szkice, makiety po wyborze, stare kopie i wersje) i wymieniasz je w raporcie.
- Gdy odkładam coś na później albo na następną sesję („w następnej sesji”, „to następne”, „zapisz ustalenie”): zapisujesz ustalenie i `HANDOVER.md`, kończysz i nie zaczynasz tego zadania.
- `HANDOVER.md` jest w `.gitignore`: nie dodajesz go do commita.
- Moje zasady i skille (wygrywa z zasadą ogólną o `~/.claude/`): trafiają do tego projektu (`CLAUDE.md`, `.claude/skills/`), nigdy do `~/.claude/`. Przydatne też innym albo przyszłym projektom zapisujesz jako propozycję do centrali; przy zasadzie nagłówek może mieć `sekcja:` (nagłówek z `CLAUDE.md`), przy skillu `skill:` (jego nazwa). Cel „ogólne” to każda praca z Claude'em, „wzór” – projekty z centrali.
- Zaproponuj w porę także: `/symulacja-uzytkownikow`, gdy działa pierwsza ścieżka strony i warto ją przejść oczami użytkowników; `/na-telefonie` po zmianach dotyku, animacji albo przy błędzie tylko na telefonie; testy głównych ścieżek w przeglądarce (3–5 scenariuszy, przed wydaniem), gdy strona działa od początku do końca; kopię w prywatnym repozytorium (karta z porównaniem serwisów, konto zakładam sam), gdy nie ma jeszcze zdalnej kopii.

# Praca z kodem

- Commit to samo `git commit -m "…"` (kilka `-m` na akapity), bez `cd`, `&&`, potoków i heredoca: w projekcie z kontenerem tylko taka komenda działa poza sandboxem, gdzie bramka może uruchomić kontener. Do commita dodajesz konkretne pliki (`git add <pliki>`), nigdy `git add -A` ani `git add .`: w sandboxie `git status` pokazuje puste pliki-zaślepki (`.bashrc`, `.gitconfig`, `.mcp.json`…), które nie są częścią projektu.
- Przed commitem uruchamiasz formatowanie projektu (komenda w „Ten projekt”; z kontenerem `./zbuduj formatuj`).
- Żadne elementy nie mogą się stykać (także ramki, linie i podkreślenia): między nimi zawsze odstęp ze zmiennej.
- Własne skrypty projektu (grafiki, dane, import) trzymasz w osobnym folderze poza `narzedzia/`; w `narzedzia/` zostaje tylko to, co uruchamia bramka i kontener, bo każda zmiana tam pyta mnie o zgodę. Skrypty, które już są w `narzedzia/`, zostają na miejscu.

# Granice pracy

- Pracujesz wyłącznie w folderze tego projektu. Nie czytasz ani nie zapisujesz plików poza nim, w szczególności w katalogu domowym (`~/`). Wyjątek tylko do odczytu: skille z `~/.claude/skills/` (z ich plikami) i, dla `/post-mortem`, zapisy rozmów w `~/.claude/projects/`. Reszty `~/.claude/` nie czytasz.
- Gdy zadanie wymaga pliku spoza projektu, zatrzymaj się i poproś mnie o skopiowanie go do projektu albo o `/add-dir`.
- Blokady w `.claude/settings.json` (odczyt i zapis poza projektem, sandbox) to część projektu. Plików ustawień Claude Code (`.claude/settings*.json`, `.claude/hooks/`) nie zmieniasz sam, także gdy narzędzie zapyta mnie o zgodę na zapis. Gdy potrzebny jest wyjątek: karta decyzji z tym, co wyjątek otwiera, a po akceptacji zapisujesz propozycję `.claude/do-projektu/<krótka-nazwa>.md` z nagłówkiem między liniami `---` (samo `dlaczego:` jednym zdaniem) i samym fragmentem JSON pod nim, a mnie mówisz, żebym w edytorze centrali („Do zrobienia”) kliknął „Wgraj do projektu”, i przypominasz o restarcie. Fragment do wklejenia podajesz tylko, gdy edytora nie ma pod ręką (np. sesja w kontenerze bez dostępu do niego).
- `zbuduj`, `narzedzia/` i `.githooks/` (np. `SPRAWDZANE` i `SPRAWDZENIE` bramki) to pliki projektu, nie ustawienia: zmieniasz je sam narzędziami Edit i Write po mojej zgodzie w oknie, także bez kontenera, a nie Bashem ani propozycją do centrali.
- Gdy kontener jest dobrany (`./zbuduj` nie jest już zaślepką), narzędzia języka działają tylko w kontenerze, bez sieci. Komendy z siecią (`./zbuduj pobierz`, `odbuduj-narzedzia`, `aktualizuj-narzedzia`) uruchamiasz tylko za moją wiedzą i pokazujesz raport połączeń.
- Odmowa z sandboxa albo blokady to informacja, a nie przeszkoda do obejścia: powiedz, czego brakuje, i zaproponuj najwęższy wyjątek.
- Narzędzia z katalogu domowego (SDK, pamięć menedżera pakietów) nie da się otworzyć z ustawień projektu: Claude Code pomija tam `allowRead`/`allowWrite` pod `~/`. Proponuj narzędzia w folderze projektu (poza gitem, z kontrolą sum) albo instalację systemową; Java nie czyta `HTTPS_PROXY`, więc proxy sandboksa podajesz jej jako `-Dhttps.proxyHost/Port/User/Password` i `-Djdk.http.auth.tunneling.disabledSchemes=`.
