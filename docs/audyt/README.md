# Audyt z 2026-12-30

Dziewięć raportów agentów. To propozycje: część potwierdzono w kodzie i danych, reszta wymaga sprawdzenia przy poprawianiu.

## Kolejność poprawek
1. [x] **Ocenianie, w kodzie** (poprawione 2026-12-30, pilnuje tego `node tools/test-oceniania.mjs`; opisy niżej mówią, co było źle)
   - `js/views/arkusz.js:130`: „prawie dobra” odpowiedź dostaje punkt, więc przechodzi *popular* zamiast *unpopular* i źle zapisane nazwisko.
   - `cardAnswers` w `js/check.js`: obcina „not”, więc uznaje *mind* zamiast *not mind*.
   - `js/translate.js:79`: fiszka z tłumacza łączy formę podstawową z tłumaczeniem formy odmienionej (*go out = zgasły*).
   - `strip` w `js/views/sluch.js`: odrzuca *6:15*.
   - „Znajdź błąd”: powtórzone słowo zaliczało się także w poprawnym miejscu.
   - Fiszki: łącznik jak spacja, *a / the / your* łagodniej.
2. [x] **Zadania z gramatyki i zestawów maturalnych** (poprawione 2026-12-30, 184 zadania): błędne klucze, dwie dobre opcje i brakujące odpowiedzi. Świadomie pominięte: czasy-perfect-021, rzeczownik-119, czasy-przeszle-007 i 142, tabele-088.
3. [x] **Luki w fiszkach** z niewidocznym słowem i błędne zdania (poprawione 2026-12-30).
4. [x] **Brakujące odpowiedzi** w fiszkach (362 dopisane, poprawione 2026-12-30). „Trainer” przy *coach* celowo nie jest uznawane, różnicę wyjaśnia uwaga.
   - [x] Drobne nieścisłości w teorii gramatyki (sekcje „Teoria” i „Błędy” w raportach). Rada o zakończeniu rozprawki (`matura-i-cke.md`, punkt 17) już poprawiona.
5. [x] **Słownik** (poprawiony 2026-12-30): ok. 150 zmienionych wpisów i ok. 950 nowych.
   - [x] Rodziny słów: przykłady, podział na części i 15 nowych form. `wealth` nadal ma jedną formę.
   - Pominięte: końcówka `sl-3-talks` (*phone charger*), bo wymaga nowego nagrania.
6. [x] **Wygląd** (poprawiony 2026-12-30): komunikaty, największy tekst, fokus, pole drzewka, „Moje słówka”, wybór quizu, „Ćwicz”, zeszyt błędów i 8 rysunków. Podpis drzewka odpadł, bo przycisku „Zobacz, jak urośnie” już nie ma.

## Raporty
- [Wygląd](wyglad.md)
- Fiszki: [1.1-1.5](fiszki-1.1-1.5.md), [1.6-1.10](fiszki-1.6-1.10.md), [1.11-1.14 i czasowniki](fiszki-1.11-1.14.md)
- Gramatyka: [2.1-2.6](gramatyka-2.1-2.6.md), [2.7-2.17](gramatyka-2.7-2.17.md), [2.18-2.25](gramatyka-2.18-2.25.md)
- [Zestawy maturalne i CKE](matura-i-cke.md)
- [Słownik i rodziny słów](slownik-i-rodziny.md)

Nie sprawdzono: nagrań na słuch, płynności animacji, eksportu i importu, prawdziwego telefonu.
