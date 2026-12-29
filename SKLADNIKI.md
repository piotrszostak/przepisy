# Słownik składników

Słownik dla listy zakupów: każdy składnik z przepisów ma tu nazwę na liście, emoji, dział sklepu i znacznik „zwykle w domu” (takie składniki trafiają do sekcji „Sprawdź w domu”).

Jak dopisać składnik:

1. Wybierz dział (nagłówek `##`). Działy idą w kolejności chodzenia po sklepie; nowy dział wstaw w odpowiednie miejsce. Składnik spoza słownika trafia na liście do działu „Inne”.
2. Dopisz wiersz tabeli:
   - **Na liście** – nazwa w mianowniku, tak jak ma się pokazać na liście, np. „Mąka pszenna typ 450”.
   - **Emoji** – konkretne, gdy istnieje; gdy nie ma pasującego, 🥄.
   - **W przepisach** – frazy tak, jak stoją w przepisach (zwykle w dopełniaczu), rozdzielone przecinkiem, np. „mąki pszennej typ 450, mąki pszennej typ 450–550”. Fraza pasuje, gdy nazwa składnika ją zawiera (od początku słowa, bez względu na wielkość liter); przy kilku pasujących wygrywa najdłuższa, więc „mleka kokosowego” wygrywa z „mleka”. To, co stoi po „bez”, nie wskazuje składnika („kakao bez cukru” to Kakao).
   - **W domu** – „tak”, gdy zwykle jest w domu (sól, przyprawy, olej); inaczej puste.
3. Słowo obok frazy, którego strona nie zna, zatrzymuje commit. Inny produkt („mleka migdałowego”) dostaje własny wiersz; zwykłe określenie („letniej”, „miękkiego”) dopisz do `ZWYKLE_OKRESLENIA` w `testy/slownik.test.js`.
4. Dopisz wartości odżywcze na 100 g w `testy/wartosci-odzywcze.js` pod tą samą nazwą co „Na liście” (źródła po kolei: Ciqual, Frida, USDA; dopiero gdy żadne nie ma produktu – etykiety z Open Food Facts). Bez nich test kalorii zatrzyma commit.
5. Jedna pozycja może łączyć warianty tego samego produktu (np. jagody świeże i mrożone).

## Warzywa i owoce

| Na liście        | Emoji | W przepisach                       | W domu |
| ---------------- | ----- | ---------------------------------- | ------ |
| Cebula           | 🧅    | cebuli, cebula, cebul              |        |
| Czosnek          | 🧄    | czosnku, czosnek                   |        |
| Imbir            | 🫚    | imbiru, imbir                      |        |
| Bataty           | 🍠    | batatów, batata, bataty            |        |
| Kalafior         | 🥗    | kalafiora, kalafior                |        |
| Ziemniaki        | 🥔    | ziemniaków, ziemniaki              |        |
| Marchewka        | 🥕    | marchewki, marchewek               |        |
| Fasolka szparagowa | 🫛  | fasolki szparagowej                |        |
| Szpinak          | 🥬    | świeżego szpinaku, szpinaku        |        |
| Natka pietruszki | 🌿    | natki pietruszki, natka pietruszki |        |
| Bazylia          | 🌿    | świeżej bazylii, bazylii           |        |
| Świeża kolendra  | 🌿    | świeża kolendra, świeżej kolendry  |        |
| Cytryna          | 🍋    | cytryny, cytryna, cytryn           |        |
| Limonka          | 🍋‍🟩    | limonki, limonka, limonek          |        |
| Jagody           | 🫐    | jagód, jagody, mrożonych jagód     |        |
| Borówki amerykańskie | 🫐 | borówek amerykańskich, borówek | |
| Maliny           | 🍓    | malin, maliny                      |        |
| Banany           | 🍌    | banana, banany, bananów            |        |
| Jabłka           | 🍎    | jabłka, jabłko, jabłek             |        |

## Pieczywo

| Na liście | Emoji | W przepisach | W domu |
| --------- | ----- | ------------ | ------ |
| Chleb     | 🍞    | chleba       |        |

## Nabiał i jajka

| Na liście      | Emoji | W przepisach                       | W domu |
| -------------- | ----- | ---------------------------------- | ------ |
| Masło          | 🧈    | masła                              |        |
| Masło klarowane | 🧈 | masła klarowanego | |
| Twaróg półtłusty | 🥣 | twarogu półtłustego, twarogu | |
| Mleko          | 🥛    | mleka, mleko                       |        |
| Maślanka | 🥛 | maślanki | |
| Śmietana 18%   | 🥛    | kwaśnej śmietany 18%, śmietany 18% |        |
| Jajka          | 🥚    | jajka, jajek, jajko, jaj           |        |
| Skyr naturalny | 🥛 | skyru naturalnego, skyru | |
| Drożdże świeże | 🟨    | świeżych drożdży                   |        |

## Mięso i ryby

| Na liście        | Emoji | W przepisach                       | W domu |
| ---------------- | ----- | ---------------------------------- | ------ |
| Pierś z kurczaka | 🍗    | piersi z kurczaka, piersi kurczaka |        |
| Boczek           | 🥓    | boczku                             |        |

## Tofu

| Na liście       | Emoji | W przepisach           | W domu |
| --------------- | ----- | ---------------------- | ------ |
| Tofu naturalne  | 🥄    | tofu naturalnego, tofu |        |

## Mąka, cukier, kasze i ryż

| Na liście                    | Emoji | W przepisach                                          | W domu |
| ---------------------------- | ----- | ----------------------------------------------------- | ------ |
| Mąka pszenna typ 450         | 🌾    | mąki pszennej typ 450, mąki pszennej typ 450–550      |        |
| Mąka pszenna razowa typ 2000 | 🌾    | mąki pszennej razowej typ 2000, mąki razowej typ 2000 |        |
| Mąka orkiszowa pełnoziarnista | 🌾 | mąki orkiszowej pełnoziarnistej | |
| Mąka orkiszowa | 🌾 | mąki orkiszowej | |
| Mąka ziemniaczana            | 🥔    | mąki ziemniaczanej                                    |        |
| Mąka owsiana | 🌾 | mąki owsianej | |
| Płatki owsiane               | 🥣    | płatków owsianych                                     |        |
| Cukier                       | 🥄    | cukru                                                 |        |
| Miód | 🍯 | miodu | |
| Cukier puder | 🥄 | cukru pudru | tak |
| Cukier z wanilią             | 🥄    | cukru z wanilią, cukru wanilinowego                   | tak    |
| Kakao                        | 🥄    | kakao                                                 |        |
| Drożdże suszone instant      | 🟨    | drożdży suszonych                                     |        |
| Proszek do pieczenia         | 🥄    | proszku do pieczenia                                  | tak    |
| Soda oczyszczona | 🥄 | sody oczyszczonej, sody | tak |
| Ekstrakt waniliowy | 🥄 | ekstraktu waniliowego | tak |
| Kasza manna | 🥣 | kaszy manny, kaszy mannej | |
| Kasza manna razowa | 🥣 | kaszy manny razowej, razowej kaszy manny | |
| Ryż                          | 🍚    | ryżu                                                  |        |
| Ryż brązowy                  | 🍚    | brązowego ryżu                                        |        |

## Puszki i słoiki

| Na liście            | Emoji | W przepisach           | W domu |
| -------------------- | ----- | ---------------------- | ------ |
| Pomidory krojone     | 🥫    | krojonych pomidorów    |        |
| Ciecierzyca          | 🫘    | ciecierzycy            |        |
| Mleko kokosowe       | 🥥    | mleka kokosowego       |        |
| Mleko kokosowe light | 🥥    | mleka kokosowego light |        |
| Pasta curry massaman | 🫙    | pasty curry massaman   |        |
| Masło orzechowe crunchy | 🥜 | masła orzechowego crunchy |     |
| Sos sojowy           | 🥄    | sosu sojowego          |        |
| Powidła śliwkowe | 🫙 | powidła śliwkowe, powideł śliwkowych | |

## Bakalie i orzechy

| Na liście        | Emoji | W przepisach                 | W domu |
| ---------------- | ----- | ---------------------------- | ------ |
| Orzechy nerkowca | 🥜    | orzechów nerkowca, nerkowców |        |
| Rodzynki | 🍇 | rodzynek, rodzynki | |
| Orzechy laskowe | 🌰 | orzechów laskowych | |
| Daktyle suszone | 🌴 | suszonych daktyli, daktyli | |
| Pestki słonecznika | 🌻 | łuskanych pestek słonecznika, pestek słonecznika | |
| Siemię lniane mielone | 🥄 | mielonego siemienia lnianego | |
| Nasiona konopi łuskane | 🌿 | łuskanych nasion konopi, nasion konopi | |

## Przyprawy i oleje

| Na liście            | Emoji | W przepisach                                 | W domu |
| -------------------- | ----- | -------------------------------------------- | ------ |
| Sól                  | 🧂    | soli, sól, soli i pieprz                     | tak    |
| Pieprz               | 🥄    | pieprzu, pieprz                              | tak    |
| Olej rzepakowy       | 🫗    | oleju rzepakowego, oleju roślinnego, oleju   | tak    |
| Olej kokosowy        | 🥥    | oleju kokosowego                             |        |
| Kmin rzymski mielony | 🥄    | mielonego kminu rzymskiego, kminu rzymskiego | tak    |
| Papryka ostra        | 🌶️     | ostrej papryki                               | tak    |
| Kurkuma              | 🥄    | kurkumy                                      | tak    |
| Kolendra mielona     | 🥄    | mielonej kolendry                            | tak    |
| Garam masala         | 🥄    | garam masali, garam masala                   | tak    |
| Cynamon              | 🥄    | cynamonu                                     | tak    |
| Cynamon w korze      | 🥄    | kory cynamonu                                |        |
| Anyż gwiaździsty     | 🥄    | anyżu gwiaździstego, anyżu                   |        |
| Liście laurowe       | 🍃    | liści laurowych                              | tak    |
| Ziele angielskie     | 🥄    | ziela angielskiego                           | tak    |

## Napoje

| Na liście     | Emoji | W przepisach   | W domu |
| ------------- | ----- | -------------- | ------ |
| Woda          | 💧    | wody           | tak    |
| Woda gazowana | 🫧    | wody gazowanej |        |
| Sok malinowy | 🧃 | soku malinowego | |
| Rum | 🥃 | rumu | |

## Mrożonki

| Na liście       | Emoji | W przepisach      | W domu |
| --------------- | ----- | ----------------- | ------ |
| Groszek mrożony | 🫛    | mrożonego groszku |        |
