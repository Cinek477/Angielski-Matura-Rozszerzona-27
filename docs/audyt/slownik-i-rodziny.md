<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

## Zakres
- **Przeczytane w całości, linia po linii:** `slownik.txt` (5126 wpisów) i `rodziny.txt` (69 rodzin), a także `js/translate.js` i `js/views/slowotworstwo.js`. Z `docs/TRESCI.md` tylko formaty rodzin, słownika i tekstów.
- **Użycie w treściach:** sprawdziłem ok. 500 wieloznacznych form, nie wszystkie 5126. Skrypt poza projektem odtwarza dopasowanie z `translate.js`: najdłuższy zwrot wygrywa, a `glossary` ma pierwszeństwo. Przy „X w Y” żaden `glossary` nie ratuje sytuacji. ID jest dosłowne, cytaty bywają skrócone.
- **Pliki projektu:** nic nie zmieniłem.
- **Co widzi uczennica:** dymek pokazuje tylko `pl` i `base`. Błędne `pos` jej nie szkodzi, to porządek w danych.

## 1. Najważniejsze, systemowe

**błąd | „Dodaj do fiszek” w `translate.js`**
- Jest: zapis `en: d.base, pl: d.pl`, czyli forma podstawowa z tłumaczeniem formy odmienionej.
- Skutek: fiszki typu „go out = zgasły”, „burn = oparzyła”, „steal = ukradnie”, „move out = wyprowadziła się, wyprowadził się”, „eat = jeść (II forma)”, „win the cup = zdobyła puchar”.
- Dotyczy: 786 jednowyrazowych form odmienionych i części zwrotów.
- Powinno być: na fiszkę trafia tłumaczenie formy podstawowej (np. pole `basePl` albo `pl` wpisu, w którym form = base).

**błąd | `tools/sprawdz.mjs` zaniża braki**
- Słowo uchodzi za znane, gdy jest częścią dowolnego zwrotu. „health” liczy się przez „health care”, a samo „health” nie ma tłumaczenia.
- Tak ukrytych jest ok. 610 form, m.in. enough, during, however, though, rather, save, charge, result, opinion, recover, manage.
- Skrypt nie sprawdza też `data/listening` i `data/srodki`, choć transkrypcja po sprawdzeniu ma tłumacza. To ok. 190 kolejnych form (amount, certain, decide, capable, length, otherwise, maintain).

## 2. Słownik: tłumaczenie fałszywe w realnych zdaniach
Wzór: waga | wpis | jest | powinno być | gdzie i dlaczego

- błąd | went out | zgasły | wyszedł, wyszła; zgasło | 8 z 10 użyć to wychodzenie (czasy-przeszle-041, -079, -123, okolicznikowe-100). Pasuje tylko w cke-4-dark.
- błąd | used to | kiedyś (miał zwyczaj) | dodać: be/get used to = być przyzwyczajonym, przyzwyczaić się | skladnia-051 „I’m not used to ___”, used-to-would „I’m not used to…”. Dymek przeczy lekcji. Najlepiej osobne wpisy „not used to”, „get used to”, „were used to”.
- błąd | kind of | rodzaj | miło z czyjejś strony (it’s kind of him/you) | there-it-032, emphasis „How kind of you!”, it-is „It was kind of you to invite me”.
- błąd | in the country | na wsi | też: w kraju | czlowiek-regard-as „the best singer in the country”, js-5-zdania-4, cke-2-losing-team, cke-4-museum.
- błąd | swallow | jaskółka | też: połykać | transkrypcja sl-4-judge „I don’t swallow any of them”.
- błąd | close | blisko; bliski | dodać: zamykać | czasy-przyszle-015, modalne-1-120, skladnia-050, clauses-purpose, present-for-future, cke-1-village, cke-4-dark.
- błąd | missed | opuścić (III forma) | też: spóźnić się na; nie trafić; tęsknić | modalne-2-033, okolicznikowe-062, tabele-062 (autobus), podroze-stuck-in-traffic (lot).
- błąd | neither | żadna (z dwóch) | też nie (Neither do I); żaden z dwóch; neither… nor = ani… ani | ponad 20 użyć w so-neither i rozlaczne-031 do -054.
- błąd | left | odjechać, wyjść, zostawić (przeszłość) | dodać: lewy, lewo; pozostały | czlowiek-mole „left cheek”, dzierzawcze-emfaza-021 „on the left”, rzeczownik-031 „juice left”.
- błąd | lie | leżeć | dodać: kłamać | be-going-to „I’m not going to lie”, mowa-zalezna-080, irregular-verbs „lie, lied, lied”.
- błąd | lying | leżeć | dodać: kłamać | reporting-verbs „accused him of lying”, cke-3-night-shift „I considered lying”.
- błąd | lift | winda | dodać: podnosić | przyslowki-003 „He can hardly lift it”, cke-1-audition.
- błąd | light | światło; lekki; jasny | dodać: zapalić | cke-1-last-train „can’t light that”, nieregularne-light.
- błąd | floor | podłoga | dodać: piętro | tabele-164 „What floor do you live on?”, zakupy-escalator, tables-numbers.
- błąd | once | kiedyś | dodać: raz; gdy już | okolicznikowe-023 i -025 „Once you try it”, cke-1-audition „not once”.
- błąd | opposite | przeciwieństwo | dodać: naprzeciwko; przeciwny | przyimki-054, cke-1-village „opposite the post office”, cke-1-last-train, cke-4-wallet.
- błąd | matter | mieć znaczenie | dodać: sprawa; What’s the matter? = co się stało? | rzeczownik-077, articles-a-the, cke-1-last-train.
- błąd | coach | trener | dodać: autokar | czasy-terazniejsze-034 „The coach leaves at seven o’clock”.
- błąd | hall | przedpokój | dodać: sala, hol | tabele-159 „students in the hall”, cke-1-repair „church hall”.
- błąd | land | wylądować | dodać: ziemia, teren | cke-1-village „the land was given back to nature”, cke-2-goats.
- błąd | pan | garnek | patelnia; rondel | zywienie-vegetable-oil i zywienie-pan (olej na patelni).
- błąd | mouth | usta | bez zmian. „burning” obok: płonący, dodać: palić, piec (o twarzy, ustach) | cke-4-wallet „His face was burning”.
- błąd | burnt | oparzyła | poparzyć, przypalić, spalić (II i III forma) | nieregularne-burn „I’ve burnt the toast!”. Do tego niejednolite z „burned”.
- błąd | stuck | zacięty | dodać: przykleić (II i III forma od stick) | nieregularne-stick „She stuck the photo on the wall”, cke-4-wallet.
- błąd | condition | stan | dodać: warunek | cke-1-village „on one condition”, warunkowe-117.
- błąd | demand | popyt | dodać: żądać | cke-2-losing-team „Rather than demand an apology”.
- błąd | causes | przyczyny | dodać: powoduje | rodzina-secure „Job insecurity causes stress”.
- błąd | damage | uszkodzić | dodać: szkody, zniszczenia | rodzina-imagine „The damage was unimaginable”.
- błąd | heat | podgrzać | dodać: upał, gorąco | cke-2-goats „complain about the heat”.
- błąd | drinks | napoje | dodać: pije | czasy-terazniejsze-044 „She never drinks coffee”, -030, -058.
- błąd | reports | raporty | dodać: donosi, relacjonuje | cke-3-bells. To samo „report” w cke-4-museum „so the staff report”.
- błąd | introduced | przedstawiła | dodać: wprowadzić | cke-1-repair „The rule was introduced”, cke-3-robot.
- błąd | suppose | przypuśćmy, że | dodać: przypuszczać | cke-4-witness „I don’t suppose you noticed”.
- błąd | take off, took off | wystartować; wystartował (o samolocie) | dodać: zdjąć (ubranie, okulary) | modalne-1-062 „take off your shoes”, cke-3-interview.
- błąd | turned over | wywrócić się | dodać: odwrócić (kartkę) | cke-3-interview.
- błąd | pointed | wskazał | dodać wpis „pointed out” = zwrócił uwagę | cke-1-slow-line, cke-2-pie.
- błąd | apart | od siebie, z dala | dodać wpis „apart from” = oprócz | cke-3-bells.
- błąd | hearing | słuch | dodać wpis „hearing from” = wiadomość od | verb-ing „look forward to hearing from you”, ważny zwrot do maila.
- błąd | goals | cele | dodać: gole | cke-2-losing-team „scored five goals”.
- błąd | strings | struny | dodać: sznurki | transkrypcja sl-2-bridge.
- błąd | judge | oceniać | dodać: sędzia | js-3-piano „a judge and a man”.
- błąd | raised | podniósł | dodać: wychować; zebrać (pieniądze) | modal-deduction-past „You raised three children alone”.
- błąd | fit | pasować | dodać: w dobrej formie, wysportowany | modalne-1-086 „to be fit”, cke-1-slow-line „A fit cyclist”.
- błąd | bright | jaskrawy, jasny | dodać: bystry | czlowiek-bright „a bright student”.
- mylące | surprised | zaskoczyć (przeszłość) | zaskoczony; zaskoczył | adjective-ed-ing „He seems surprised by the news”.
- mylące | further | kolejny, dalszy | dodać: dalej | transkrypcja sl-2-languages „got further than I did”.
- mylące | for years; for hours | od lat; od wielu godzin | (od) wielu lat; przez wiele godzin | przy Past Simple „od” jest błędne: kultura-portrait „sat for hours”, zycie-prywatne-chat, kultura-fake.
- mylące | the news | wiadomości (w telewizji, radiu) | dodać: wiadomość, nowina | nouns „What’s the news?”, czasy-przeszle-066.
- mylące | spend | spędzać | dodać: wydawać | dom-limited-budget, okolicznikowe-142.
- mylące | professional | zawodowiec, zawodowa sportsmenka | zawodowiec; zawodowy, profesjonalny | brak przymiotnika.
- mylące | brush | pędzel | pędzel, szczotka | okolicznikowe-060 „to clean shoes”.

**Do rozważenia (znaczenie zbyt wąskie, dziś pasuje do zdania):**
- society: dodać społeczeństwo. **To najważniejsze słowo z tej grupy.**
- promotion: awans; property: własność; circulation: krążenie
- compass: kompas; court: kort, boisko; stage: etap; strike: uderzyć
- medicine: lek; crash: wypadek, rozbić się; disaster: katastrofa
- company: towarzystwo; director: reżyser; comfort: wygoda
- position: pozycja; steam: para; iron: żelazo, prasować
- pickled cucumber: dziś „kiszony”, lepiej „konserwowy, kiszony”

## 3. Słownik: forma i `base`
- błąd | dared | base „dared”, rzucili wyzwanie | base „dare” | sl-4-phones.
- błąd | proposed | base „proposed” | base „propose” | trafi tak na fiszkę.
- błąd | liczba mnoga jako base: bats, beehives, brakes, cupboards, dunes, horror films, jumpers, keepers, mattresses, mosquitoes, penguins, sacks, seeds, speakers, strangers, tyres | base w liczbie pojedynczej | w słowniku są osobno „cupboard”, „jumper”, „mattress”, „mosquito”, „stranger”, „tyre”, „horror film”.
- błąd | part in | base „take part in something”, pl „udział w” | wpis „took part in” = brać udział w | base i pl nie pasują, „took” zostaje poza dymkiem.
- błąd | effect on | base „have an effect on”, pl „wpływ na” | base „effect on” albo pl „mieć wpływ na”.
- błąd | leather | noun, skórzany | skóra; skórzany.
- błąd | cv, pe | base małą literą | „CV”, „PE” | base trafia na fiszkę i do odczytu.
- błąd | manages | zarządzać | zarządza | sąsiednie „works”, „pays” mają 3. osobę. Tak samo: attends, compares, conveys, denies, detests, employs, involves, snores, supervises, uploads, adores.
- błąd | steals | ukradnie | kradnie. „making” | robi, przygotowuje | robić (forma -ing).
- błąd | forma mnoga przetłumaczona w pojedynczej: adolescents, ancestors, beliefs, builders, casualties, civilians, classmates, coursebooks, cushions, felt-tip pens, fingerprints, fitted carpets, hidden charges, inhabitants, mates, nationalities, net curtains, offenders, pensioners, portions, relatives, residents, roots, silent films, skyscrapers, sleeves, wheels, youngsters | liczba mnoga.
- mylące | make a wish | pomyśl życzenie | pomyśleć życzenie | bezokolicznik jak w innych.
- mylące | formy przeszłe bez oznaczenia, w bezokoliczniku: invented, discovered, destroyed, killed, deleted, rejected, examined, evicted, collided, fainted, humiliated, imprisoned, diagnosed, perceived, trembled i in. | dopisać „(przeszłość)” jak w pozostałych.
- mylące | przypadkowy rodzaj, np. expected „spodziewała się”, closed two „zamknęła”, criticised „skrytykowała”, hated „nie znosiła” | „spodziewać się (przeszłość)”.
- `pos` (niewidoczne dla niej): unless, whereas, wherever, provided to spójniki, nie preposition. „expelled him from school” i „persuade us to” mają `word`. Te same typy raz mają `word`, raz `noun`/`verb`.
- Dubli form nie ma. Literówek w polskim nie znalazłem.

## 4. Luki
`translate.js` **nie zna odmiany**, dopasowuje tylko dokładną formę. Każda brakująca forma jest więc naprawdę niedostępna: jest „manager”, nie ma „manage”; jest „experience”, nie ma „experienced”.

**Skala (szacunek):**
- Z 1414 odpada ok. 300-350: nazwy własne, narodowości, miesiące, liczebniki, celowe błędy (buyed, gooder, hisself).
- Zostaje ok. 1050-1100 form. Co najmniej 200 to odmiana słowa, które już jest w słowniku.
- Realnie warto dodać ok. 400-500 słów, plus ok. 150 z ukrytych 610.
- Brakuje też 202 słów z samych rodzin, w tym podstaw: confident, depend, decide, responsible, knowledge.

**60 najważniejszych (żadnego nie ma jako osobnego wpisu):**
actually, afterwards, amount, apparently, appearance, appreciate, average, aware (brak też w treściach, można pominąć), awake, belong, bother, certain, charge, claim, completely, confident, critical, decide, definitely, depend, discover, disturb, during, enough, expect, experienced, explanation, fail, fewer, former, hopefully, however, immediately, improve, including, knowledge, length, likely, manage, mention, mistaken, necessarily, notice, nowadays, obvious, opinion, otherwise, particular, permission, previous, properly, purpose, quite, rather, recent, recover, refuse, remind, supposed, whether.

Następne: result, satisfied, seem, shame, shift, slightly, spread, strength, suffer, suitable, though, tradition, unable, unusual, valuable, widespread.

## 5. Rodziny słów
Wszystkie formy istnieją. Każdy przykład zawiera swoją formę, a `parts` składają się w słowo (sprawdzone skryptem). Uwagi są prawdziwe.

- błąd | rodzina-expect, expectation | „The hotel didn’t meet our expectation.” | „…our expectations.” | w tym zwrocie liczba mnoga. Uwaga: ćwiczenie dotyczy formy „expectation”, więc lepiej inne zdanie, np. „There is a general expectation that prices will rise.”
- błąd | rodzina-educate, educated | „a well educated woman” | „a well-educated woman” | łącznik przed rzeczownikiem.
- błąd | rodzina-different, indifferent | `negative: true`, ekran pokazuje „przeciwieństwo” | bez `negative` | „obojętny” to nie przeciwieństwo „inny”. Warto dać uwagę jak przy invaluable.
- mylące | misuse, misinformation, undervalue, weightless | podpis „przeciwieństwo” | np. „z przedrostkiem lub przyrostkiem zmieniającym sens” | nadużywać nie jest przeciwieństwem używać.
- błąd | rodzina-weigh, weightless | weigh+tless | weigh+t+less | przyrostek „-tless” nie istnieje, a „weight” dzieli się weigh+t.
- błąd | rodzina-govern, governmental | govern+mental | govern+ment+al.
- mylące | sklejone przyrostki | care+fully, hope+fully, care+lessness, danger+ously, attract+ively, compet+itively, environment+ally, expect+edly, educat+ional, person+ally, friend+liness | care+ful+ly, care+less+ness itd. | obok jest poprawnie succe+ss+ful+ly, fortun+ate+ly, deci+sive+ly.
- mylące | rodzina-think | thoughtful, thoughtless w jednym kawałku | thought+ful, thought+less | animacja nie pokazuje przyrostka.
- mylące | rodzina-similar, dissimilar | „The two cases are not dissimilar.” | np. „The two sisters are dissimilar in character.” | podwójne przeczenie znaczy „podobne”.
- do rozważenia | rodzina-expect, expected | „The expected result was much better.” | „The train did not arrive at the expected time.” | obecne zdanie jest niejasne.
- do rozważenia | valueless | rzadkie; dopisać w uwadze „worthless”.
- brak | ważne formy: able → **inability**; obey → **disobedience**; produce → **producer**; satisfy → **dissatisfaction**, satisfying; depend → **independently**; appear → apparent; rely → reliance; care → caring; vary → variation; imagine → unimaginative; sense → nonsense, sensitivity; confident → self-confident; use → unused, reuse.
- do rozważenia | rodzina-wealth ma jedną formę (wealthy), słaba jako ćwiczenie „zbuduj rodzinę”.

## 6. Powtarzające się wzorce
1. Tłumaczenie pisane pod jedno zdanie obowiązuje globalnie. Lek: w słowniku 2-3 główne znaczenia, wąskie tylko w `glossary`.
2. Homografy z jedną częścią mowy: close, lift, land, light, judge, demand, causes, damage, drinks, reports.
3. Czasowniki frazowe z jednym znaczeniem: went out, take off, turned over.
4. Niejednolite `pl` form odmienionych: raz „(przeszłość)”, raz forma osobowa, raz goły bezokolicznik. Razem z fiszkami z tłumacza daje to złe pary.
5. Liczba mnoga jako `base` albo z polskim tłumaczeniem w pojedynczej.
6. Słowa z rodzin i części zwrotów nie mają własnych wpisów, a raport braków tego nie pokazuje.

**Kolejność napraw:** fiszki z tłumacza → sekcja 2 → `base` i liczba z sekcji 3 → 60 słów i 202 słowa z rodzin → poprawki w rodzinach → `sprawdz.mjs`.
