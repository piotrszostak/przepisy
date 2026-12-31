# Mapa konfiguracji projektu Przepisy

Założony ze startera, dopasowany do wyborów z formularza 2026-12-07. Następny przegląd (`/przeglad-zasad`): 2027-01-07.

| Co | Gdzie leży | Co robi | Jak wyłączyć |
| -- | ---------- | ------- | ------------ |
| Zasady pracy z agentem | `~/.claude/CLAUDE.md` (ogólne, od 2026-12-28 tylko tam) i `CLAUDE.md` (dodatki projektu) | styl rozmowy, karty decyzji, małe kroki z commitem, granice pracy; opis kolekcji i pułapki w „Ten projekt” | usuń linię |
| Zasady z centrali o zmianach wyglądu i skryptach | `CLAUDE.md` (od 2026-12-31) | plan mówi, gdzie widać zmianę; przy trzeciej zmianie tego samego elementu karta z ustawieniem całości; własne skrypty poza `narzedzia/` | usuń linię |
| Propozycje w porę | `CLAUDE.md`, punkt „Zaproponuj w porę” | kiedy agent proponuje prototyp, słownik, brief do makiet, symulowanych użytkowników, telefon, testy w przeglądarce, kopię w prywatnym repozytorium, tryb nauki, przekazanie, przegląd zasad | usuń pozycję z punktu |
| Skille tylko na `/nazwa` | `.claude/settings.json`, `skillOverrides` (`prototyp`, `drawing-board`, `user-roleplay`, `na-telefonie`, `przekazanie`, `przeglad-zasad`: `user-invocable-only`); wkleja użytkownik | agent ich sam nie uruchamia, tylko proponuje | usuń wpis albo wpisz `"on"` |
| Narzędzia strony | `package.json`, `.npmrc`, `.githooks/pre-commit` | Node z systemu, Oxfmt, Oxlint, testy `node --test`; bramka uruchamia `npm run verify` (2026-12-11); od 2026-12-14 testy ścieżek strony na happy-dom (`testy/sciezki.test.js`) | usuń wpisy SPRAWDZANE/SPRAWDZENIE w bramce |
| Skill `/przepis` | `.claude/skills/przepis/` | ocena przepisu lub pomysłu, porównanie z sieci, uwagi żywieniowe, obraz z domeny publicznej zamiast cudzych zdjęć (wybór z propozycji, podpis bez linku), sprawdzenie języka, zapis po zgodzie (2026-12-05, zmiany 2026-12-06, 2026-12-11, 2026-12-12; 2026-12-12: kolejność „najdłuższe najpierw”, szukanie obrazów po synonimach i składnikach, źródło bez listy zmian; 2026-12-13: nowe składniki do `SKLADNIKI.md` i odmiany nazw; 2026-12-13: porównanie zawsze z co najmniej 3 polskich i 3 zagranicznych źródeł; 2026-12-16: najpierw ustalić źródło przepisu i przeczytać oryginał z komentarzami; 2026-12-28: stopka z jednym zdaniem o źródle bez linku i zwiniętą listą zmian; 2026-12-28: miary i kolejność składników według `SZABLON.md`, masło zawsze niesolone; 2026-12-29: wartości odżywcze z `testy/wartosci-odzywcze.js` i kontrola sumą składników) | usuń folder skilla |
| Notatka dla następnej sesji | `HANDOVER.md` (poza gitem), wczytywana przez `@HANDOVER.md` w `CLAUDE.md` | nowa sesja zaczyna tam, gdzie skończyła poprzednia; od 2026-12-13 agent pisze ją sam po skończonym i zacommitowanym zadaniu (zasada w `CLAUDE.md`) | usuń linię `@HANDOVER.md` |
| Skille ogólne | `~/.claude/skills/` (wspólne dla projektów, kopiuje je `./wgraj-ogolne` centrali) | procedury na `/nazwa` albo same, gdy pasują; spis w centrali (`KATALOG.md`) | w tym projekcie: `"<nazwa>": "off"` w `skillOverrides` w `.claude/settings.json` |
| Skille obsługi centrali | `.claude/skills/` | `/nowy-projekt`, `/aktualizuj-projekt`, `/sprawdz-izolacje` | usuń folder skilla |
| Blokada odczytu i zapisu poza projektem | `.claude/settings.json`, `permissions.block…OutsideWorkingDirectories` | narzędzia plikowe nie wychodzą poza projekt | usuń klucz (osłabia izolację) |
| Sandbox Basha | `.claude/settings.json`, `sandbox` | polecenia powłoki nie widzą `~/` (poza `~/.gitconfig` oraz `~/.claude/skills` i `~/.claude/projects`, otwartymi w `~/.claude/settings.json`) ani dysków w `/mnt`, `/media`, `/run/media`, ani gniazd pulpitu i usług użytkownika (`/run/user`, `/tmp/.X11-unix`), nie dostają zmiennych z tokenami (`sandbox.credentials.envVars`), idą bez pytania o zgodę | `"enabled": false` (osłabia izolację) |
| Dane konta w `~/.claude` | `.claude/settings.json`, `permissions.deny` (`Read(~/.claude/…)`) | narzędzia plikowe nie czytają kopii `.claude.json`, migawek powłoki, historii plików i innych danych sesji (Claude Code sam przepuszcza odczyt `~/.claude`) | usuń wpis (osłabia izolację) |
| Wyjątki spod sandboxa | `.claude/settings.json`, `sandbox.excludedCommands` | domyślnie `git merge`, `git worktree remove`, `git worktree prune`, `git config --remove-section` i `adb` (od 2026-12-01); z kontenerem także `./zbuduj …` i `git commit …` (Podman) działają poza sandboxem | usuń wpis |
| Strażnik wyjątku | `.claude/settings.json`, `permissions.ask` i `sandbox.filesystem.denyWrite` | Bash nie zmieni `zbuduj`, `narzedzia/`, `.githooks/` (a `.claude/hooks` i `.claude/skills` chroni sam Claude Code); Edit i Write pytają o zgodę; plików ustawień agent nie zmienia wcale, zmieniasz je sam | usuń wpis |
| Bez pytania o zgodę | `.claude/settings.json`, `permissions.allow` | narzędzia podglądu i artefaktów, które tylko czytają (wyszukiwanie elementu, konsola, lista kart, logi serwera, odczyt artefaktu) – od wgrania propozycji `aktualizacja-ustawien` (centrala 865477c, 2026-12-20) | usuń wpis |
| Blokada gita | `.claude/hooks/blokada-gita.js` | zatrzymuje `push`, kasowanie zmian i historii, omijanie bramki | usuń wpis `PreToolUse` w ustawieniach |
| Hook adb | `.claude/hooks/adb-poza-sandboksem.js` (tylko poziom izolacji) | zatrzymuje adb z potokiem, przekierowaniem, `$(…)` albo inną komendą w linii, bo trafia wtedy do sandboksa i nie widzi telefonu; w odmowie podaje poprawną postać | usuń jego wpis `PreToolUse` w ustawieniach |
| Bez podpisu Claude | `.claude/settings.json`, `attribution` | commity i PR bez `Co-Authored-By` | usuń klucz |
| Bramka przed commitem | `.githooks/pre-commit`, włączona przez `./zaloz-projekt` | od początku zatrzymuje sekrety; sprawdzanie kodu ustawia `/nowy-projekt`; od 2026-12-13 przy stylach w commicie uruchamia `narzedzia/style-zmienne.js` (nowe kolory, odstępy, zaokrąglenia tylko ze zmiennych; stare w `narzedzia/style-wyjatki.txt`; `narzedzia/package.json` pozwala mu działać obok `"type": "module"`); od 2026-12-14 komplet w commicie obejmuje też `README.md`, `SKLADNIKI.md` i foldery kategorii ze spisu w README; od 2026-12-16 także gitleaks, gdy jest w systemie (fałszywy alarm: `gitleaks:allow` albo `.gitleaksignore`) | `git config --unset core.hooksPath` |
| Autor commitów | `.git/config` projektu, `user.name` i `user.email` | kopia z `~/.gitconfig`, bo sandbox go nie widzi; wpisują skrypty centrali | `git config --unset user.name` (commit agenta przestanie działać) |
| Propozycje do centrali | `.claude/do-centrali/<nazwa>.md` (zasada w `CLAUDE.md`, „Moje zasady i skille”) | agent zapisuje tam zasadę, skill albo ustawienie przydatne innym projektom; przejmuje je edytor centrali (od 2026-12-12; nazwa „centrala” od 2026-12-13) | usuń zdanie z zasady |
| Wersja centrali | `.claude/centrala-wersja` | commit centrali, z którego pochodzi wzór; od niego `./aktualizuj-projekt` liczy zmiany wzoru | usuń plik (aktualizacje z centrali przestaną działać) |
| Bez przypomnień o gotowaniu, zachęta do nowych przepisów | `CLAUDE.md`, „Ten projekt” | agent nie przypomina o niesprawdzonych w kuchni przepisach; gdy strona nie ma otwartej pracy, zachęca do `/przepis` (2026-12-13) | usuń linie |
| Bez ręcznych kroków użytkownika | `~/.claude/CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-28) | agent sam robi komendy, zrzuty, kopiowanie; użytkownikowi zostaje tylko to, czego agentowi nie wolno (2026-12-13) | usuń linię |
| Najpierw własne sprawdzenie, potem telefon; tylko Android | `CLAUDE.md`, „Ten projekt” | agent sprawdza testami z udawanym telefonem i w podglądzie, zanim poprosi o prawdziwy telefon (2026-12-15) | usuń linię |
| Dziennik decyzji | `docs/decyzje.md` | decyzje o kolekcji z powodem i odrzuconymi opcjami | — |
| Podagenci na Sonnecie | `~/.claude/CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-28) | od 2026-12-16 podagent tylko do dużego, osobnego problemu, domyślnie Sonnet; Opus do trudnego błędu albo projektowania (wzór centrali) | przywróć linię „każdy zlecaj osobnemu subagentowi (Opus…)” |
| Przekazanie także bez commita, `HANDOVER.md` poza commitem | `CLAUDE.md`, „Jak ze mną pracować”, punkt „`HANDOVER.md` jest…” | od 2026-12-22 agent sam pisze przekazanie także po sesji z decyzjami, planem albo testami bez commita i nie dodaje `HANDOVER.md` do `git add` (jest w `.gitignore`); z post-mortemu 2026-12-22 | usuń dopiski z punktu |
| Elementy się nie stykają | `CLAUDE.md`, „Praca z kodem”, punkt „Żadne elementy…” | od 2026-12-22 żadne elementy (także ramki, linie, podkreślenia) nie mogą się stykać, odstęp zawsze ze zmiennej; z post-mortemu 2026-12-22 | usuń zdanie z punktu |
| Odłożone zadanie kończy sesję przekazaniem | `CLAUDE.md`, „Jak ze mną pracować”, punkt „Gdy odkładam coś na później…” | od 2026-12-29 po odłożeniu czegoś na później albo na następną sesję agent zapisuje ustalenie i `HANDOVER.md`, kończy i nie zaczyna tego zadania; z post-mortemu 2026-12-29 | usuń punkt |
| Napisy dosłownie w planie | `CLAUDE.md`, „Jak ze mną pracować”, punkt „Plan zmiany widocznej na ekranie…” | od 2026-12-29 plan zmiany widocznej na ekranie podaje dosłownie każdy nowy albo zmieniony napis; z post-mortemu 2026-12-29 | usuń punkt |
| Podgląd strony najpierw przez `navigate` | `CLAUDE.md`, „Pułapki”, punkt „Podgląd strony” | od 2026-12-29 agent najpierw otwiera `http://localhost:8123/`, a `preview_start` uruchamia dopiero, gdy strona nie odpowiada; z post-mortemu 2026-12-29 | przywróć poprzedni początek punktu (`preview_start` jako pierwszy krok) |
| Skrypt do telefonu | `narzedzia/telefon.py`, `CLAUDE.md`, „Pułapki”, punkt „Telefon przez adb”; wyjątek czeka w `.claude/do-projektu/telefon.md` | od 2026-12-29 agent otwiera stronę na telefonie, czyta ekran i dźwięk stałymi podkomendami; skrypt działa poza piaskownicą dopiero po wgraniu wyjątku; z post-mortemu 2026-12-29 | usuń skrypt z testem, zdanie z punktu i wpis z `sandbox.excludedCommands` |

## Zmiany z edytora

- 2026-12-30: uprawnienia: dodane do sandbox.network.allowedDomains: thumb.wikimedia.org

- 2026-12-29: uprawnienia: propozycja Claude'a – Skrypt do prób na telefonie ma widzieć telefon, a w piaskownicy adb go nie widzi.

- 2026-12-26: aktualizacja z centrali 6a03f32 → 805c8bf, naniesione proste zmiany: 1

- 2026-12-20: uprawnienia: propozycja Claude'a – Aktualizacja z centrali 865477c – narzędzia podglądu i artefaktów, które tylko czytają, działają bez pytania o zgodę.

- 2026-12-20: aktualizacja z centrali c69a011 → d2e30c8, naniesione proste zmiany: 2 (dla agenta zostały: 2)

- 2026-12-16: aktualizacja z centrali 7ce0c3c → c69a011, naniesione proste zmiany: 1 (dla agenta zostały: 2)

- 2026-12-13: aktualizacja z centrali 7ce0c3c → 5f42e77, naniesione proste zmiany: 2 (dla agenta zostały: 1)

- 2026-12-13: uprawnienia: dodane do sandbox.network.allowedDomains: commons.wikimedia.org

- 2026-12-13: aktualizacja z centrali adbdfea → 7ce0c3c, naniesione proste zmiany: 5 (dla agenta zostały: 3)

- 2026-12-12: aktualizacja ze startera 18e1794 → 05c79ba, naniesione proste zmiany: 3 (dla agenta zostały: 2)
