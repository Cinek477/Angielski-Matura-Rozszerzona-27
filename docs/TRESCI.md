# Jak dodawać treści

Treści leżą w `data/`. Każdy plik to tablica JSON (wyjątek: konstrukcje), a `data/index.json` wymienia wszystkie pliki.

## Zasady
- Poziom B2, a w tekstach do czytania i słuchania do B2+. Słówka przydatne na maturze, nie rzadkie ciekawostki.
- Każde słówko ma naturalne zdanie przykładowe.
- Wyjaśnienia krótkie, po polsku: dlaczego tak, a nie tylko „bo taka reguła”.
- Podaj wszystkie poprawne odpowiedzi. Jeśli pytanie ma ich zbyt wiele, zmień pytanie.
- ID: małe litery, bez polskich znaków, z przedrostkiem tematu. Raz nadane, nie zmienia się.
- Po dodaniu sprawdź, czy JSON się wczytuje, ID się nie powtarzają, a `construction` wskazuje istniejącą konstrukcję. Robi to `node tools/sprawdz.mjs`, który wypisuje też słowa brakujące w słowniku.
- `index.json` dzieli pliki na rodzaje: `sections`, `cards`, `constructions`, `quizzes`, `families`, `texts`, `dictations`, `speaking`, `phrases`, `writing`, `exams`, `dictionary`.

## Fiszka: `data/cards/<temat>.json`
Zasady wyboru słówek, grupy i cały proces: [FISZKI.md](FISZKI.md).
```json
{
  "id": "zdrowie-recover",
  "topic": "zdrowie",
  "type": "word",
  "en": "recover from",
  "pl": "wyzdrowieć po",
  "example": "It took her a month to recover from the flu.",
  "note": "Zawsze „from”, nie „after”."
}
```
`type`: `word`, `collocation`, `phrasal` lub `wordformation`. `note` jest opcjonalne. `group` (np. `"Uczucia"`) dzieli duży dział na części do wyboru; grupy pokazują się w kolejności kart w pliku. `gap` to dokładny fragment przykładu, który znika w trybie „Luka w zdaniu” (np. `recover from`). `answers` to dodatkowe poprawne odpowiedzi; wersje z *sb*, *sth* i bez dopełnienia aplikacja uznaje sama.

Tematy w kolejności działów 1.1-1.14: `czlowiek`, `zycie-prywatne`, `dom`, `panstwo-spoleczenstwo`, `edukacja`, `nauka-technika`, `praca`, `zakupy`, `zywienie`, `zdrowie`, `sport`, `przyroda`, `podroze`, `kultura`. Dodatkowo: `pisanie`, `ustna`.

## Rodzina słów: `data/families/<temat>.json`
```json
{
  "id": "rodzina-decide",
  "topic": "praca",
  "base": "decide",
  "forms": [
    { "word": "decision", "pos": "noun", "pl": "decyzja", "parts": [{ "text": "deci", "role": "stem" }, { "text": "sion", "role": "suffix" }], "example": "She made a difficult decision." },
    { "word": "indecisive", "pos": "adjective", "negative": true, "pl": "niezdecydowany", "parts": [{ "text": "in", "role": "prefix" }, { "text": "deci", "role": "stem" }, { "text": "sive", "role": "suffix" }], "example": "He's too indecisive to lead a team." }
  ],
  "note": "Uwaga na pisownię: decide, ale decision."
}
```
`pos`: `noun`, `verb`, `adjective` lub `adverb`. Podawaj tylko formy realnie używane.

Rodzina ma też `basePos` i `pl` (część mowy i znaczenie słowa podstawowego). `parts` muszą składać się dokładnie w `word`.

## Słownik tłumacza: `data/dictionary/<litera>.json`
```json
{ "form": "moved out", "base": "move out", "pl": "wyprowadziła się", "pos": "phrasal" }
```
- Każdy tekst, przykład i pytanie dodane do aplikacji ma mieć swoje słówka w słowniku. Pomijamy oczywiste (*the, is, and, she*).
- Zwroty wpisujemy w całości. Dłuższe dopasowanie wygrywa z krótszym. Samo słowo ze zwrotu (*health* z *health care*) potrzebuje osobnego wpisu.
- Wpis działa we wszystkich tekstach, więc podaj 2-3 główne znaczenia (*lift*: winda; podnosić). Znaczenie z jednego zdania wpisz do `glossary`.
- `base` to forma podstawowa w liczbie pojedynczej, a `pl` odpowiada formie z `form`: liczba mnoga po polsku też w mnogiej, przeszłość z dopiskiem „(przeszłość)”.
- Gdy słowo znaczy w danym tekście coś innego, nadpisz je w polu `glossary`. Mogą je mieć teksty, pytania, fiszki i konstrukcje.

## Tekst do czytania: `data/texts/<temat>.json`
```json
{
  "id": "dom-maya",
  "topic": "dom",
  "title": "A place of her own",
  "body": ["When Maya moved out…", { "gap": 1 }, "They started sharing dinners…"],
  "glossary": { "flat": "mieszkanie" },
  "tasks": [{ "id": "dom-maya-1", "type": "insert", "gap": 1, "options": ["…"], "answer": 0, "evidence": "They started sharing dinners", "explanation": "„They” wymaga drugiej osoby." }]
}
```
`tasks.type`: `insert`, `choice`, `paraphrase`, `context` lub `summary`. `evidence` to fragment podświetlany po odpowiedzi, przepisany z tekstu co do znaku. `\n` w `body` zaczyna nowy akapit. `context` ma pole `word`, którego tłumacz nie zdradza przed odpowiedzią, a `summary` ma `answers` zamiast `options`.

### Zestaw maturalny: `data/texts/zestaw-<numer>.json`
Pięć tekstów, razem ok. 1800 wyrazów i 21 punktów. Wspólne pola: `set`, `nr`, `format`, `pair` (zdanie o tekście powiązanym). ID zaczyna się od `cke-`.

| `format` | Zadanie | Szczegóły |
|---|---|---|
| `match` | 5 pytań do 4 części A-D, jedna pasuje dwa razy | `answer` to litera, części dzieli `\n` |
| `insert` | 4 luki, 5 zdań | zdania w `sentences`, luki w `body` jak wyżej, `answer` to litera |
| `choice` | 4 pytania A-D do pierwszego tekstu z pary | `answer` to numer opcji od 0 |
| `open` | 4 zdania do dokończenia, drugi tekst z pary | `prompt` z `___`, wszystkie sensowne odpowiedzi w `answers` |
| `summary` | streszczenie z 4 lukami, najwyżej 6 wyrazów | tekst w `summary` z `{1}`-`{4}` |

Pierwsze dwie odpowiedzi z `answers` pokazują się jako wzorcowe. Przy odpowiedzi spoza listy uczennica może uznać, że znaczy to samo.

## Nagranie: `data/listening/zestaw-<numer>.json`
Cztery zadania, 18 punktów, ok. 1350 wyrazów. Pola jak w zestawie do czytania, ale zamiast `body` jest `recordings`: `title`, `lines` (`who`, `sex`: `k` lub `m`, `text`) i opcjonalnie `audio` (plik względem `data/`) z `times` (sekunda, w której zaczyna się każda wypowiedź). Pliki robi `calosc.py <projekt> <zestaw>` w folderze `C:\Users\podym\piper-nagrania`, poza projektem. Kto mówi którym głosem, zapisuje `obsada.py`. Głosy Piper (Cori, Norman, John, Bryce) są w domenie publicznej. Plik `tempo.json` zwalnia wybrane nagrania; dopóki istnieje, skrypt nagrywa tylko je, więc przed pełnym nagraniem trzeba go odłożyć.Druga kobieta to Cori obniżona o 7%. Lata dopisuj w `LATA`, bo program czyta 1996 jak zwykłą liczbę. Po zmianie tekstu nagraj zestaw od nowa.

| `format` | Zadanie |
|---|---|
| `l-choice` | 3 nagrania: dwa pytania A-C, potem cztery A-D; `rec` to numer nagrania od 0 |
| `l-match` | 4 osoby (`type: speaker`) i 5 zdań w `sentences` |
| `l-open` | wywiad i 4 zdania do dokończenia |
| `l-note` | notatka w `summary` z `{1}`-`{4}`, `# ` zaczyna nagłówek; jedno nazwisko do zapisania z literowania |

Tekst dla głosu: bez skrótów z kropką (Mr Dale, nie Mr. Dale), litery rozdzielone przecinkami. `evidence` musi się mieścić w jednej wypowiedzi.

## Środki językowe: `data/srodki/zestaw-<numer>.json`
Trzy arkusze, 19 punktów. Typy i limity wyrazów są z informatora CKE.

| `format` | Zadanie |
|---|---|
| `u-choice` | tekst z 6 lukami w `body`, po 4 opcje; `answer` to numer opcji od 0 |
| `u-words` | słowotwórstwo: `box` z 6 wyrazami, tekst z 4 lukami `{1}`-`{4}` w `summary` |
| `u-zdania` | 9 zadań z polem `kind`: `set` (3), `gram` (2, do 4 wyrazów), `trans` (2, do 5), `tf` (2, do 5; odpowiedź musi zawierać `keyword`) |

Przy zadaniach z wyborem sprawdź każdą złą opcję: czy na pewno nie da się jej obronić.

## Próbna matura: `data/exams/<część>-<numer>.json`
Każdy arkusz to cztery pliki: `sluchanie`, `czytanie`, `srodki`, `pisanie`. Zadania mają te same formaty co w zestawach, ale zamiast `set` mają `exam` (numer arkusza) i `part`, a `nr` biegnie przez cały arkusz. ID zaczyna się od `mat-<numer>-`. Punkty: 15, 18 i 14 (pilnuje tego `sprawdz.mjs`), w `u-choice` jest 5 luk, a `u-zdania` może mieć tylko część rodzajów. Plik `pisanie` ma dwa `topics`, każdy z wzorcową pracą w `model`. Nagrania robi `matura.py <projekt> [1 2]` w folderze `piper-nagrania`; zwalnia je `tempo-matura.json` na takich samych zasadach jak `tempo.json`.

Nowy arkusz: dopisz pliki do `exams` w `index.json`, pojawi się sam.

## Pytanie: `data/quizzes/<temat>.json`
```json
{
  "id": "inwersja-001",
  "section": "2.11-2.12",
  "construction": "inwersja",
  "type": "transformation",
  "prompt": "I had never seen such a beautiful view.",
  "keyword": "NEVER",
  "gapped": "___ such a beautiful view.",
  "maxWords": 4,
  "answers": ["Never had I seen"],
  "explanation": "„Never” na początku zdania wymusza szyk pytania: had + I."
}
```
`section` jest zawsze, `construction` tylko w pytaniach z gramatyki. `keyword`, `gapped` i `maxWords` podaj tam, gdzie są potrzebne.

| `type` | Zadanie | Dodatkowe pola |
|---|---|---|
| `picture` | które zdanie pasuje do obrazka | `scene`, `options` |
| `chat` | dokończ rozmowę | `chat` (wiadomości z `me` i `text`, jedna z luką), `options` |
| `order` | ułóż zdanie z kafelków | `words`, `extra` (niepotrzebne kafelki), `end` (znak na końcu), w `answers` wszystkie poprawne kolejności bez tego znaku |
| `spot` | dotknij błędnego słowa | `prompt` (zdanie z błędem), `wrong` (słowa, które zaliczamy), w `answers` całe poprawne zdanie |
| `choice` | wybór odpowiedzi, także minidialogi | `options` |
| `gap` | jedna luka | |
| `wordformation` | przekształć podany wyraz | `keyword` |
| `transformation` | to samo innymi słowami | `keyword`, `gapped` |
| `translation` | przetłumacz fragment w nawiasie | `gapped` |
| `grammaticalisation` | ułóż z podanych wyrazów, bez zmiany kolejności | `words`, `gapped` |
| `lexicalset` | jedno słowo do trzech zdań | `sentences` |

Lukę zapisujemy jako `___`. Nawiasy w pytaniu to zawsze podpowiedzi, np. `(lose)`, i znikają z pełnego zdania w zeszycie błędów. Uznawane formy skrócone (*’ve*, *don’t*) trzeba wpisać do `answers`.

Przy porównaniu ignorujemy wielkość liter, zbędne spacje, rodzaj apostrofu i znaki `.`, `?` i `!` na końcu.

## Konstrukcja: `data/constructions/<id>.json`
Wyjątek: jeden obiekt na plik.
```json
{
  "id": "inwersja",
  "section": "2.11-2.12",
  "title": "Inwersja",
  "why": "Podkreśla coś i brzmi bardziej formalnie.",
  "pattern": "Never + had + podmiot + III forma",
  "animation": {
    "type": "transform",
    "steps": [
      {
        "tokens": [
          { "id": "s", "text": "I", "role": "subject" },
          { "id": "a", "text": "had", "role": "auxiliary" },
          { "id": "n", "text": "never", "role": "trigger" },
          { "id": "v", "text": "seen", "role": "verb" }
        ],
        "caption": "Zwykły szyk zdania."
      },
      {
        "tokens": [
          { "id": "n", "text": "Never", "role": "trigger" },
          { "id": "a", "text": "had", "role": "auxiliary" },
          { "id": "s", "text": "I", "role": "subject" },
          { "id": "v", "text": "seen", "role": "verb" }
        ],
        "caption": "„Never” idzie na początek, a „had” przed podmiot."
      }
    ]
  },
  "examples": [{ "en": "Never had I seen such a view.", "pl": "Nigdy nie widziałam takiego widoku." }],
  "mistakes": [{ "wrong": "Never I had seen…", "right": "Never had I seen…", "why": "Brakuje zamiany szyku." }]
}
```
To samo `id` tokenu w kolejnych krokach oznacza to samo słowo, więc silnik wie, co przesunąć. `role`: `subject`, `auxiliary`, `verb`, `trigger` lub `rest`. Token w złym miejscu dostaje `"wrong": true` (przerywana ramka).

`"advanced": true` oznacza zagadnienie tylko z rozszerzenia. W osi czasu wydarzenia po „teraz” mają pozycję powyżej 78.

`animation.type`:
- `scenes`: **nowy, domyślny sposób** (wzór: dział 2.1). Każdy krok to osobna karta: `title`, `scene` (nazwa rysunku z `js/scenes.js`), `tokens`, `pl` i jedno krótkie `caption`. Bez `scene` karta ma sam tekst. `tense` (np. `Simple`, `Continuous`, `Past Simple`, `Perfect`) dodaje znaczek czasu.
- `transform`: słowa zmieniają miejsce lub formę, jak wyżej.
- `build`: ten sam zapis, ale w kolejnych krokach dochodzą nowe tokeny.
- `timeline`: tokeny oraz oś w każdym kroku. Pozycje to procenty szerokości, „teraz” jest zawsze na 78.

```json
{
  "tokens": [
    { "id": "s", "text": "I", "role": "subject" },
    { "id": "a", "text": "have", "role": "auxiliary" },
    { "id": "v", "text": "lived", "role": "verb" },
    { "id": "r", "text": "here", "role": "rest" },
    { "id": "t", "text": "for six years.", "role": "trigger" }
  ],
  "timeline": { "points": [{ "at": 14, "label": "6 lat temu" }], "spans": [{ "from": 14, "to": 78 }] },
  "caption": "Coś zaczęło się w przeszłości i trwa."
}
```

Pola opcjonalne tematu gramatycznego:
- `forms` i `formsNote`: zdanie, przeczenie i pytanie (`label`, `tokens`).
- `extra`: dodatkowe karty pod własnym nagłówkiem (`title`, `steps`).
- `tables` (2.25): tabele do powtórki. Każda ma `title`, `head`, `rows` (pierwsza komórka to nagłówek wiersza; `+`, `−` i `?` dostają opis dla czytnika), opcjonalnie `note`, `link` (`dział/konstrukcja`), `group` (wspólny nagłówek nad tabelami), `tone` (kolor: `teraz`, `dawniej`, `potem`) i `look: "zmiana"` (wiersz to przemiana ze strzałką; przy trzech kolumnach pierwsza jest podpisem). `*Gwiazdki*` zaznaczają to, co się zmienia.
- `verbTable: true`: pokazuje czasowniki nieregularne z fiszek działu, w tych samych grupach.
- `boxes`: listy słów, np. określenia czasu (`title`, `items` z `label`, `words`, `note`). Słowo to tekst albo `{ "en", "pl" }`.
- `phrases`: częste zwroty (`label`, `items` z `en`, `pl`, `example`). Można je odsłuchać i dodać do „Moich słówek” (zestaw „Zwroty 2.1”). „…” oznacza miejsce na resztę zdania.
- `pairs`: czasownik o dwóch znaczeniach (`verb`, `state`, `action`, w obu `pl` i `en`). `names` zmienia podpisy z „Simple” i „Continuous”, a `pairsTitle` w temacie zmienia nagłówek.

Kolejność tematów w dziale wynika z `data/index.json`. Pytania z pasującym `construction` to pula ćwiczeń tematu. **Cel: co najmniej 30 zadań różnych typów na temat**, bo strona losuje z nich 10.

## Pozostałe pliki
- `dictations/`: `id`, `text`, `answers` (inne uznawane zapisy), `explanation`.
- `speaking/`: pytania (`id`, `en`) i zwroty ratunkowe (`id`, `en`, `pl`).
- `writing/`, rozróżniane polem `kind`:
  - `form`: forma wypowiedzi (`section`, `structure`, `rules`, `phrases` = nazwy grup z fiszek `cards/pisanie.json`, więc zwroty są zapisane tylko raz).
  - `topic`: temat (`form`, `title`, `task`, dwa `points`, `questions`, `words`). Pierwszy temat każdej formy musi zostać pierwszy, bo należą do niego stare szkice.
  - `model`: wzorcowa praca (`topic`, `title` albo `greeting` i `closing`, `parts` z `label`, `text`, `note`, `phrases` do zaznaczenia, `glossary`). Razem z tytułem i zwrotami 200-250 wyrazów, bez podpisu XYZ. W liście i rozprawce bez form skróconych.
  - `sample`: praca do oceny (`scores` i `why` z kluczami `t0`-`t4`, `f0`-`f3`, `spojnosc`, `zakres`, `poprawnosc`; `errors`; `better`).
  - `task`: krótkie ćwiczenie w formacie pytania z quizu, z `group` (`budowa`, `laczniki`, `slowa`, `styl`, `zwroty`) zamiast `section` i z opcjonalnym własnym poleceniem w `task`.
