<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

**Zakres:** przeczytałem wszystko: 24 konstrukcje i 720 pytań (24 × 30, wiersze 1-1170 zrzutu). Brakujące odpowiedzi z sekcji 2, 3 i 5 sprawdziłem przez `check.js` i dziś są odrzucane. Wyjątek: dodatkowe propozycje w sekcji 5, punkt 4 (she’s going to…) i formy „he’d…” w sekcji 5, punkt 5, oceniłem z samej listy answers. Sprawdziłem też w `js/views/zadania.js`, jak działają układanka i zaznaczanie błędu. Plików projektu nie zmieniałem.

Skróty ID: `de` = dzierzawcze-emfaza, `mz` = mowa-zalezna, `sb` = strona-bierna. W układankach (order) uczennica widzi tylko „Ułóż zdanie. Jeden kafelek jest niepotrzebny.”, więc nie wie, od czego ma zacząć.

## 1. Błędy
1. **błąd | rozlaczne-005** | jest: kafelki „she / hasn’t / left, / has / Ola”, klucz „she hasn’t left, has Ola” | powinno być: „Ola hasn’t left, has she” | Klucz jest niegramatyczny: w ogonku stoi zaimek. Uczennica ułoży poprawne zdanie i dostanie „źle”.
2. **błąd | sb-080** | w answers jest „’d her ears pierced” | usunąć | „Have” w have something done to zwykły czasownik (tak mówi formsNote tej konstrukcji), więc nie skraca się do ’d. Aplikacja pokazuje pierwsze trzy odpowiedzi jako wzór, więc uczy złej formy.
3. **błąd | sb-089** | w answers jest „’d our car repaired” | usunąć | Jak wyżej. Można dodać „had the car repaired” (do rozważenia).
4. **błąd | adjective-comparison, phrases** oraz ten sam wpis w **modal-deduction-present** (spoza zakresu) | „It could be worse.” = „Mogło być gorzej.” | „Mogłoby być gorzej.” | „Mogło być gorzej” to „It could have been worse”.
5. **błąd | de-040** | „Not only he was late, but he also forgot…”, wrong = he, was | przebudować zdanie tak, by „he” było raz, np. „…but his sister was late too”, albo zostawić w wrong samo „was” | Kod porównuje tekst, więc zalicza i podświetla także drugie, poprawne „he”.
6. **błąd | rozlaczne-010** | „He is late, is he?”, wrong = is | np. „He’s late, is he?” | Tak samo: zalicza i podświetla też pierwsze, poprawne „is”.

## 2. Brakujące odpowiedzi: wpisywanie
1. **sb-019** | „Coffee ___ (grow) in Brazil.”, klucz „is grown” | „grows” też jest w pełni poprawne. Lepiej zmienić zdanie, np. „Coffee ___ (grow) by farmers in Brazil.”
2. **sb-020** | „The window ___ (break) last night.” | „broke” też jest poprawne. Lepiej: „The window ___ (break) by a burglar last night.”
3. **sb-023** | „were injured” | dodać „got injured” (w sb-020 „got broken” jest uznane).
4. **de-029** | „This ___.”, IS, do 3 wyrazów | dodać „bike is Tom’s”. „This bike is Tom’s.” to najprostsza dobra odpowiedź.
5. **de-054** | „___ (Rzadko jemy) out these days.” | „We rarely eat”, „We seldom eat”, „We hardly ever eat” to poprawne tłumaczenia w limicie. Nic nie wymusza inwersji. Lepiej: „Rarely ___ (jemy) out these days.” z kluczem „do we eat”.
6. **skladnia-059** | są „suggested we go”, „suggested that they go” | dodać „suggested they go”, „suggested they should go”.
7. **skladnia-088** | „I ___ (żałuję, że kupiłam) this coat.” | dodać „wish I hadn’t bought” (4 wyrazy) i „regret I bought”.
8. **mz-088** | „He admitted ___ (że skłamał).” | dodać „he had lied”, „he’d lied”, „he lied”, „that he’d lied”, „to having lied”. „That” można opuścić.
9. **mz-058** | „She asked me ___ (jak mam na imię).” | dodać „my name”; „what my name is” też jest dopuszczalne, bo to nadal prawda.
10. **rozlaczne-028** | „You speak English, ___ (prawda)?” | „right” to poprawne tłumaczenie. Dodać albo zmienić podpowiedź, np. „(prawda? – ogonek)”.

## 3. Brakujące odpowiedzi: układanki
Każde z tych zdań zużywa wszystkie właściwe kafelki i jest poprawne:

| ID | dodać |
|---|---|
| de-034 | I have never been so happy |
| de-035 | we had hardly arrived when it started to rain |
| de-038 | you should on no account tell him |
| de-007 | ours is older than my parents’ car |
| przymiotniki-005 | mine is heavier than your bag |
| przymiotniki-007 | who in your family is the oldest |
| przyslowki-007 | they have left already |
| mz-006 | the next day they said they would come |
| mz-007 | she said Kate couldn’t swim |
| mz-008 | he told us that Tom was leaving |
| rozlaczne-037 | they won and so did we |
| rozlaczne-038 | his wife can’t drive and neither can he |
| rzeczownik-035 | in the fridge there isn’t any milk |

W de-034, 035 i 038 dopisanie zwykłego szyku ominęłoby ćwiczoną inwersję. Lepiej połączyć początek w jeden kafelek („never have”, „hardly had”, „on no account should”) albo podać pierwsze słowo.

## 4. Nienaturalne
1. **skladnia-058** | „Thank you for ___ (pomoc mi).” | „(to, że mi pomogłaś)” albo „(pomoc)” | „Pomoc mi” nie jest poprawną polszczyzną.
2. **verb-ing, phrases** | „applying for the position of a waiter” | „the position of waiter” | Po „position of” nazwa stanowiska zwykle bez przedimka, a to wzór do listu formalnego.

## 5. Do rozważenia
1. **mz-014** (dwie dobre opcje) | „He said he ___ late.”, klucz „would be” | „Will be” też da się obronić, jeśli spóźnienie jest jeszcze przed nami. Pomaga dopisek typu „…but he was on time”.
2. **skladnia-013** | „He promised call me.”, wrong = call | dodać „promised”. Brakuje słowa, a w podobnych zadaniach (sb-012, sb-040, rzeczownik-102) uznane są oba sąsiednie słowa.
3. **mz-070** | „She advised me see a doctor.”, wrong = see | dodać „me”, z tego samego powodu.
4. **rozlaczne-041** | „He can’t cook and so can I.”, wrong = so | „can’t” też można uznać za błędne: „He can cook and so can I.” W zadaniach spot nie ma przycisku „Moja odpowiedź też jest dobra”. Lepiej np. „He can’t cook and so can’t I” → do przemyślenia, bo wtedy błędów jest więcej; najprościej dodać „can’t” do wrong.
5. **de-051** | „Only when he apologises ___ (I / talk) to him.” | „do I talk” jest poprawne jako zwyczaj. Można dodać albo doprecyzować przyszłość.
6. **de-055** | dodać „sooner had I reached”, „sooner had I returned”; „sooner did I get” też jest spotykane.
7. **przyslowki-058** | „Please speak ___ (głośniej).” | „up” (speak up) to naturalne tłumaczenie.
8. **przyslowki-008** | dodać „listen to me carefully please”, „listen carefully to me please”.
9. **sb-004** | dodać „all over the world English is spoken”.
10. **mz-089** | dodać „apologised for arriving”.
11. **rozlaczne-058** | dodać „I love summer too”, skoro „I love it too” jest uznane.
12. **rzeczownik-059** | dodać „little to eat”.
13. **rzeczownik-119** | dodać „in the hospital”: jest mowa o konkretnym szpitalu, a w odmianie amerykańskiej to norma.
14. **pytania-posrednie-028** | dodać „what it costs”.
15. **adjective-comparison, teoria** | „Stopień najwyższy zawsze z „the”.” | „zwykle z „the”” | Po my, his, Ola’s nie ma „the”: my best friend.
16. **adverbs-comparison, teoria i tabela** | „early” stoi w grupie „Bez -ly” | np. „Krótkie: faster, harder, a także earlier” | „Early” kończy się na -ly, a obok jest reguła „z -ly: more”, więc łatwo wyciągnąć wniosek „more early”.

## 6. Powtarzające się wzorce
1. **Układanki z dwiema wymiennymi osobami lub rzeczami** (Tom/he, Kate/she, we/they, mine/your bag): zamiana miejsc daje drugie dobre zdanie. Pomaga łączenie kafelków, np. „Kate said”.
2. **Ćwiczenia inwersji nie wymuszają inwersji**, więc zwykły szyk jest poprawny, a odrzucany.
3. **Okolicznik na początku** raz jest uznany (rzeczownik-067, 094, sb-006, 008, 064, 067), a raz nie (rzeczownik-035, sb-004, mz-006).
4. **Strona bierna z czasownikiem w nawiasie:** grow i break działają też bez dopełnienia, więc strona czynna jest poprawna. Potrzebne „by…” albo wyraźne polecenie.
5. **Opuszczane „that”** jest uwzględnione niekonsekwentnie (skladnia-059, 088, mz-088).
6. **Spot z brakującym słowem:** raz zalicza oba sąsiednie słowa, raz jedno. Osobno: powtórzone słowo w zdaniu zalicza się w obu miejscach.
7. **Skróty z ’s po rzeczowniku** są uznawane nierówno: jest „’s said to speak” (sb-059), nie ma „’s stopped eating” (skladnia-090) ani „’s been cancelled” (sb-029).

Poza tym nie znalazłem fałszywych reguł w teorii, a przykłady oznaczone jako błędne są naprawdę błędne. Limity wyrazów i słowa kluczowe w transformacjach są zachowane. Odrzuconą wpisaną odpowiedź i układankę uczennica może zaliczyć sama przyciskiem „Moja odpowiedź też jest dobra”, ale w zadaniach z wyborem i w spot takiego przycisku nie ma.
