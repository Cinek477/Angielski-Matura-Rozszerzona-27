// Środki językowe: zestawy w układzie z informatora CKE.
import { db } from '../data.js';
import { back } from '../ui.js';
import sheet, { setCards } from './arkusz.js';

export default function (root, { params, query, focus, rerender }) {
  const t = db.srodki.find(x => x.id === params[0]);
  if (t) { root.addEventListener('odnowa', rerender); return void sheet(root, t, { sectionOf: () => null, focus }); }
  root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><h1>Środki językowe</h1><p class="cichy">23% punktów z części pisemnej.</p></div>
    <section class="sekcja"><h2>Zestawy jak na maturze</h2><p>Typy zadań są z informatora CKE, a zestaw jest trochę dłuższy: 19 punktów, a w arkuszu 14. Wpisane odpowiedzi muszą być bezbłędne: na maturze literówka to 0 punktów.</p>${setCards(db.srodki, 'srodki', query.get('zestaw'))}</section>
    <section class="sekcja"><h2>Ćwicz osobno</h2><ul class="wiersze">${[['slowotworstwo', 'Rodziny słów', db.families.length + ' rodzin'], ['gramatyka/mix', 'Mix gramatyki', 'zadania z wybranych działów'], ['quiz', 'Quizy', 'wybrany typ zadania']].map(([h, n, o]) => `<li><a class="wiersz szeroki" href="#/${h}"><span><span class="nazwa">${n}</span><small>${o}</small></span></a></li>`).join('')}</ul></section></div>`;
}
