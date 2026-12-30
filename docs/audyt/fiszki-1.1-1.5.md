<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

## Przeczytane karty
Przeczytałem wszystkie pliki w całości, linia po linii:
- czlowiek: 227/227
- zycie-prywatne: 229/229
- dom: 272/272
- panstwo-spoleczenstwo: 254/254
- edukacja: 220/220
- Razem: 1202. Liczby zgadzają się z oryginałami w `data/cards` i tabelą w FISZKI.md.

Każdą „brakującą odpowiedź” z listy sprawdziłem skryptem przez `check()` i `cardAnswers()` z `js/check.js`: aplikacja dziś ją odrzuca. Odpowiedzi z „do rozważenia” sprawdziłem tak tylko tam, gdzie to piszę. Każdy `gap` jest dosłownym fragmentem przykładu, występuje raz i nie ucina słowa. Nie znalazłem literówek, błędów ortograficznych, treści niestosownych ani zdań niepoprawnych gramatycznie. Plików projektu nie zmieniałem.

## BŁĄD
Format: ID | jest | powinno być | dlaczego

1. czlowiek-dont-mind | `en`: „not mind something”, bez `answers`. Aplikacja uznaje „mind” i „mind something”, a odrzuca „don’t mind” | odrzucać „mind”, dodać `answers`: „don’t mind something” | „mind” znaczy coś odwrotnego niż „nie mieć nic przeciwko”. Przyczyna leży w kodzie: `cardAnswers` obcina „not ” z początku.
2. czlowiek-cup-of-tea | „not be somebody’s cup of tea”. Aplikacja uznaje „be somebody’s cup of tea” | wersji bez „not” nie uznawać | ten sam mechanizm, odwrotny sens. Obcinanie „not” opisano w FISZKI.md jako zasadę, ale w tych dwóch kartach daje fałszywe „Dobrze!”.
3. czlowiek-put-on | „put something on”, bez `answers` | dodać „put on” | FISZKI.md wymaga tego przy dopełnieniu w środku.
4. dom-put-up | „put somebody up”, bez `answers` | dodać „put up” | jak wyżej. Bliźniacza karta dom-put-something-up to ma.
5. czlowiek-reliable | pl „godny zaufania” | „niezawodny, na którym można polegać” | „godny zaufania” to „trustworthy”. Własna uwaga karty mówi „polegać na kimś”. Można też dodać „dependable”.
6. Nadmiarowe „be” w `gap`, wbrew FISZKI.md („bez be i is, jeśli da się je zostawić w zdaniu”). Czas „is/was” często nie wynika ze zdania, a luka uznaje tylko jedną wersję:
   - czlowiek-twenties: „are in their twenties” → „in their twenties”
   - czlowiek-mid-thirties: „is in her mid-thirties” → „in her mid-thirties”
   - czlowiek-ashamed: „be ashamed of” → „ashamed of”
   - czlowiek-jealous: „was jealous of” → „jealous of”
   - czlowiek-beside-yourself: „was beside herself with” → „beside herself with”
   - czlowiek-down-in-the-dumps: „been down in the dumps” → „down in the dumps”
   - czlowiek-over-the-moon: „was over the moon” → „over the moon”
   - czlowiek-good-mood: „is in a good mood” → „in a good mood”
   - czlowiek-crazy-about: „is crazy about” → „crazy about”
   - czlowiek-passionate-about: „is passionate about” → „passionate about”
   - czlowiek-attracted-to: „was attracted to” → „attracted to”
   - panstwo-spoleczenstwo-tried-for: „be tried for” → „tried for”
   - edukacja-be-late: „be late” → „late”

## BRAKUJĄCA ODPOWIEDŹ (dodać do `answers`)

**Najważniejsze: pierwsze skojarzenie z polskim hasłem albo równie częsta forma**
- zycie-prywatne-spare-time | w wolnym czasie | „in your free time”
- zycie-prywatne-get-on-with | dogadywać się z kimś | „get along with somebody”
- zycie-prywatne-easy-to-get-on-with | „easy to get along with”
- zycie-prywatne-do-the-ironing | prasować | „iron”
- zycie-prywatne-split-up | rozstać się | „break up”
- zycie-prywatne-rely-on | polegać na kimś | „depend on somebody”, „count on somebody”
- zycie-prywatne-husband-to-be | przyszły mąż | „future husband”
- zycie-prywatne-work-out | ćwiczyć | „exercise”
- zycie-prywatne-have-a-rest | odpocząć | „rest”
- zycie-prywatne-water-the-plants | podlewać kwiaty | „water the flowers”
- zycie-prywatne-go-jogging | iść pobiegać | „go running”, „go for a run”, „go for a jog”
- zycie-prywatne-turn-eighteen | „turn 18”
- zycie-prywatne-expect-a-baby | „be expecting a baby” (typowa forma)
- dom-move-house | przeprowadzać się | „move”
- dom-let-a-flat | wynajmować (komuś) | „rent out a flat”, „rent a flat out”
- dom-round-the-houses | owijać w bawełnę | „beat about the bush” (najbardziej znany odpowiednik)
- dom-stay-in | zostać w domu | „stay at home”, „stay home”
- dom-flatmate | „roommate” (zycie-prywatne-flatmate to uznaje, ta karta nie)
- czlowiek-trendy | modny | „fashionable” (dom-fashionable uznaje „trendy”, odwrotnie nie)
- czlowiek-self-confident | pewny siebie | „confident”
- czlowiek-frightened | przestraszony | „scared”
- czlowiek-annoyed / czlowiek-annoying | „irritated” / „irritating”
- czlowiek-stressed-out | zestresowany | „stressed”
- czlowiek-self-centred | egocentryczny | „egocentric”, „self-centered”
- czlowiek-bright | bystry | „clever”
- czlowiek-look-up-to i czlowiek-admire | obie „podziwiać” | uznawać nawzajem
- czlowiek-suit | pl „pasować komuś” | „suit somebody” (dziś odrzucane, choć polskie hasło ma dopełnienie)
- panstwo-spoleczenstwo-offender | przestępca | „criminal”
- panstwo-spoleczenstwo-assailant | napastnik | „attacker”
- panstwo-spoleczenstwo-testify | zeznawać | „give evidence”
- panstwo-spoleczenstwo-international-trade | handel zagraniczny | „foreign trade”
- panstwo-spoleczenstwo-commerce | handel | „trade”
- panstwo-spoleczenstwo-peacekeeping-troops | siły pokojowe | „peacekeeping forces”
- panstwo-spoleczenstwo-general-election | wybory parlamentarne | „parliamentary election”
- panstwo-spoleczenstwo-election | wybory | „elections”
- panstwo-spoleczenstwo-riot | zamieszki | „riots”
- panstwo-spoleczenstwo-burglary | włamanie | „break-in”
- panstwo-spoleczenstwo-rebellion | powstanie | „uprising”
- edukacja-notebook | zeszyt | „exercise book” (typowo brytyjskie na zeszyt szkolny)
- edukacja-compulsory | obowiązkowy | „obligatory”, „mandatory”
- edukacja-term | semestr | „semester”
- edukacja-form-teacher | wychowawca | „class teacher”, „form tutor”
- edukacja-do-an-experiment | „conduct an experiment”
- edukacja-do-research | „conduct research”, „carry out research”
- edukacja-head-for-figures | „have a head for figures”
- edukacja-do-revision | robić powtórki | „revise”

**Warianty pisowni (dziś odrzucane)**
- czlowiek-hard-working: „hardworking”
- czlowiek-easy-going: „easygoing”
- czlowiek-worn-out: „worn out”
- zycie-prywatne-soulmate: „soul mate”
- dom-flowerbed: „flower bed”
- dom-windowsill: „window sill”
- dom-do-the-washing-up: „do the washing up”
- panstwo-spoleczenstwo-free-market-economy: „free-market economy”
- edukacja-felt-tip-pen: „felt-tip” (jest tylko „felt tip”)
- edukacja-paper-clip: „paperclip”
- edukacja-home-schooling: „homeschooling”, „home schooling”
- edukacja-extracurricular: „extra-curricular”
- edukacja-a-level: „A level”

**Uwaga podaje wersję amerykańską, ale wpisana jest odrzucana**
- dom-cosy: „cozy”
- dom-tap: „faucet”
- dom-letterbox: „mailbox”
- dom-rubbish-bin: „trash can”
- dom-studio-flat: „studio apartment”
- dom-ten-storey-building: „ten-story building”
- panstwo-spoleczenstwo-offence: „offense”
- panstwo-spoleczenstwo-defence: „defense”
- edukacja-head-teacher: „principal”
- edukacja-caretaker: „janitor”
- edukacja-play-truant: „play hooky”

Podobnie, choć nie sprawdzałem tego skryptem: czlowiek-fringe („bangs”) i czlowiek-waistcoat („vest”). W czlowiek-trousers celowo nie proponuję „pants”.

**Mniej pilne**
- czlowiek-mean: „stingy”
- czlowiek-cant-stand: „can’t bear something”, „cannot stand something”
- czlowiek-crazy-about i zycie-prywatne-be-mad-about: uznawać nawzajem
- czlowiek-heartbroken: „broken-hearted”
- czlowiek-conceited: „big-headed”
- zycie-prywatne-housework: „do housework”
- zycie-prywatne-clean-the-windows: „wash the windows”
- zycie-prywatne-set-the-alarm: „set an alarm”, „set the alarm clock”
- zycie-prywatne-grow-apart: „drift apart”
- zycie-prywatne-lie-in: „sleep in”
- zycie-prywatne-single-parent-family: „one-parent family”
- zycie-prywatne-relative: „relation”
- zycie-prywatne-argue: „quarrel”
- dom-cooker: „stove”
- dom-tenancy-agreement: „rental agreement”, „lease”
- dom-pedestrian-precinct: „pedestrian zone”
- dom-mend-a-dripping-tap: „fix a leaking tap”
- dom-well-maintained: „well-kept”
- dom-do-up i dom-renovate: uznawać nawzajem
- dom-block-of-flats: „apartment block”
- dom-walking-distance i dom-outskirts: wersja bez „of” („within walking distance”, „on the outskirts”)
- panstwo-spoleczenstwo-eligible-to-vote: „be entitled to vote”
- panstwo-spoleczenstwo-go-bankrupt: „go bust”
- edukacja-deputy-head: „deputy head teacher”
- edukacja-cheat-in-an-exam: „cheat on an exam”
- edukacja-collaborate: „cooperate”
- edukacja-scrape-a-pass: „scrape through”
- edukacja-canteen: „cafeteria”

## NIENATURALNE
- dom-bunk-bed | „I always slept at the top” | „I always slept on the top bunk” (albo „on top”) | „at the top” słabo pasuje do łóżka piętrowego. `gap` bez zmian.
- dom-chest-of-drawers | „in the top part of the chest of drawers” | „in the bottom of the chest of drawers” albo inne zdanie | naturalnie mówi się „in the top drawer”. Obejście wygląda na sztuczne.

## DO ROZWAŻENIA
- dom-shower-cabin | `en` „shower cabin” | główna forma „shower cubicle”, a „shower cabin” w `answers` | w brytyjskim zwykle „cubicle”, a „cabin” brzmi jak kalka. ID bez zmian.
- panstwo-spoleczenstwo-social-benefits | „social benefits” | dodać „benefits”, „welfare benefits” | Brytyjczycy mówią „on benefits”, a „social benefits” częściej znaczy „korzyści społeczne”. „Benefits” jest dziś odrzucane.
- panstwo-spoleczenstwo-attempt | pl „próba”, przykład „an attempt on his life” | inny przykład, np. „It was her third attempt to pass the driving test”, albo dopisek „attempt on somebody’s life = zamach” | w tym zdaniu chodzi o zamach, a uwaga wyjaśnia inne użycie.
- dom-letterbox | pl „skrzynka na listy”, przykład „through the letterbox” | „skrzynka na listy, otwór na listy w drzwiach” | w przykładzie to otwór w drzwiach.
- dom-carpet i dom-rug | „dywan” i „dywanik” | carpet: „dywan, wykładzina”; rug: „dywan (na części podłogi), dywanik” | uwaga w dom-rug mówi, że „carpet” zwykle pokrywa całą podłogę, a polskie hasło tego nie pokazuje. „Rug” bywa duży.
- czlowiek-envious | uwaga „Zazdrość w związku to jealous” | „jealous” pasuje do obu znaczeń | uwaga sugeruje podział, a przykład w czlowiek-jealous (o bracie) nie dotyczy związku.
- czlowiek-vintage | „w stylu retro, z dawnych lat” | „z dawnych lat, vintage” | „vintage” to rzeczy naprawdę stare, a „retro” to nowe w starym stylu. Przykład mówi o oryginałach z lat 60.
- edukacja-term | „semestr, okres nauki” | dopisać uwagę, że w brytyjskich szkołach rok ma zwykle trzy „terms” | inaczej wygląda na dokładny odpowiednik semestru.
- edukacja-swot | „wkuwać, kujon” | „wkuwać; kujon” | czasownik i rzeczownik; inne takie karty mają średnik.
- zycie-prywatne-late-night-studying | „have a late night studying” | dodać „study late at night”, „stay up late studying” | polskie hasło prowadzi do prostszych zdań, a `answers` nie ma.
- Dwa zdania połączone samym przecinkiem: zycie-prywatne-get-dressed, zycie-prywatne-stay-up-late, dom-curtains | rozdzielić kropką lub „because” | w mowie normalne, ale w wypracowaniu to błąd interpunkcyjny.

**Dublety i niejednoznaczne polskie hasła**
- Pełne dublety to tylko „household chores” i „flatmate” w 1.2 i 1.3. FISZKI.md opisuje je jako znane.
- Pary z tym samym głównym tłumaczeniem w dziale, więc przy polskim najpierw trudno zgadnąć, o którą chodzi. Doprecyzować `pl` albo uznawać nawzajem:
  - outgoing / sociable (towarzyski)
  - modest / humble (skromny)
  - compassionate / sympathetic (współczujący)
  - good-looking / handsome (przystojny)
  - anxious / concerned (zaniepokojony)
  - baggy / loose (luźny)

## Powtarzające się wzorce
1. **Za ubogie `answers`.** To główny problem. Najczęściej brakuje zwykłego słowa na B2 (rest, iron, move, scared, trade, criminal).
2. **Synonimy między kartami działają w jedną stronę albo wcale**, np. trendy → fashionable, flatmate, admire / look up to.
3. **Wersja z uwagi nie jest uznawana**, zwłaszcza amerykańska. Raz jest w `answers` (jewelry, realize, memorize), raz nie (cozy, offense, defense).
4. **Łącznik, spacja i pisownia łączna są porównywane dosłownie.** Można to naprawić raz w `check.js`: ignorować różnicę między łącznikiem, spacją i pisownią łączną. Załatwi to prawie całą listę „Warianty pisowni”.
5. **Obcinanie „not”** w `cardAnswers` odwraca sens (2 karty).
6. **„be” w `gap`** wbrew własnej zasadzie (13 kart, z czego 11 w 1.1).
7. **„one’s”** jest uznawane tylko w kilku kartach (make-your-bed, brush-your-teeth, jog-your-memory). W lose-temper, change-your-mind, comb-your-hair i do-your-hair nie. Lepiej zamieniać „your” na „one’s” w kodzie.

Tłumaczenia, uwagi o wymowie i przyimkach oraz „fałszywi przyjaciele” są poza wymienionymi miejscami poprawne.
