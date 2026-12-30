<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

## Zakres

**Przeczytane w całości:**
- `docs/TRESCI.md`, `docs/WYMAGANIA.md`, `docs/DZIALY.md`, `docs/PLAN.md`
- `js/check.js` oraz `js/views/`: `arkusz.js`, `pisanie.js`, `ustna.js`, `start.js`
- `data/texts/` (4 zestawy i 2 krótkie teksty), `data/listening/` (4), `data/srodki/` (6), `data/dictations/`, `data/speaking/`, `data/writing/`, `data/sections.json`

**Częściowo:** `czytanie.js`, `sluch.js` i `srodki.js` (długie linie ucięte), z `store.js` tylko linie o wersji zapisu.

**Nieodsłuchane:** żadne z 36 nagrań. Sprawdziłem tylko, że pliki istnieją i że liczba znaczników `times` zgadza się z liczbą wypowiedzi. Zgodności głosu z tekstem nie potwierdzam.

**Metoda:** każde zadanie rozwiązałem sam i porównałem z kluczem. Limity słów, `keyword`, `evidence` i działanie `check()` sprawdziłem skryptem. Plików projektu nie zmieniałem.

**Wynik ogólny:** nie znalazłem żadnego błędnego klucza. Problemy to ocenianie „prawie dobrych” odpowiedzi, kilka zadań z drugą poprawną opcją i braki w `answers`.

## Uwagi (waga | gdzie | jest | powinno być | dlaczego)

### Błędy w ocenianiu
1. **błąd** | `js/views/arkusz.js`, pole `q.near` (czytanie i słuchanie)
   - Jest: odpowiedź różniąca się o 1-2 litery i dłuższa niż 5 znaków dostaje punkt z komunikatem „Dobrze, ale popraw pisownię”. Przechodzą przez to odpowiedzi o przeciwnym sensie. Potwierdzone skryptem:
     - `sl-4-judge-4`: „popular”, „successful” (klucz: unpopular, unsuccessful)
     - `cke-4-witness-3`: „can hear very well”, „can hear well” (klucz: can’t hear…)
     - `cke-4-no-prices-1`: „realistic”, „reasonable”, „rational” (klucz: unrealistic, unreasonable, irrational)
     - `cke-4-no-prices-2`: „had an assistant” (klucz: had no assistant)
     - `cke-1-slow-line-3`: „lovely” (klucz: lonely)
     - `cke-3-clowns-1`: „send away”, choć samo wyjaśnienie wymaga III formy
   - Powinno być: nie zaliczać z automatu, gdy różnica dotyczy przeczenia (un-, in-, ir-, not, n’t, no) albo gdy wpisane słowo jest innym istniejącym słowem. Najprościej: przy „prawie” nie dawać punktu, tylko pokazać przycisk „Moja odpowiedź znaczy to samo”.
   - Dlaczego: CKE odrzuca błędy zmieniające znaczenie, a w wyrazach o wysokiej frekwencji wymaga pełnej poprawności (informator, 1.3.6).
2. **niezgodne z CKE** | nazwiska z literowania: `sl-1-lighthouse-3`, `sl-2-race-4` (potwierdzone); ta sama reguła dotyczy `sl-3-ghost-tour-2` i `sl-4-island-3`, ale tam ratuje je zwykle krótka długość
   - Jest: „Tolard”, „Tollart” i „Wicherley” są zaliczane.
   - Powinno być: tylko dokładny zapis (wielkość liter bez znaczenia).
   - Dlaczego: w przykładzie CKE 4.2 uznano „Ewart” i „ewart”, a „Awert”, „Edwort”, „Iwart” odrzucono.
3. **błąd** | `data/dictations/start.json`, `dyktando-date`, oraz `strip()` w `sluch.js`
   - Jest: „6:15 on 13 May” daje błąd, bo `strip` usuwa dwukropek z odpowiedzi („615”), a wzorzec zostaje „6.15”. Odrzucane są też „quarter past six on 13 May” i „quarter past six on the 13th of May”.
   - Powinno być: uznawać te zapisy.

### Dwie dobre opcje
4. **dwie dobre opcje** | `js-1-lost-2` | klucz „realised”, ale „until I recognised that some of the best afternoons…” też jest poprawne (recognise that = uświadomić sobie) | zamienić „recognised” np. na „remembered to” lub „regarded” i poprawić wyjaśnienie, które mówi, że „recognise” to tylko „rozpoznać”.
5. **dwie dobre opcje** | `js-4-letter-6` | klucz „in case”, ale „I’m going to be there an hour early, unless the clock is wrong” też ma sens | zamienić „unless” np. na „in spite of”.
6. **dwie dobre opcje** | `sl-2-bridge-3` | „During the construction, Tomas had to work with ___” | odpowiedzi „grass” i „strings” też są prawdziwe, a klucz ma tylko dzieci | np. „During the construction, Tomas was told to join a group of ___”.
7. **do rozważenia** | `js-5-phonebox-2` | „decide what to do ___ it”: klucz „with”, ale „what to do about it” też da się obronić | usunąć „about”.
8. **do rozważenia** | `sl-2-talks-4`, opcja A „give results which are not accurate” | ludzie śpią dobrze, a zegarek daje 62, więc wniosek o niedokładności jest możliwy. B jest lepsze | np. „are too expensive for most patients”.
9. **do rozważenia** | `js-1-smell` | w luce 1 pasuje też „powerful memory”, a w luce 2 niezmienione „According to science” | całość ma jedno rozwiązanie tylko dlatego, że „power” jest potrzebne w luce 4, a wyraz trzeba przekształcić.

### Brakujące odpowiedzi
W środkach językowych to najważniejsze, bo tam nie ma tolerancji. W obu typach zadań zostaje przycisk samodzielnego zaliczenia.

| ID | Dopisać do `answers` |
|---|---|
| `js-2-zdania-8` (NEED) | need not book; have no need to book (5 wyrazów) |
| `js-1-zdania-6` | ought not to have told (5 wyrazów); oughtn’t to have told |
| `js-4-zdania-8` (BEEN) | has been employed |
| `js-4-zdania-9` (IF) | if I had had; if I’d had |
| `js-2-zdania-9` (FOR) | haven’t had meat for; have not had meat for |
| `js-5-zdania-8` (BE) | will be completed; is going to be finished |
| `js-5-zdania-6` | so cold a day (formalne) |
| `cke-3-interview-1` | hasn’t the faintest idea; doesn’t have the faintest idea (to dosłowny cytat z tekstu, dziś odrzucany) |
| `cke-1-audition-2` | walked into a door (też z tekstu) |
| `sl-1-lighthouse-4` | early; before schedule |
| `sl-3-ghost-tour-4` | take flash photographs; take flash photos |
| `cke-4-no-prices-2` | was short-staffed; had no other choice |
| `cke-2-losing-team-1` | print T-shirts |
| `cke-2-losing-team-4` | loses matches on purpose; loses games on purpose |
| `cke-1-slow-line-4` | take as long as now; not change |
| `sl-3-letters-1` | living at that address |

### Język i logika tekstów
10. **nienaturalne** | `js-4-mountain-4` | alpinista wpadł w śnieg, a „recovered from his illness” | po wypadku naturalne jest „injuries” | w ramce „injure” zamiast „ill”, odpowiedź „injuries”, i nowe wyjaśnienie.
11. **błąd (logika tekstu)** | `cke-1-village`, akapit 4 | „the newcomers’ children, who had never known the old houses, could not understand why their grandparents kept walking down the hill to stare at empty windows” | dziadkowie dzieci przybyszów nie mieszkali w starych domach | „Some of the younger children, who could hardly remember the old houses,…”.
12. **do rozważenia** | `cke-2-neighbour` | „for thirty-one years… had not exchanged a single word”, a dalej „She gave it to me the week we moved in” | drobna sprzeczność | np. „for thirty of the thirty-one years they had lived twelve metres apart…”.
13. **do rozważenia** | `sl-3-talks`, koniec | „As for the phone charger… he’s never coming back” | ładowarka leży w szufladzie, a zgubiony jest telefon | „As for the phone that went with that charger, I’m sorry, but it’s never coming back.” Zmiana wymaga nowego nagrania.
14. **do rozważenia** | `cke-1-audition-3` | w `answers` jest „be a copy of” | „not to be a copy of the star’s every movement” brzmi źle | usunąć.
15. **do rozważenia** | `cke-4-dark` | „two break-ins fewer than” | częściej „two fewer break-ins than”.
16. **do rozważenia** | nieużywane hasła `glossary`: `sl-1-sound` „track”, `sl-2-talks` „shift”, `sl-2-bridge` „row”, `sl-4-judge` „batch` | tych słów nie ma w tekstach | usunąć.

Faktów nieprawdziwych nie znalazłem. Podstawy historii (most z trawy odnawiany w czerwcu, sen w dwóch częściach, deszcz robiony z ryżu) są wiarygodne z mojej wiedzy, bez sprawdzania w źródłach. Osoby i miejsca są w większości zmyślone.

### Pisanie
17. **niezgodne z CKE** | `data/writing/formy.json`, `rozprawka-opinia`, struktura | „Zakończenie: Twoje stanowisko innymi słowami” | według tabeli A zakończenie, które tylko przeformułowuje tezę, jest schematyczne i dostaje 1 z 2 punktów | np. „Zakończenie: Twoje stanowisko innymi słowami i wniosek albo konsekwencja”. To samo dotyczy łagodniej `rozprawka-za-przeciw`. Warto dopisać tę pułapkę do `WYMAGANIA.md`.
18. Poza tym `pisanie.js` jest zgodne z CKE: progi 160/180/200-250/280, tabela przeliczenia treści i formy, limity przy 0 i 1 pkt, suma 13. Drobiazg: jako odradzane słowa podaje „nice” i „good”, a CKE wymienia „nice, great, interesting”.

`ustna.js` nie zawiera błędnych twierdzeń o maturze. `start.js` odlicza do 7.05.2027, poprawnie.

### Struktura i dokumentacja
19. **do rozważenia** | nagłówek „Zestawy jak na maturze” (`czytanie.js`, `sluch.js`, `srodki.js`) | zestawy mają 21, 18 i 19 punktów, a arkusz 18, 15 i 14 | dopisać jedno zdanie, że zestaw jest trochę większy niż część w arkuszu. W `srodki.js` zdanie „układ jak w przykładach CKE” jest nieścisłe, bo transformacji nie ma w przykładach dla rozszerzenia (są na liście typów).
20. **do rozważenia** | długość czytania: 1813-1849 wyrazów | CKE podaje ok. 1400-1800 | minimalnie ponad górną granicę.
21. **niespójność** | `DZIALY.md`: „Numery działów są w aplikacji widoczne i wyszukiwalne” | w `sections.json` brakuje 3.1.x, 3.2.x, 4.x, 5.x i 6, więc np. „4.2.1” nic nie znajduje | dodać działy albo zawęzić zdanie. Działy 1.1-1.14, 2.1-2.25 i 3.3.1-3.3.7 zgadzają się co do numerów i nazw.
22. **niespójność** | `DZIALY.md` (tabela „Co z tego robi aplikacja”) i `WYMAGANIA.md` (ostatnia tabela) | piszą o krótkich tekstach i dyktandach, a pełne zadania zostawiają książce | są już 4 pełne zestawy czytania i 4 słuchania.
23. **niespójność** | `PLAN.md` | przykład zapisu ma `"version": 3`, a kod i sekcja „Decyzje” wersję 4 (`reading`); „Czytanie i Słuch” w etapie 3 jest nieodhaczone, choć na górze widnieje jako działające; „godz. 9:00… potwierdzić” można zamknąć (niżej).
24. **niespójność** | `TRESCI.md` wymaga, żeby słowa z treści były w słowniku | `tools/sprawdz.mjs` kończy „Bez błędów”, ale wypisuje 1414 brakujących form. Część to imiona i słowa oczywiste, ale są też np. knitting, stove, grocery, brochure.

Liczby w „Gdzie jesteśmy” sprawdzone i zgodne: 2327 pytań, 77 tematów, 69 rodzin, 8 dyktand, 3587 kart (3470 + 117), 4/4/6 zestawów, 36 nagrań.

## Liczby z zestawów

| Część | Wyrazy (zestawy po kolei) | Punkty |
|---|---|---|
| Czytanie (z wstawionymi zdaniami) | 1837 / 1837 / 1849 / 1813 | po 21 (5+4+4+4+4) |
| Słuchanie | 1364 / 1422 / 1311 / 1304 | po 18 (6+4+4+4) |
| Środki | teksty 214-256 | po 19 (6+4+9) |

- Punktacja zgodna z `TRESCI.md`. Limity wyrazów i `keyword` są zachowane w każdej odpowiedzi wzorcowej. Każde `evidence` występuje dosłownie w tekście.
- Rozkład kluczy bez stałego wzoru:
  - czytanie, wybór: A5 B3 C5 D3
  - czytanie, dobieranie: A4 B4 C7 D5
  - słuchanie, wybór: A8 B6 C5 D5
  - środki: A6 B9 C10 D11
- W dwóch krótkich tekstach poprawna opcja ma zawsze indeks 0, ale `czytanie.js` zmienia kolejność przy wyświetlaniu.

## Porównanie z CKE

| Punkt | CKE | Projekt |
|---|---|---|
| Data i godzina | piątek 7.05.2027, 9:00 (dodatkowy termin: 2.06, 14:00) | zgodne, już potwierdzone oficjalnie |
| Czas trwania | 150 min | zgodne |
| Punkty 15 / 18 / 14 / 13 i udziały 25 / 30 / 23 / 22% | tak samo | zgodne |
| Wiązki | słuchanie 3-4, czytanie 4-5, środki 3-4 | zestawy mieszczą się w tym układzie |
| Nagranie ok. 30 min, dwa razy; czytanie 1400-1800 wyrazów | tak samo | zgodne |
| Typy zadań i limity (streszczenie 6, gramatykalizacja 4, tłumaczenie 5) | tak samo | zgodne; limit 5 przy transformacjach jest własny, bo CKE nie daje przykładu |
| Wypracowanie: 200-250 wyrazów, 2 tematy po 2 elementy, 3 formy, kryteria 5/2/3/3, tabela C, zasady 160 / 0 / 1 pkt | tak samo | zgodne (pominięta pułapka: uwaga 17) |
| Ustny: ok. 15 min, 3 zadania, 18+4+4+2+2 = 30, brak czasu na cały zestaw | tak samo | zgodne. Można dopisać: rozmowa ok. 2 min, zad. 1 do 4 min, zad. 2 do 3 min, zad. 3 do 5 min; 30 s i 1 min na zapoznanie |
| Gramatyka rozszerzenia | s. 35-44 | sprawdzone pozycje zgodne. W tabeli brakuje „The older I get, the happier I am” (u CKE tylko na rozszerzeniu) |

**Aneks na 2027:** na stronie informatorów CKE nie ma aneksu do angielskiego. Informacja o organizacji egzaminu w 2027 r. nadal odsyła do informatorów „od roku szkolnego 2024/2025”.

**Niepotwierdzone:** dokładny termin ustnego. CKE podaje zakres 6-31 maja (bez 9, 16, 23, 27 i 30), a konkretny dzień ustala szkoła.

**Źródła:**
- Harmonogram 2027 (komunikat z 20.08.2026): https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/komunikaty/2026_2027/20260820_E8_EM_Komunikat_o_harmonogramie_2027_fin.pdf
- Informacja o organizacji egzaminu 2027 (czas 150 min): https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/komunikaty/2026_2027/20260820_EM_2027_Informacja_fin.pdf
- Informator z angielskiego: https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Informatory/2024/Informator_EM_2024_angielski.pdf
- Lista informatorów: https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/
- Terminy ustnych: https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/o-egzaminie/

## Co poprawić najpierw
1. Ocenianie „prawie dobrych” odpowiedzi (uwagi 1 i 2).
2. Zadania z drugą poprawną opcją (4-6).
3. Brakujące odpowiedzi w środkach językowych.
4. Zakończenie rozprawki (17).
5. Zapis godziny i daty w dyktandzie (3).
