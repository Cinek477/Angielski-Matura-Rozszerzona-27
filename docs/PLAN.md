# Plan aplikacji

Status: `[ ]` do zrobienia, `[x]` gotowe i sprawdzone w przeglądarce.
Powiązane: [DZIALY.md](DZIALY.md) (jej plan i książka), [WYMAGANIA.md](WYMAGANIA.md) (CKE), [WYGLAD.md](WYGLAD.md), [TRESCI.md](TRESCI.md), [FISZKI.md](FISZKI.md).

## Gdzie jesteśmy
**Stan na 2026-12-30:** jest działający prototyp aplikacji (`index.html`), na prawdziwym zapisie postępów. Sprawdzony w przeglądarce na 375 px i na komputerze, jeszcze nie na jej telefonie. Kod jest w publicznym repozytorium: https://github.com/Cinek477/Angielski-Matura-Rozszerzona-27. GitHub Pages nie jest jeszcze włączone.

Uruchomienie: `npx http-server -c-1`, sprawdzenie treści: `node tools/sprawdz.mjs`, sprawdzenie oceniania: `node tools/test-oceniania.mjs`.

| Działa | Jeszcze nie ma |
|---|---|
| Start, wyszukiwarka, drzewko, paski postępu, przypinanie, notatki | Łączenie słów, Parafrazy, Strategie, Mini-matura, Mapa wymagań |
| Fiszki (4 tryby, grupy, mix działów, tylko „nie umiem”, dowolna liczba kart), powtórki, własne listy | zestaw mylących się słów |
| Gramatyka: 2.1-2.25 (77 tematów, scenki, w 2.25 tabele do powtórki), mix działów | |
| Quizy: 11 typów zadań, 2327 pytań, w tym 2310 do 2.1-2.25 (30 na temat) | scenki, opis ilustracji i wybór w części ustnej |
| Środki językowe (6 zestawów maturalnych), Słowotwórstwo (69 rodzin), Czytanie (4 zestawy maturalne po 5 tekstów i 2 krótkie teksty), Słuchanie (4 zestawy maturalne, 8 dyktand), Pisanie (20 tematów, 12 wzorcowych prac, 4 prace do oceny, 140 ćwiczeń, 56 fiszek ze zwrotami), Próbna matura (2 całe arkusze), Rozmowa wstępna | PWA i offline |
| Tłumacz, zeszyt błędów, eksport i import | |

**Teraz:** właściciel ogląda prototyp i zgłasza uwagi. Przerobione na kafelki: lista działów słówek i gramatyki oraz ekran działu słownictwa. Fiszki będą robione w osobnym czacie według [FISZKI.md](FISZKI.md).

**Następny krok:**
- Fiszki: wszystkie działy 1.1-1.14 gotowe, razem 3470 kart w grupach. Do tego 117 czasowników nieregularnych (2.25). Drugie sprawdzenie zdań i tłumaczeń zrobione 2026-12-30.
- Gramatyka: 2.1-2.25 są gotowe, czyli cała gramatyka z książki. Zostało drugie sprawdzenie zdań i dopuszczalnych odpowiedzi.
- Audyt wyglądu i całej treści zrobiony 2026-12-30. Poprawione są ocenianie, zadania (gramatyka, zestawy maturalne), fiszki, słownik, rodziny słów, teoria i wygląd. Lista poprawek: [audyt/README.md](audyt/README.md).

## Jak ma z niej korzystać
- **Robi dział w książce** → wpisuje jego numer i ma słówka, animację i ćwiczenia do tego działu.
- **Nie rozumie konstrukcji** → ogląda animację i od razu ćwiczy.
- **Nie zna słówka** → dotyka go, widzi tłumaczenie i dodaje do fiszek.
- **Popełniła błąd w książce** → dopisuje go w kilka sekund, a on wraca w powtórkach.
- **Ma 5 minut** → robi zaległe powtórki na telefonie.

## Moduły a punkty na maturze
| Część egzaminu | Moduły |
|---|---|
| Słuchanie 25% | Słuch, Strategie |
| Czytanie 30% | Czytanie, Słówka, Strategie |
| Środki językowe 23% | Gramatyka, Słowotwórstwo, Łączenie słów, Parafrazy, Quizy |
| Pisanie 22% | Pisanie |
| Ustna (osobno) | Ustna |
| Wszystko naraz | Powtórki, Zeszyt błędów, Mini-matura, Mapa wymagań |

## Moduły

### 1. Start
Pulpit, nie plan dnia: wyszukiwarka, powtórki na dziś, powrót do ostatniego miejsca, przypięte działy, dopisanie błędu, dni do matury (licznik da się ukryć).

### 2. Słówka
- Zestawy 1.1-1.14 oraz **własne**, także wklejane jako lista `angielski - polski`.
- Tryby: odwracanie, wpisywanie, luka w zdaniu, ze słuchu. Angielski lub polski najpierw albo mix.
- Sesje po 5, 10, 20, 30 lub 50 kart, cała grupa albo własna liczba.
- Osobne zestawy: **mylące się słowa** (*economic / economical*, *actually* to nie „aktualnie”) i **czasowniki nieregularne** (2.25).

### 3. Gramatyka
- Działy 2.1-2.25 z numerami z książki; zagadnienia tylko z rozszerzenia mają oznaczenie.
- Układ: karty z obrazkami sytuacji → budowa → określenia czasu → przykłady i typowe błędy → częste zwroty → 10 losowych ćwiczeń z puli 30.
- Animacje: **przekształcenie** (inwersja, strona bierna, mowa zależna), **oś czasu** (czasy), **składanie** (tryby warunkowe, *wish*).
- **Porównania** tego, co się myli: Perfect i Past Simple, *used to* i *would*, *must have* i *should have*, II i III tryb.

### 4. Słowotwórstwo (3.3.7)
- **Rodziny słów** z animacją doklejania: *decide → decision, decisive, indecisive*.
- **Trzy pytania** przed luką: jaka część mowy? inna forma lub liczba? sens przeczący? Podpowiedzi z czasem znikają.
- Końcówki i przedrostki w grupach, z wyjątkami.
- Ćwiczenia: zbuduj rodzinę, wybierz formę, cały tekst jak w arkuszu.

### 5. Łączenie słów
- **Phrasal verbs** pogrupowane według znaczenia i tematu, nie alfabetycznie.
- **Przyimki** po czasownikach, rzeczownikach i przymiotnikach (*objection to, compatible with*).
- **Kolokacje**: *make / do / take / have* i pary tematyczne.
- Set leksykalny: jedno słowo do trzech zdań.

### 6. Parafrazy
Transformacje, gramatykalizacja i tłumaczenia (3.3.2, 3.3.3, 3.3.5). Pokazujemy obok siebie dwa zdania o tym samym znaczeniu i zaznaczamy, co się zmieniło. Przydaje się też w czytaniu i słuchaniu, bo poprawna odpowiedź zwykle mówi to samo innymi słowami.

### 7. Quizy
- Wszystkie typy zadań na środki językowe z arkusza oraz minidialogi (3.3.1); wybór działu, typu i długości; tryb **mieszany**.
- Pisownia jak na maturze: literówka to błąd, ale z podpowiedzią „prawie, sprawdź pisownię i końcówkę”. Pojawia się przy różnicy 1 litery (2 w odpowiedziach dłuższych niż 8 liter).
- Limit wyrazów widoczny przy polu. Wyjaśnienie po każdej odpowiedzi i link do działu.
- Uznajemy wszystkie poprawne warianty; jest przycisk „moja odpowiedź też jest dobra”.

### 8. Czytanie
- Krótkie własne teksty (150-250 słów) z tematów 1.1-1.14.
- Wstaw zdanie, znajdź parafrazę, odgadnij słowo z kontekstu, uzupełnij streszczenie.
- Po odpowiedzi podświetla się fragment, który ją uzasadnia.

### 9. Słuch
- Dyktando: zdanie w dwóch prędkościach, wpisanie, porównanie słowo po słowie.
- Formy łączone (*should've, d'you, gonna*), liczby, daty i nazwiska.
- Głos syntetyczny nie zastąpi nagrań: pełne zadania z książki i arkuszy CKE.

### 10. Pisanie
- Rozprawka „za i przeciw”, rozprawka z opinią, artykuł, list formalny: budowa, zwroty, spójniki.
- **Pracownia akapitu:** teza → argument → wyjaśnienie → przykład.
- **Zamień nudne słowo:** *nice, good, interesting* → precyzyjne i pasujące do zdania.
- Edytor: licznik liczący jak CKE (strefy 160, 180, 200-250, 280), stoper, zapis szkiców.
- **Samoocena według kryteriów CKE** przeliczana na punkty. Aplikacja nie ocenia tekstu sama i nie udaje, że potrafi.

### 11. Ustna
- Pytania do rozmowy wstępnej, scenki, opis ilustracji, wybór z uzasadnieniem.
- Zwroty ratunkowe, gdy zabraknie słowa. Stoper.
- Nagranie własnej odpowiedzi do odsłuchania. Zostaje tylko na jej urządzeniu.

### 12. Strategie
Jedna krótka karta na każdy typ zadania z działu 3: co zrobić najpierw, typowa pułapka, ile czasu poświęcić.

### 13. Mini-matura
Zestaw 10, 20 lub 40 minut z różnych części, na czas, bez podpowiedzi i tłumacza. Potem omówienie i błędy do zeszytu.

### 14. Zeszyt błędów
- Błędy z ćwiczeń trafiają tu same, z książki dopisuje je ręcznie.
- Podział na przyczyny: nie znałam, pomyliłam, literówka, źle przeczytałam polecenie.
- Błąd wraca w powtórkach, można go zamienić w fiszkę lub oznaczyć jako opanowany.

### 15. Mapa wymagań
Lista wszystkiego, czego wymaga CKE, ze stanem: nowe, w trakcie, opanowane. Odpowiada na pytanie „czego jeszcze nie ruszałam?”. Bez terminów i wyrzutów.

## Funkcje na całej stronie

### Tłumacz słówek
- **Przełącznik na górze każdego ekranu**, wybór jest zapamiętywany.
- Komputer: najechanie pokazuje dymek, kliknięcie go przypina. Telefon: dotknięcie. Klawiatura: Tab i Enter, Escape zamyka.
- Dymek: tłumaczenie **w tym kontekście**, forma podstawowa, wymowa, „Dodaj do fiszek”.
- Rozpoznaje całe zwroty: w *moved out* tłumaczy zwrot, nie osobno *moved* i *out*.
- **W quizach działa dopiero po odpowiedzi, a w mini-maturze wcale**, żeby nie zdradzał rozwiązań.
- Własny słownik w `data/`, bez zewnętrznego tłumacza: działa offline, za darmo i niczego nie wysyła. Gdy słowa brakuje, dymek daje link do słownika internetowego.

### Powtórki
Jedna kolejka dla fiszek, rodzin słów, konstrukcji i błędów. 5 pudełek: 1, 3, 7, 14 i 30 dni. „Umiem” przesuwa o jedno dalej, „prawie” zostawia, „nie umiem” cofa do pierwszego. Nowa karta zaczyna w pierwszym, a oceniona od razu „umiem” trafia do drugiego. Limit dzienny ustawia sama, żeby zaległości nie przytłaczały.

### Kiedy dział jest opanowany
Propozycja, do sprawdzenia w praktyce. Raz opanowany dział zostaje opanowany, bo drzewko nie więdnie.
- **Słownictwo:** co najmniej 80% kart działu jest w pudełku 4 lub 5.
- **Gramatyka:** co najmniej 80% w quizie z tego działu w dwóch różnych dniach.
- **W trakcie:** zrobiła w dziale cokolwiek. Stan może też zmienić ręcznie, np. gdy zna go ze szkoły.

### Jak rośnie drzewko
Liczy to `knowledge()` w `js/progress.js`, rysuje `js/flowers.js`. Słówko w pudełkach 1-5 daje 0, 0,2, 0,4, 0,7 i 1 punkt, a najlepszy quiz z działu do 5 punktów. Dorosłe drzewo to 1200 punktów (`FULL`), a początek rośnie szybciej, żeby pierwsze dni było widać. Do sprawdzenia w praktyce.

### Zapis postępów
Jeden klucz w `localStorage`, tylko przez `js/store.js`:
```json
{
  "version": 4,
  "settings": { "theme": "light", "translator": true, "voice": "en-GB", "dailyLimit": 30 },
  "reviews": { "czlowiek-outgoing": { "box": 2, "due": "2027-01-08" } },
  "sections": { "1.1": { "state": "progress", "pinned": true, "note": "" } },
  "quizzes": [{ "section": "2.2", "date": "2027-01-05", "correct": 8, "total": 10 }],
  "ownCards": [],
  "mistakes": [],
  "drafts": [],
  "tree": { "points": 41.5, "sections": { "1.1": 0.54 } },
  "reading": { "cke-1-village": { "date": "2027-01-06", "correct": 4, "total": 5, "best": 5 } },
  "last": "#/gramatyka/2.2"
}
```
Pełna lista pól jest na początku `js/store.js`; doszły m.in. `hard` przy karcie (ostatnia ocena „nie umiem”), `daily` (ile powtórek dziś), `reports` (zgłoszenia zadań) oraz `touched` i `mastered` przy działach. Klucze w `reviews` to ID treści. Własne karty i błędy dostają ID z przedrostkiem `own-` i `err-`. Wersja startowa ma od razu eksport i import tego zapisu.

### Pozostałe
- Wyszukiwarka po numerze, temacie i słówku, także po polsku.
- Tryb skupienia: podczas ćwiczeń menu się chowa.
- Notatka i przypięcie przy każdym dziale.
- Jasny i ciemny motyw, wielkość tekstu, wymowa brytyjska lub amerykańska.
- Skróty na komputerze: spacja odwraca kartę, 1-3 ocenia.
- Offline i instalacja na telefonie (PWA). Eksport, import i przypomnienie o kopii.

### Świadomie pomijamy
Narzucony plan dnia, rankingi, kary za przerwanie serii, reklamy, automatyczne ocenianie wypracowań.

## Etapy
Zasada: każdy etap daje coś, z czego można się od razu uczyć. Treści dodajemy **z wyprzedzeniem wobec jej planu** z DZIALY.md.

### Etap 1: do nauki od stycznia
- [x] Szkielet: nawigacja, motywy, `store.js`, eksport i import
- [x] Start z wyszukiwarką
- [x] Słówka i powtórki, własne zestawy
- [x] Karty 1.1 w 8 grupach (227)
- [x] Karty 1.2 w 8 grupach (229)
- [x] Karty 1.3 w 9 grupach (272)
- [x] Karty 1.4 w 7 grupach (254)
- [x] Karty 1.5 w 9 grupach (220)
- [x] Karty 1.6 w 7 grupach (206)
- [x] Karty 1.7 w 10 grupach (251)
- [x] Karty 1.8 w 10 grupach (225)
- [x] Karty 1.9 w 11 grupach (292)
- [x] Karty 1.10 w 9 grupach (255)
- [x] Karty 1.11 w 8 grupach (222)
- [x] Karty 1.12 (300), 1.13 (237) i 1.14 (280), po 9 grup
- [x] Tłumacz słówek
- [x] Silnik animacji i działy 2.1, 2.2, 2.3
- [x] Quizy do tych działów
- [x] Zeszyt błędów
- [ ] Drugie sprawdzenie treści
- [x] Czcionki w `css/fonts/` zamiast z Google
- [ ] Publikacja i test na jej telefonie

### Etap 2: styczeń i luty
- [ ] Reszta treści stycznia, potem lutego
- [x] Słowotwórstwo: 69 rodzin (`data/families/`)
- [ ] Łączenie słów
- [x] Pisanie: list formalny, artykuł i obie rozprawki (tematy, wzory, prace do oceny, ćwiczenia, zwroty)
- [ ] PWA i offline

### Etap 3: luty i marzec
- [ ] Parafrazy
- [x] Czytanie i Słuch
- [ ] Ustna i Strategie
- [ ] Treści marca

### Etap 4: kwiecień
- [ ] Mini-matura
- [ ] Mapa wymagań
- [ ] Treści kwietnia, potem już tylko poprawki

## Jakość treści
- Najwięcej pracy to treści, nie kod. Lepiej mniej, a bezbłędnie.
- Każda porcja przechodzi drugie sprawdzenie: poprawność angielskiego, wszystkie możliwe odpowiedzi, naturalność przykładów.
- Zgłoszenie „tu jest błąd” dostępne przy każdym zadaniu; trafia do listy w eksporcie.

## Struktura plików
```
index.html
css/
js/app.js        start i nawigacja
js/store.js      zapis postępów
js/translate.js  tłumacz słówek
js/check.js      sprawdzanie odpowiedzi
js/views/        po jednym pliku na ekran
js/animations/   silnik animacji (stary układ gramatyki)
js/scenes.js     rysunki do gramatyki
js/views/zadania.js  zestaw zadań na jednej stronie
js/views/arkusz.js   zadania maturalne z czytania i słuchania
js/views/pisanie.js  ekran pisania i edytor
js/views/pisanie-nauka.js  formy, wzorcowe prace, ocenianie, ćwiczenia
js/views/matura.js   próbna matura: zegar, zapis odpowiedzi, wynik
js/views/ocena.js    kryteria CKE i wskazówki do tekstu
js/views/nagrania.js odtwarzacz i zapis nagrań
js/views/mix-gramatyki.js  wybór działów i mix zadań
js/progress.js   powtórki i stan działów
js/data.js       wczytywanie treści
tools/           sprawdzanie treści (nie jest częścią strony)
data/            treści (opis w TRESCI.md)
docs/  makieta/
```

## Egzamin
7 maja 2027, godz. 9:00 (potwierdzone w komunikacie CKE z 20.08.2026). Reszta w [WYMAGANIA.md](WYMAGANIA.md).

## Decyzje
- 2026-12-29: aplikacja nie układa planu nauki, bo ona ma już własny.
- 2026-12-29: tematy i numery zgodne z jej książką „Nowa Teraz Matura”; zaczynamy od czasów, bo ma je w styczniu.
- 2026-12-29: na razie bez backendu, postępy w przeglądarce, przenoszenie przez plik.
- 2026-12-29: propozycja wyglądu w WYGLAD.md, inspirowana jej planerem.
- 2026-12-29: moduły pokrywają wszystkie części egzaminu, nie tylko słówka i gramatykę.
- 2026-12-29: słowotwórstwo wchodzi wcześniej niż w jej planie (kwiecień), po trochu, bo wymaga wielu powtórek.
- 2026-12-29: tłumacz słówek z przełącznikiem na górze, na własnym słowniku.
- 2026-12-29: na starcie kwitnące drzewko zamiast gałązki.
- 2026-12-29: właściciel zlecił prototyp, więc etap 1 ruszył przed zebraniem uwag do makiety. Prototyp ma też proste wersje modułów z etapów 2 i 3.
- 2026-12-29: ćwiczenie karty przed terminem nie przesuwa jej dalej, a „nie umiem” cofa ją zawsze. Inaczej dział dałoby się „opanować” w jeden wieczór.
- 2026-12-29: do stanu działu gramatyki liczą się quizy z tego działu, które mają co najmniej 5 pytań. Quiz mieszany się nie liczy.
- 2026-12-29: przed wczytaniem kopii obecne postępy trafiają do klucza `angielski-matura-poprzedni`, żeby dało się je przywrócić.
- 2026-12-30: mix gramatyki (`#/gramatyka/mix`) losuje po równo z wybranych działów, a skąd były zadania, widać dopiero po odpowiedzi. Wynik zapisuje się osobno dla każdego działu; do opanowania liczy się tylko, gdy było z niego co najmniej 5 zadań.
- 2026-12-30: czytanie ma 4 pełne zestawy (`data/texts/zestaw-N.json`, ekran `js/views/arkusz.js`). Inaczej niż w innych ćwiczeniach najpierw odpowiada się na wszystko, a tłumacz działa dopiero po sprawdzeniu. Pomyłki nie idą do zeszytu błędów, bo bez tekstu nic nie znaczą. Zapis ma wersję 4: pole `reading` pamięta ostatni i najlepszy wynik tekstu.
- 2026-12-30: słuchanie ma 4 zestawy (`data/listening/`). Wszystkie 36 nagrań to pliki w `data/audio/` z programu Piper; właściciel wybrał głosy Cori, Norman, John i Bryce, a VCTK odrzucił jako zbyt robotyczne. Gdyby nagranie nie miało pola `audio`, czyta głos urządzenia. Wyniki są w `reading`, tak jak przy czytaniu.
- 2026-12-30: środki językowe mają 6 zestawów po 19 punktów (`data/srodki/`, ten sam ekran `arkusz.js`). Pisownia jest surowa jak na maturze: literówka to 0 punktów, ale z podpowiedzią. Transformacje są dodane, bo CKE wymienia je wśród typów zadań, choć w przykładach rozszerzenia ich nie ma.
- 2026-12-30: „Zacznij od nowa” w ustawieniach zeruje postępy tą samą drogą, więc też da się to cofnąć. Ustawienia zostają, a własne słówka, błędy, szkice, notatki i przypięcia domyślnie też.
- 2026-12-30: w czytaniu i słuchaniu podobna odpowiedź nie dostaje już punktu sama, bo *popular* i *unpopular* różnią się dwiema literami. Może go sobie przyznać przyciskiem, ale nie przy nazwisku z literowania.
- 2026-12-30: w układankach z inwersją pierwszy kafelek ma wielką literę (*Never*), bo zwykły szyk też byłby poprawny. W innych układankach uznajemy każde poprawne zdanie z tych kafelków.
- 2026-12-30: fiszka z tłumacza ma formę podstawową tylko wtedy, gdy znamy jej tłumaczenie w tym znaczeniu. Inaczej zapisuje formę z tekstu (*won the cup = zdobyła puchar*).
- 2026-12-30: właściciel zlecił dwa pełne arkusze próbnej matury (`#/matura`), choć wcześniej były świadomie pominięte. Treści są nowe i nie powtarzają się w zestawach. Zegar idzie tylko w otwartym arkuszu, po czasie można dokończyć, a każde nagranie gra najwyżej dwa razy. Pisanie ocenia sama; do tego momentu wynik jest z 47 punktów. Zapis ma wersję 5: pole `exams`.
- 2026-12-30: pisanie ma tematy oddzielone od form (`data/writing/tematy.json`). Szkic pamięta `topic` i opcjonalny `plan`; starszy szkic bez `topic` dostaje pierwszy temat swojej formy, dlatego kolejności pierwszych tematów nie zmieniamy. Wersja zapisu została bez zmian, bo to pola dodatkowe.
- 2026-12-30: pod edytorem są wskazówki, które program umie sprawdzić (tytuł, zwroty w liście, liczba akapitów, formy skrócone, „nice” i „very”). Poprawności i punktów nadal nie ocenia. Punkty przy pracach do oceny są nasze, według zasad CKE, i ekran o tym mówi.
- 2026-12-30: pomyłki przy tezach, akapitach i wyborze stylu nie idą do zeszytu błędów, bo bez polecenia nic nie znaczą.
- 2026-12-29: nagranie odpowiedzi ustnej nie jest zapisywane, znika po wyjściu z ekranu.
- 2026-12-29: fiszki obejmują słówka z działów w książce, bo ćwiczenia robi się w książce, a fiszki mają ułatwić samą naukę słówek. Tłumaczenia, zdania, uwagi i podział na grupy piszemy sami; wymowy fonetycznej i układu list nie przepisujemy.
- 2026-12-29: sfotografowana książka i niebieskie znaczki należą do właściciela. Ona z niej jeszcze nie korzystała, więc znaczki nie mówią, co ona umie.
- 2026-12-29: duży dział ma grupy do wyboru, a proste słowa są w grupie „Podstawy”.
- 2026-12-29: liczbę kart w sesji wybiera sama, bez górnego limitu.
- 2026-12-29: fiszki mają osobny czat i osobny dokument, FISZKI.md. Zakres plików dla tego czatu jest tam opisany.
- 2026-12-29: słówko, które ma już kartę w innym dziale, nie dostaje drugiej (dotyczy fiszek od 1.2).
- 2026-12-29: drzewko rośnie płynnie z wiedzą zamiast mieć stały kształt. Zapis ma wersję 2: pole `tree` pamięta najwyższy stan, żeby nic nie więdło.
- 2026-12-29: mix z wybranych działów i filtr „tylko te, których nie umiem”. Zapis ma wersję 3: karta pamięta ocenę „nie umiem” do czasu „umiem”. Przy przejściu ze starszego zapisu znak dostają karty z pudełka 1.
- 2026-12-29: gramatyka na kartach z obrazkami zamiast osi czasu i klocków, bo te drugie się nie spodobały. Zakres zastosowań bierzemy z książki, zdania są nasze.
- 2026-12-29: ćwiczenia po 10 naraz na stronie, losowane z puli co najmniej 30 na temat, zamiast po jednym na ekran.
- 2026-12-29: ćwiczenia z jednego tematu nie liczą się do opanowania działu, liczy się quiz z całego działu.
- 2026-12-29: ćwiczenia z samym wybieraniem i wpisywaniem były za słabe. Doszły obrazek, rozmowa, układanka i szukanie błędu. Każdy dział gramatyki ma też „Częste zwroty”.
- 2026-12-30: książka podaje przysłówek „fastly”, ale w standardowym angielskim go nie ma, więc go nie uczymy, a w ćwiczeniach jest błędem do znalezienia.
- 2026-12-30: w 2.25 tabele są danymi w konstrukcji (`tables`), a lista czasowników bierze się z fiszek (`verbTable`), więc jest zapisana tylko raz. Dział gramatyki może mieć własny zestaw fiszek (`topic` i `cardsTitle` w `sections.json`). Czasowniki są pogrupowane według podobnego brzmienia, nie alfabetycznie.
- 2026-12-30: na starcie nie ma przycisku „Zobacz, jak urośnie / Wróć do dziś”. Drzewko pokazuje tylko obecny stan.
- 2026-12-30: w ćwiczeniach komunikaty pojawiają się u góry, bo na dole są przyciski oceny, a zmiana ekranu je zamyka. Kiełek ma niższe pole, więc powtórki widać od razu.

- 2026-12-30: repozytorium jest publiczne i zawiera wszystko, także `CLAUDE.md`, `docs/` i `makieta/` (decyzja właściciela). Commity mają anonimowy adres GitHuba.

## Do ustalenia
- Jej opinia o makiecie.
- Telefon czy komputer: na czym będzie się uczyć częściej.
- Hosting i synchronizacja: właściciel odłożył na później. Propozycja: GitHub Pages, a potem Firebase do synchronizacji telefonu z komputerem. Alternatywa: ChatGPT Sites (właściciel ma płatny plan), ale strona zależy wtedy od abonamentu, a od lutego 2027 mogą dojść opłaty.
- Czy progi „opanowany” są dobre.
