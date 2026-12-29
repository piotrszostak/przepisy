# Narzędzia projektu

Telefon (`telefon.py`, próby strony na Androidzie przez adb): `python3 -I /home/ps/sandbox/przepisy/narzedzia/telefon.py strona [ścieżka]` otwiera stronę w Brave, `… ekran` wypisuje teksty z ekranu ze środkami (x y) i zapisuje `_prototyp/ekran.xml`, `… dzwiek` pokazuje ściszanie muzyki i wyciszenia. Działa poza piaskownicą (wyjątek w ustawieniach), więc tylko jako sama komenda, z pełną ścieżką (względna mogłaby trafić na podłożony skrypt w innym folderze) i bez nowych podkomend, które przekazują do `adb` dowolne argumenty. Test z udawanym adb: `testy/telefon.test.js`.

Przepis kontenera (`Containerfile`) i raport połączeń (`polaczenia.py`) wstawia tu `/nowy-projekt`. Bash w sandboxie nie może zmieniać tego folderu ani `zbuduj` i `.githooks/`, bo działają one poza sandboxem.

Style (`style-zmienne.js`, uruchamia go bramka przed commitem): kolory, odstępy i zaokrąglenia w `.css` i w `<style>` plików `.svelte`, `.vue` i `.html` tylko ze zmiennych w `:root`. Blokuje tylko nowe miejsca; stare są w `style-wyjatki.txt` (plik: właściwość: wartość). Sprawdzenie całego projektu: `node narzedzia/style-zmienne.js`. `package.json` w tym folderze trzyma narzędzia w CommonJS, także gdy projekt ma `"type": "module"`.
