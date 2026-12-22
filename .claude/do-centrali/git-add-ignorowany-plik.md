---
rodzaj: zasada
cel: wzór
sekcja: Jak ze mną pracować
dlaczego: Agent co sesję dodaje HANDOVER.md (jest we wzorcowym .gitignore) do git add i dostaje odmowę gita, a po sesjach zakończonych bez commita użytkownik musi sam zlecać przekazanie.
---

- Zadanie skończone i zacommitowane albo sesja zakończona decyzjami, planem lub wynikami testów bez commita: sam piszesz `HANDOVER.md` skillem `przekazanie` i mówisz o tym w raporcie jednym zdaniem; nie czekasz na `/przekazanie`. `HANDOVER.md` jest w `.gitignore`: nie dodajesz go do commita. Potem, gdy zostaje następne zadanie albo dostałem przypomnienie o długiej rozmowie, zalecasz nową sesję z „dalej” zamiast ciągnąć tę: każdy krok długiej rozmowy kosztuje kilka razy więcej.

Uwaga dla edytora: punkt zastępuje istniejący punkt „Zadanie skończone i zacommitowane…”. Nowe są dwie rzeczy: sesja bez commita na początku i zdanie o `.gitignore`. Użytkownik pamięta, że centrala może już mieć zasadę o przekazaniu przy ok. 150 tys. tokenów – jeśli tak, połącz. Sprawdzenie: w projekcie przepisy błąd „The following paths are ignored by one of your .gitignore files” padł w 15 z 34 sesji w miesiąc, a „/przekazanie” po sesji bez commita użytkownik wpisał 3 razy w 2 sesjach; następny post-mortem powinien nie widzieć ani jednego, ani drugiego.
