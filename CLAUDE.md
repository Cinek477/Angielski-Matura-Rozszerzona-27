# Aplikacja do matury rozszerzonej z angielskiego

Strona na GitHub Pages dla jednej osoby: dziewczyny właściciela projektu. Matura: 7 maja 2027.

**Najważniejsze założenie:** ona sama ułożyła sobie plan nauki, a zadania robi głównie w repetytorium. Aplikacja jest środowiskiem do nauki, nie nauczycielem z planem. Nie narzuca kolejności, nie blokuje treści i nie wypomina przerw.

## Zanim zaczniesz
Z właścicielem rozmawiaj po polsku, prosto i konkretnie.

1. Przeczytaj [docs/PLAN.md](docs/PLAN.md). Na górze jest **„Gdzie jesteśmy”**, czyli aktualny stan i następny krok.
2. Przeczytaj [docs/DZIALY.md](docs/DZIALY.md): jej działy z książki i kolejność treści.
3. Pracujesz nad fiszkami? Przeczytaj [docs/FISZKI.md](docs/FISZKI.md). Quizy, konstrukcje i inne treści opisuje [docs/TRESCI.md](docs/TRESCI.md).
4. Zmieniasz interfejs? Trzymaj się [docs/WYGLAD.md](docs/WYGLAD.md) i makiety w `makieta/`. Makieta to wzór wyglądu z danymi na sztywno, nie początek kodu aplikacji.
5. Tworzysz zadania lub cokolwiek o maturze? Sprawdź [docs/WYMAGANIA.md](docs/WYMAGANIA.md) zamiast pisać z pamięci.
6. Po skończonej pracy odhacz ją w `docs/PLAN.md`, popraw „Gdzie jesteśmy”, a nowe ustalenia dopisz tam do sekcji „Decyzje”.

## Zasady techniczne
- Czysty HTML, CSS i JavaScript (moduły ES). Bez frameworka, kroku budowania i backendu.
- Tylko ścieżki względne (`./js/app.js`): GitHub Pages serwuje stronę z podfolderu.
- Nawigacja przez hash (`#/slowka`), żeby odświeżenie nie dawało 404.
- Treści w `data/*.json`, nigdy na sztywno w kodzie.
- Postępy w `localStorage`, tylko przez `js/store.js`. Zapis ma numer wersji; zmiana struktury wymaga migracji. **Nie wolno zgubić jej postępów.**
- ID treści są stałe, bo wskazują na nie zapisane postępy. Nie zmieniaj ich i nie używaj ponownie.
- Test lokalny przez serwer (np. `npx http-server`; Pythona na tym komputerze nie ma), bo moduły i JSON nie działają z `file://`.

## Zasady interfejsu
- Interfejs i wyjaśnienia po polsku, przykłady po angielsku (domyślnie brytyjskim).
- Najpierw telefon (375 px), potem komputer. Jasny i ciemny motyw.
- Animacja ma coś tłumaczyć. Musi dać się zatrzymać, cofnąć i odtworzyć, a przy `prefers-reduced-motion` działać krok po kroku bez ruchu.
- Obsługa klawiaturą, dobry kontrast, informacja nigdy samym kolorem.
- Ton ciepły i spokojny.

## Prywatność i prawa autorskie
- Strona jest publiczna: żadnych nazwisk, zdjęć ani prywatnych informacji bez zgody właściciela.
- Zadania układamy sami. Nie kopiujemy treści z repetytorium ani innych wydawnictw.
