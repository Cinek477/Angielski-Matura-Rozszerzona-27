# Wygląd i działanie ekranów

Wzór do obejrzenia: [makieta/index.html](../makieta/index.html). To klikalna makieta z przykładowymi danymi, nie kod aplikacji. Działający prototyp to `index.html` w głównym folderze. **Status: propozycja, czeka na opinię jej użytkowniczki.**

## Pomysł
Motyw pochodzi z jej własnego planera: grafitowe bloki, dużo spokoju i kwitnące gałązki, z których wyrosło drzewko.

**Rosnące drzewko** na starcie to jedyna duża ozdoba i jednocześnie wskaźnik postępu. Reszta interfejsu jest prosta.
- **Całe drzewko** rośnie z każdym słówkiem i quizem: kiełek, sadzonka, młode drzewko, rozłożyste drzewko, dorosłe drzewo.
- **14 gałązek** to działy słownictwa 1.1-1.14: zielony pąk (nowy), różowy pąk (zaczęty), potem kwiat i coraz więcej kwiatów obok. Pełna kiść to dział opanowany.
- **Trawa** to gramatyka: źdźbło z pąkiem przy zaczętym dziale, kwiatek przy opanowanym.
- **Nic nigdy nie więdnie.** Zapomniane słówko ani nowe karty nie zmniejszają drzewka.
- Przy otwarciu strony wyrasta od kiełka do dzisiejszego stanu, potem tylko dorasta. Przy ograniczonym ruchu stan zmienia się od razu.

Małe kwiaty pokazują stan działów na kafelkach, a duży kwiat rozkwita po skończonej sesji fiszek.

## Kolory
| Rola | Jasny | Ciemny |
|---|---|---|
| Tło | `#eceef1` | `#26272e` |
| Karta | `#ffffff` | `#33343d` |
| Tekst | `#2f3038` | `#f1eff1` |
| Grafit (nagłówek, menu) | `#3b3c46` | `#1d1e24` |
| Kwiat (najważniejsza akcja, aktywna zakładka) | `#f2b3c3` | `#f2b3c3` |
| Liść | `#8fb39c` | `#8fb39c` |

Pełna lista kolorów, także dla dobrej i złej odpowiedzi oraz części zdania, jest w zmiennych CSS na początku makiety.

**Kolory części zdania są stałe w całej aplikacji** i zawsze mają podpis: osoba niebieski, czasownik posiłkowy różowy, czasownik główny zielony, słowo sygnałowe żółty, reszta szary. Po kilku konstrukcjach wzór widać od razu.

## Pismo
- Nagłówki i słówka: Gabarito. Tekst: Atkinson Hyperlegible Next, bo wyraźnie odróżnia podobne litery.
- W aplikacji czcionki leżą w repozytorium (offline i bez zapytań do Google). Tekst co najmniej 17 px.

## Układ
- Telefon: menu na dole, przyciski co najmniej 44 px wysokości.
- Komputer: menu po lewej, kafelki działów w 3-4 kolumnach (na telefonie w 2), listy słówek w dwóch.
- Menu: Start, Słówka, Gramatyka, Ćwicz, Błędy. W „Ćwicz” są pozostałe moduły na kafelkach, ułożone według części egzaminu, z informacją, jaką część punktów ćwiczą.
- Górna belka na każdym ekranie: przełącznik tłumacza i motyw. Stan przełącznika widać też w napisie, nie tylko w kolorze.

## Ekrany
**Start:** wyszukiwarka po numerze lub nazwie, drzewko, dwa paski postępu (słownictwo i gramatyka: zaczęte i utrwalone, bez procentów i porównań z planem), powtórki, powrót do ostatniego działu, dopisanie błędu, po 4 kafelki słownictwa i gramatyki (najpierw zaczęte).

**Mix gramatyki:** kafelki działów z haczykiem, rodzaj zadań (wszystkie, jak na maturze, bez pisania) i ich liczba. Na końcu wynik z podziałem na działy, od najsłabszego.

**Słówka i Gramatyka (wszystkie działy):** grafitowy nagłówek z postępem i kafelki: numer, nazwa, co jest w środku, kwiatek stanu. Dział bez treści też da się otworzyć, a kafelek mówi „karty wkrótce”. Nad słówkami jest wejście do „Moich słówek”.

**Dział słownictwa:** grafitowy nagłówek z postępem, pod nim kafelki grup, potem jedna biała karta z ustawieniami sesji i jeden różowy przycisk „Zacznij: grupa”. Lista słówek i notatka są zwinięte. Zasada na inne ekrany: jedna najważniejsza akcja, a rzadsze rzeczy schowane; bez ściany pól z grubymi ramkami.

**Mix działów:** te same kafelki co na liście działów, ale z polem do zaznaczenia (haczyk, nie sam kolor), i ta sama karta z ustawieniami sesji. Na początku zaznaczone są zaczęte działy.

**Fiszka:** najpierw próba przypomnienia, potem odwrócenie i ocena. Przyciski oceny pojawiają się dopiero po odwróceniu i mówią, kiedy karta wróci.

**Dział gramatyki:** grafitowy nagłówek z tematami, a pod nim **karty z obrazkami**, po jednej na każde zastosowanie: rysunek sytuacji, zwykłe zdanie z zaznaczonym czasownikiem, tłumaczenie i jedno zdanie wyjaśnienia. Wszystkie karty widać od razu, bez „Wstecz” i „Dalej”. Obrazek porusza się raz, gdy pojawi się na ekranie, a dotknięcie go odtwarza. Niżej: budowa, określenia czasu, częste błędy, częste zwroty i ćwiczenia.

Właściciel odrzucił oś czasu i podpisane klocki („osoba”, „sygnał”). Nie używa ich już żaden dział gramatyki, a klocki zostały tylko w Słowotwórstwie.

**Rysunki (scenki i ikony menu):** płaskie, zaokrąglone, w kolorach aplikacji: grafit, róż, zieleń, żółty, błękit. Mają pokazywać znaczenie, a nie tylko zdobić. Scenki są w `js/scenes.js`, ikony menu w `js/app.js`.

**Ćwiczenia i quiz:** 10 zadań naraz na jednej stronie (na komputerze w dwóch kolumnach), wylosowanych z puli. Kolejność dowolna, każde zadanie sprawdza się osobno i od razu ma wyjaśnienie. „Wylosuj nowe 10” bierze najpierw zadania, których jeszcze nie było. Na końcu wynik i „Popraw pomyłki”, co nie zmienia już wyniku. Ćwiczenia tematu są pod lekcją, a quiz z całego działu na osobnej stronie. Właściciel nie chce pytań po jednym na ekran.

**Tłumacz:** słówka w słowniku mają delikatne kropkowane podkreślenie. Dymek nie zasłania klikniętego słowa. Po wyłączeniu podkreślenia znikają.

**Słowotwórstwo:** te same klocki co w gramatyce: przedrostek różowy, rdzeń szary, końcówka zielona.

**Próbna matura:** przyklejony pasek z zegarem i czterema częściami (ile zrobione). Po sprawdzeniu nad nim jest wynik z paskami dla części, a przy zadaniach wyjaśnienia.

**Pisanie:** różowy kafelek „Jak na maturze” (dwa tematy), szkice, kafelki czterech form, ćwiczenia po 10, prace do oceny. We wzorcowej pracy zwroty są zaznaczone na żółto, a omówienie stoi pod akapitem, na komputerze obok.

**Czytanie, Słuch, Pisanie, Ustna:** po jednym przykładowym ćwiczeniu jest w makiecie.

**Zeszyt błędów:** karta na każdy błąd. Skreślone są tylko słowa, które różnią się od poprawnej wersji. Na wierzchu jest „Mam to opanowane”, a przyczyna, fiszka i usuwanie są pod „Więcej”. Filtry pokazują tylko przyczyny, które wystąpiły.

**Moje słówka i wybór quizu:** ten sam układ co dział słownictwa: grafitowy nagłówek, wybór, biała karta z ustawieniami i jeden różowy przycisk. Dodawanie słówek i lista działów są zwinięte, dopóki nie są potrzebne.

## Co pomaga w nauce
- **Przypominanie zamiast czytania:** odpowiedź jest ukryta, dopóki nie spróbuje.
- **Powtórki rozłożone w czasie:** trudne karty wracają częściej.
- **Mieszanie tematów:** quiz może łączyć kilka działów, np. Perfect i Past Simple, bo na maturze nikt nie podpowiada, o który czas chodzi.
- **Wyjaśnienie od razu po błędzie** i powrót tego błędu po kilku dniach.
- **Słówka w zdaniach** i z przyimkami, nie w oderwaniu.
- **Tryb skupienia:** podczas fiszek i quizu menu się chowa, zostaje „Zakończ”.
- **Krótkie sesje:** do wyboru od 5 kart; kto chce uczyć się dłużej, bierze 50, całą grupę albo wpisuje własną liczbę.
