// Wszystkie ćwiczenia, ułożone według części egzaminu.
import { esc } from '../ui.js';

const language = [
  ['srodki', 'Zestawy maturalne', '6 zestawów jak na maturze'],
  ['quiz', 'Quizy', 'zadania z jednego działu lub typu'],
  ['gramatyka/mix', 'Mix gramatyki', 'zadania z kilku działów naraz'],
  ['slowotworstwo', 'Słowotwórstwo', 'rodziny słów, końcówki, przedrostki']];
const other = [
  ['czytanie', 'Czytanie', '4 zestawy i krótkie teksty', '30% punktów'],
  ['sluch', 'Słuchanie', '4 zestawy i dyktanda', '25% punktów'],
  ['pisanie', 'Pisanie', '20 tematów, wzorcowe prace, ćwiczenia', '22% punktów'],
  ['ustna', 'Ustna', 'pytania, stoper, nagrywanie', 'osobny egzamin']];
const tiles = rows => `<ul class="kafelki dzialy">${rows.map(([k, n, o, x]) => `<li><a class="kafelek" href="#/${k}"><span>${x ? `<span class="numer">${x}</span>` : ''}<strong>${esc(n)}</strong><small>${esc(o)}</small></span></a></li>`).join('')}</ul>`;

export default function (root) {
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora"><h1>Co ćwiczysz?</h1><p>Procenty mówią, ile punktów z części pisemnej daje dana część egzaminu.</p></header>
    <a class="powtorki" href="#/matura"><span><strong>Próbna matura</strong>2 całe arkusze po 60 punktów, z nagraniami i zegarem</span></a>
    <section class="sekcja"><h2>Środki językowe</h2><p class="numer">23% punktów</p>${tiles(language)}</section>
    <section class="sekcja"><h2>Pozostałe części</h2>${tiles(other)}</section>
    <p class="cichy">W planie są też: Łączenie słów, Parafrazy, Strategie, Mini-matura i Mapa wymagań.</p></div>`;
}
