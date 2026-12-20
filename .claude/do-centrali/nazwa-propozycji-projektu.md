---
rodzaj: zasada
cel: wzór
sekcja: Granice pracy
dlaczego: Użytkownik się zdziwił, że propozycję z folderu „do-centrali” wgrywa się „do projektu” – nazwa sugeruje wysyłkę do centrali, a zmiana trafia tylko do jednego projektu.
---

Propozycje ustawień tylko dla tego projektu (`cel: projekt`) oddzielić z nazwy od tych, które idą do centrali. Możliwości (do wyboru w centrali):

1. Osobny folder, np. `.claude/do-projektu/<krótka-nazwa>.md`, czytany przez edytor tak samo jak `do-centrali/`; zasady wzoru („Granice pracy”, „Moje zasady i skille”) i skill `/aktualizuj-projekt` wskazują go przy `rodzaj: ustawienie`, `cel: projekt`.
2. Folder zostaje, ale edytor pokazuje takie propozycje w osobnej sekcji „Zmiany tylko w tym projekcie”, a w raporcie agent mówi „propozycja ustawień projektu (edytor ją tylko wgrywa, nic nie idzie do centrali)”.
