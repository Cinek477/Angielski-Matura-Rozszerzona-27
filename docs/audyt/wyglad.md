<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

# Audyt wizualny i UX (30.12.2026)

## 1. Ocena ogólna
Aplikacja jest spójna, spokojna i czytelna. Przy zwykłym tekście żadna sprawdzona trasa nie przewija się w poziomie na 320, 375, 768 ani 1280 px, a aktywny tekst spełnia WCAG AA w obu motywach. Realne problemy to układ przy największym tekście na 320 px, komunikaty zasłaniające przyciski, fokus chowający się pod belkami i mylący podpis drzewka. Wizualnie odstają: „Moje słówka”, wybór quizu, lista „Ćwicz” i zeszyt błędów.

## 2. Znaleziska

**WYSOKA**

1. **Poziome przewijanie całej strony: 320 px, tekst „Największa” (mierzone w ciemnym).**
   - Dotyczy 45 z 88 sprawdzonych tras. `#/slowka/1.4` ma 353 px zamiast 320: stan „nowy” wychodzi za ekran, a „Przestępstwa” łamie się jako „Przestępst|wa”.
   - Przyczyny: `.dzial-tytul` bez zawijania i `white-space:nowrap` (`css/app.css:208-209`) oraz `nowrap` w „Tylko te, których nie umiem” (291 px w polu 252 px, `app.css:231`).
   - Poprawka: `flex-wrap:wrap` i `min-width:0` w tytule, `white-space:normal` w segmentach.

2. **Komunikat (toast) zasłania przyciski oceny: `#/sesja/1.1?tryb=luka`, 375×812, oba motywy.**
   - Toast zajmuje y 625-728, a „Nie umiem / Prawie / Umiem” y 659-726, czyli znikają w całości na 4,5 s (z „Cofnij” na 9 s).
   - Toast nie znika też po zmianie ekranu i zasłania treść następnego.
   - Tu był to komunikat o braku angielskiego głosu w przeglądarce testowej. Na jej telefonie może się nie pojawić, ale każdy toast staje w tym samym miejscu.
   - Pliki: `app.css:79`, `js/ui.js:31`, `js/app.js:41`.
   - Poprawka: czyścić toast w `render()`, a w trybie skupienia pokazywać go pod górną belką. Informację o głosie dawać raz na wizytę.

**ŚREDNIA**

3. **Fokus chowa się pod paskami: `#/gramatyka/2.2`, 375 px.**
   - Z 77 elementów 10 trafia pod dolne menu przy przechodzeniu w dół, a 11 pod górną belkę lub licznik przy cofaniu. Mierzone przez `focus()`.
   - Poprawka: `scroll-padding: 130px 0 90px` na `html` (`app.css:21`).

4. **„Wczytaj kopię” nie pokazuje fokusu: `#/ustawienia`.**
   - Potwierdzone klawiszem Tab: obrys dostaje pole o `opacity:0`, a etykieta ma `outline:none`. Plik: `js/views/ustawienia.js:14`.
   - Poprawka: `.guzik:has(input:focus-visible){outline:…}`.

5. **„Zobacz, jak urośnie” kłamie w podpisie: `#/`, każda szerokość.** (nieaktualne: przycisk usunięty 2026-12-30)
   - Pod dorosłym, kwitnącym drzewem nadal jest „Kiełek. Urośnie z pierwszym słówkiem.”
   - Plik: `js/views/start.js:71-76` zmienia tylko tekst przycisku.
   - Poprawka: podmieniać też nazwę etapu, np. „Dorosłe drzewo. Tak będzie wyglądać”.

6. **Pusta przestrzeń nad kiełkiem: `#/`, 375 i 1280 px.**
   - Drzewko ma stałe pole 293 px (375 px), a kiełek zajmuje tylko dół. Paski postępu są ucięte przez menu, a powtórki dopiero pod ekranem.
   - Na komputerze pusto jest też nad powitaniem.
   - Pliki: `app.css:88`, `js/flowers.js:36`.
   - Poprawka: niższe pole na wczesnych etapach.

7. **Checkbox oderwany od podpisu: `#/ustawienia`, 375 i 1280 px.**
   - „Pokazuj dni do matury” stoi pod kwadracikiem. `.formularz>label` (`app.css:65`) nadpisuje `.haczyk` (`:75`), zmierzone `display:grid`.
   - Poprawka: `.formularz>.haczyk{display:flex}`.

8. **Słabo widoczna ramka pól w zadaniach i arkuszach.**
   - Kontrast ramki z kartą to 1,51:1 (jasny) i 1,59:1 (ciemny), a potrzeba 3:1. Pliki: `app.css:430, 496, 509, 530`.
   - Poprawka: `--ramka`, 1 px (8,5:1 w jasnym).

9. **Wyszarzone odpowiedzi po sprawdzeniu.**
   - Niewybrane opcje mają 3,15:1 w jasnym (`.guzik:disabled`, `app.css:57`). Użyte kafelki układanki w ciemnym mają 2,14:1 (`:411`).
   - WCAG zwalnia wyłączone przyciski, ale tu tekst służy do analizy błędu.
   - Poprawka: po odpowiedzi bez `opacity`.

10. **Zeszyt błędów jest przeładowany: `#/bledy`, 375 px.**
    - Każdy wpis to ciężka lista wyboru i trzy przyciski w trzech rzędach. Całe zdanie jest przekreślone, więc trudno znaleźć samą pomyłkę.
    - Plik: `js/views/bledy.js:28-29`.
    - Poprawka: karta z „Mam to opanowane”, reszta w „Więcej”.

11. **Znane przestarzałe ekrany, co konkretnie razi:**
    - `#/slowka/moje` (`slowka.js:86-92`): zwykły nagłówek zamiast grafitowego, pola z ramką 2 px obok karty z ramką 1 px. Dodawanie jest nad ćwiczeniem także wtedy, gdy słówka już są, a lista słówek leży bez karty. Na 768 px formularz ma 560 px, a karta całą szerokość.
    - `#/quiz` (`quiz.js:10-14`): dwie ciężkie listy systemowe, pastylki zamiast segmentów i grafitowe „Zacznij” zamiast różowego. Wzorem powinien być mix gramatyki.

**NISKA**

12. **`#/cwicz`:** goła lista bez ikon i kart, choć inne listy to kafelki. „23% punktów” powtarza się cztery razy, a przypis wyjaśnia to tylko dla dwóch pozycji (`cwicz.js:2-13`). Lepiej grupować według części egzaminu.
13. **Zły adres:** menu podświetla „Ćwicz” (`app.js:58`).
14. **`#/gramatyka/2.25/tables-pronouns`:** tabela przewija się w swoim polu na 320 px (314 z 288) i na 375 px z największym tekstem (370 z 343). „themselves” jest ucięte, a jedyną wskazówką jest pasek przewijania. Wystarczą mniejsze odstępy.
15. **Największy tekst, 375 px:** „Gramatyka” w menu ma 77 px w polu 73 px (`app.css:37`).
16. **Puste „Sprawdź” nic nie robi** w fiszkach i rodzinach słów. W quizie jest „Najpierw wpisz odpowiedź” i tak powinno być wszędzie.
17. **Cele dotyku poniżej 44 px:** krótkie słowa w „Znajdź błąd” („I” ma 26×48 px, `app.css:414`) i link „Zobacz tabelę i zadania” (42 px).
18. **Nagłówek arkusza** łamie się jako „(0-|4)”. Pomoże twardy łącznik.
19. **`#/czytanie/dom-maya`:** 47 słówek tłumacza to 47 przystanków Tab przed zadaniami. Przyda się link „Przejdź do zadań”.

**Sceny** (obejrzałem wszystkie 234 w stanie końcowym, prawie wszystkie są jasne). Do poprawy w `js/scenes.js`:
- `zakazWejscia` (:187): „NIE OTWIERAĆ” wystaje poza żółtą tabliczkę.
- `czasSpac` (:158): głowa zasłania „23.00”.
- `lekcje` (:266): „Matematyka” dotyka krawędzi.
- `niePlywaja` (:140): „3 m” przy samym brzegu.
- `pytanieDom` (:210): druga osoba ucięta u dołu.
- `woliDom` (:157): nuty i krzyżyk wychodzą z dymka.
- `kawaWeekend` (:330) i pokrewne: sama filiżanka nie mówi „pracuje w kawiarni”. Pomógłby fartuch lub szyld.

## 3. Co zostawić
- Karty gramatyki z obrazkami, tabele 2.25 z podpisami i znakami, kafelki działów.
- Odpowiedzi oznaczone znakiem ✓/✗, ramką i tekstem, nie samym kolorem.
- Natychmiastowe wyjaśnienia oraz arkusze maturalne z ostrzeżeniem o brakujących odpowiedziach.
- Ton: nigdzie nie trafiłem na wypominanie przerw.
- 48 px luzu nad dolnym menu na końcu każdego z 7 sprawdzonych ekranów.
- „Cofnij” po usunięciu i po wyzerowaniu.
- Nie zauważyłem literówek w interfejsie na obejrzanych ekranach. Treści zadań nie sprawdzałem.

## 4. Czego nie sprawdziłem
- **Płynności animacji:** panel był ukryty. Oglądałem stany końcowe z wyłączonym ruchem, także w scenach.
- **Ograniczonego ruchu na żywo:** narzędzie go nie emuluje. W CSS i kodzie są reguły dla przejść, scen, kwiatu, drzewka i animacji słowotwórstwa.
- **Nagrywania, odtwarzania dźwięku, importu i eksportu,** prawdziwego telefonu, Safari i czytnika ekranu.
- **Pełnego przejścia klawiaturą:** Tab wcisnąłem tylko w ustawieniach.
- **Zrzutów każdego ekranu we wszystkich wariantach:** resztę mierzył skrypt. Zrzutu nie mają m.in. dyktanda i lista rodzin słów, a poza kilkoma pierwszymi pomiarami skrypt brał 4 z 69 rodzin.
- **Błędów konsoli przy każdym ruchu:** odczytałem ją dwa razy. Jedyny błąd wywołałem sam, usuwając dymek podczas testu.

Klikałem pod `127.0.0.1:8124`, żeby nie zmieniać danych pod `localhost`, i na koniec skasowałem ten zapis testowy. Plików projektu nie zmieniałem. Karta jest w jasnym motywie i presecie desktop.
