<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

**Przeczytane w całości, linia po linii (1229 kart):** nauka-technika 206, praca 251, zakupy 225, zywienie 292, zdrowie 255. Liczby zgadzają się z oryginałami JSON.

**Sprawdzone skryptem:**
- Każdy `gap` występuje w przykładzie i żaden nie ucina słowa.
- W tych działach nie ma dwóch kart o tym samym `pl` ani o tym samym `en`. Powtórki `en` między działami mają inne znaczenia.
- Każdą brakującą odpowiedź z listy przepuściłem przez `check()` i `cardAnswers()`. Dziś żadna nie jest uznawana. Oznaczenie (P) = aplikacja pisze „Prawie! Sprawdź pisownię”, choć odpowiedź jest poprawna.

Nie znalazłem literówek ani treści niestosownych. Żadna karta nie uczy błędnego słowa; główny problem to brakujące `answers`.

## 1. Błędy
- błąd | zywienie-poultry | „Chicken, duck and other poultry **is** cheaper than beef.” | „…**are** cheaper than beef” albo „Poultry, such as chicken and turkey, is usually cheaper than beef.” | podmiot złożony wymaga liczby mnogiej; kaczka zwykle nie jest tańsza od wołowiny, więc lepsza druga wersja
- błąd | zakupy-shop-around | answers: „go round the shops” | usunąć | to „chodzić po sklepach”, a nie porównywanie ofert
- błąd (zasada `gap`) | praca-lay-off | gap „were laid off” | „laid off” | FISZKI.md: bez „be”, jeśli da się je zostawić w zdaniu

## 2. Nienaturalne
- nauka-technika-reject-a-hypothesis | „The results were different than expected” | „The results were not what they had expected” albo „different from what they had expected” | „different than” to wariant amerykański. Po zmianie sprawdzić `glossary` „expected”
- nauka-technika-lose-connection | „you often lose internet connection” | „lose **your/the** internet connection” | brakuje określnika. Dodać answers „lose the internet connection”
- zakupy-card-verification-number | „…number is the three numbers on the back of your card” | „…is the three-digit number on the back of your card” | „number is the three numbers” brzmi źle i powtarza słowo z luki
- zywienie-pumpkin | „We cut a face in a pumpkin” | „We carved a face into a pumpkin” | stała kolokacja
- zywienie-cauliflower | „looks like a white broccoli” | „looks like white broccoli” | „broccoli” jest niepoliczalne
- zdrowie-thigh | „His trousers were tight around each thigh.” | „His trousers were too tight around the thighs.” (gap „thighs”) | „each thigh” brzmi sztucznie
- zdrowie-diagnose | „Doctors diagnosed diabetes when he was twelve.” | „He was diagnosed with diabetes when he was twelve.” | naturalny wzór i przydatny przyimek „with”

## 3. Brakujące odpowiedzi

**nauka-technika**
- up-to-date → „up to date” (po czasowniku to standardowy zapis, jak w przykładzie)
- awarded-nobel-prize → „win / receive the Nobel Prize”
- research-findings → „findings”
- combustion-engine → „combustion engine”
- camcorder → „video camera”
- satnav → „sat nav” (P)
- e-waste → „electronic waste”
- appliance → „household appliance”, „domestic appliance”
- browse-the-internet → „browse the web”, „surf the web” (P)
- browser → „web browser”, „internet browser”
- social-networking-site → „social network”
- type-in-password → „enter a password”, „type your password”
- run-down → „go flat”
- power-cut → „power failure”, „blackout”
- backup → „backup copy”
- restart-a-computer → „restart the / your computer”

**praca**
- company → **„firm”** (najbliższe polskiej „firmie”)
- employee → „worker”
- pharmacist → „chemist”
- counsellor → „therapist”, „counselor” (P)
- career-advisor → „careers adviser” (P; częsta pisownia brytyjska)
- dustman → „binman”, „bin man”
- ceo → „chief executive officer” (podane w note, a nieuznawane)
- run-business → „run a business”, „run your own company”
- set-up-a-company → „set up a business”, „found a company”
- work-on-your-own → „work alone”, „work by yourself”
- close-down → „close a company”, „shut down a company”
- job-market → „labour market”
- job-seeker → „jobseeker” (P)
- applicant → „candidate”, „job applicant”
- letter-of-reference → „letter of recommendation”, „reference letter”
- be-qualified → **„have qualifications”** (dosłownie „mieć kwalifikacje”)
- opportunity → „chance”
- offered-a-job → „get / receive a job offer”
- turn-down-an-offer → „refuse / decline an offer”
- employ → **„hire”**
- off-sick → „be on sick leave”
- on-holiday → „be on leave”
- go-on-leave → „go on holiday”
- pay-rise → „get a rise”, „get a raise” („a raise” jest w note)
- fire → „dismiss somebody”
- get-the-sack → „get fired”, „be fired”
- make-redundant → „lay off” (bez dopełnienia)
- be-promoted → **„get a promotion”** (dosłownie „dostać awans”)
- training-session → „training”, „training course”
- lead-a-team → „manage a team”
- badly-paid → „poorly paid”, „low-paid”
- repetitive → „monotonous”
- committed → „dedicated”
- highly-skilled → „highly qualified”

**zakupy**
- market-stall → „stall”
- range-of-products → „product range”
- beauty-products → **„cosmetics”**
- make-up → „makeup” (P)
- clothing → **„clothes”**
- menswear → „men’s clothes / clothing”
- womenswear → „women’s clothes / clothing”
- trolley → „shopping trolley”
- second-hand → „used”, „second hand” (P)
- two-for-one → „two for one”, „buy one get one free” bez przecinka (P)
- free-of-charge → **„free”**
- accept-credit-cards → „accept cards”, „take cards”
- persuade → „convince somebody to do something”
- launderette → „laundrette” (P)
- sell-by-date → „out of date”, „expired”
- offer-a-solution → „suggest / propose a solution”
- owe → „owe somebody”, „owe somebody money”
- pay-off-a-loan → „repay / pay back a loan”
- put-money-aside → „set money aside” (P), „put aside money”
- rainy-day → „save for a rainy day”
- change-money → „exchange money” (P), „exchange currency”
- balance → „account balance”, „bank balance”
- card-verification-number → „CVV” (jest w samym `pl`), „security code”
- barcode → „bar code” (P)

**zywienie**
- wholemeal → „whole wheat” (jest w note), „wholewheat”
- dairy-products → „dairy”
- mashed-potatoes → „mashed potato” (P)
- heat → „heat up”, „warm up”
- napkin → „serviette”
- junk-food → „unhealthy food”
- cut-down-on → „cut back on something”
- speciality → „specialty” (P; jest w note)
- takeaway → „takeout” (jest w note)
- eat-in → „eat at home”
- overdone → „overcooked”
- spicy → „hot”
- sparkling-water → „fizzy water”

**zdrowie**
- gp → **„family doctor”**, „general practitioner” (drugie jest w note)
- a-and-e → „ER” (jest w note), „emergency room”, „emergency department”
- extract-a-tooth → „take a tooth out” (jest w note), „take out / pull out a tooth”
- in-good-shape → „be fit”
- out-of-shape → „be unfit”
- manage-stress → „cope with stress”
- check-up → „go for a check-up” (`pl` mówi „iść na”)
- well-being → „wellbeing” (P)
- vomit, throw-up → „be sick” (najzwyklejsze brytyjskie)
- rash → „get a rash”, „break out in a rash”
- shivers → „the shivers”
- tremble → „shake”
- high-blood-pressure → „hypertension”
- infection → „infect somebody” (dosłownie „zarazić kogoś”)
- die-of → „die from something”
- remedy → „home remedy”
- hospital-ward → „ward”
- refer-to-specialist → „refer to a specialist”
- leukaemia → „leukemia” (P); diarrhoea → „diarrhea” (P); general-anaesthetic → „general anesthetic” (P)

## 4. Do rozważenia
- praca-competitive | pl „ambitny, lubiący rywalizację” | „lubiący rywalizację, nastawiony na rywalizację” | „ambitny” to „ambitious”; wpisane „ambitious” będzie błędem
- nauka-technika-crash i freeze | oba mają „zawiesić się” | crash: „paść, nagle przestać działać (o komputerze, programie)” | „zawiesić się” to dokładniej „freeze”; tam dodać też „hang”
- zdrowie-infection | en „pass on an infection”, pl „zarazić kogoś” | „przekazać komuś zakażenie, zarazić” | obecne `pl` prowadzi do „infect somebody”
- praca-work-to-deadlines | „pracować pod terminy” | „pracować z wyznaczonymi terminami” | niezręczne po polsku
- zywienie-mouth-watering | „apetyczny, że aż ślinka cieknie” | „tak apetyczny, że aż ślinka cieknie” | brakuje „tak”
- nauka-technika-research-findings | „published in a scientific magazine” | „scientific journal” | wyniki badań publikuje się w „journal”
- nauka-technika-steam-engine | „The first trains were pulled by a steam engine.” | „by steam engines” (gap „steam engines”) | zgodność liczby
- nauka-technika-satnav | note „Częściej słychać dziś „GPS”” | „Mówi się też „GPS”” | w brytyjskim angielskim „satnav” jest nadal bardzo częste
- zakupy-cash-machine | note „W skrócie i w USA „ATM”” | „W USA „ATM”” | ATM nie jest skrótem od „cash machine”
- zdrowie-shivers | „She had a high temperature and shivers.” | „…and the shivers” | tak mówi się najczęściej
- zdrowie-well-being | answers „wellness” | usunąć | to raczej „zdrowy styl życia, odnowa”, a nie samopoczucie
- nauka-technika-carry-out-research („przeprowadzać badania”) i edukacja-do-research („prowadzić badania”) | praktycznie dublet | w karcie edukacja-do-research dodać answers „carry out research”, „conduct research”
- Luka częściowo zdradzona w dalszym zdaniu | praca-ticket-inspector („…my ticket”), nauka-technika-nuclear-physics („…nuclear power”), nauka-technika-flat-screen („heavy screen”), zakupy-card-verification-number („numbers… card”) | przeredagować przy okazji

## 5. Powtarzające się wzorce
1. **Łącznik.** `norm()` go nie wyrównuje. 36 kart z tych działów nie uznaje zapisu ze spacją, m.in. full-time, part-time, well-paid, well-organised, well-trained, cutting-edge, up-to-date, second-hand, stir-fried, low-fat, gluten-free, short-sighted, life-threatening. Po czasowniku zapis bez łącznika bywa wręcz standardem („The job is well paid”). Najtaniej naprawić raz w `js/check.js`: traktować „-” jak spację w obu porównywanych tekstach. Pisownię łączną (wellbeing, makeup) i tak trzeba dopisać do `answers`.
2. **Forma z note nieuznawana przy wpisywaniu:** chief executive officer, general practitioner, ER, a raise, whole wheat, specialty, takeout, take a tooth out. Warto przejrzeć tak wszystkie note we wszystkich działach.
3. **Pisownia amerykańska niekonsekwentnie.** Analyze, fiber i dietitian są uznane, a leukemia, diarrhea, anesthetic, counselor, specialize i specialty nie.
4. **Przedimki i zaimki** (a / the / your). „Restart the computer” zamiast „restart a computer” to błąd, choć `pl` nie daje wskazówki, a w samej luce jest „the”. Dotyczy wielu kart typu „czasownik + a/your + rzeczownik”.
5. **Szyk phrasal verbs.** „Switch on something” nie przechodzi, choć „switch something on” i „switch on” tak. To samo dotyczy innych kart „czasownik + something/somebody + przysłówek”. Też najlepiej rozwiązać w kodzie.
6. **Brak najprostszego odpowiednika**, gdy karta uczy dłuższej lub rzadszej formy: firm, hire, free, clothes, cosmetics, worker, chance. To najbardziej zniechęca, bo ktoś, kto zna słowo, dostaje „Jeszcze nie”.
7. **Tryb luki nie korzysta z `answers`,** tylko z `gap` i `gapAnswers`. W przykładach switch-on i switch-off „turn on / turn off” pasuje idealnie, a jest odrzucane. FISZKI.md opisuje to jako świadomą decyzję, więc nie liczę tego jako błędu. Kod uznaje już `gapAnswers` w każdej karcie, więc można je dodać tam, gdzie synonim jest równie dobry.

Nie zmieniłem żadnych plików projektu; dwa skrypty pomocnicze są tylko w scratchpadzie.
