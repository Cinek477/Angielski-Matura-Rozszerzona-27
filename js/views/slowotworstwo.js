import { db } from '../data.js';
import { enqueue, review, touch, POS } from '../progress.js';
import { check } from '../check.js';
import { animation } from '../animations/engine.js';
import { en } from '../translate.js';
import { esc, on, back, result } from '../ui.js';

const describe = f => `${POS[f.pos]}${f.negative ? ', przeciwieństwo' : ''}`;

export default function (root, { params }) {
  const f = db.families.find(x => x.id === params[0]);
  if (!f) {
    root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><p class="numer">3.3.7</p><h1>Słowotwórstwo</h1><p class="cichy">Jedno słowo, a z niego kolejne.</p></div>
      <section class="sekcja"><h2>Trzy pytania przed luką</h2><ol><li>Jaka część mowy tu pasuje?</li><li>Czy potrzebna jest inna forma lub liczba mnoga?</li><li>Czy zdanie ma sens przeczący?</li></ol><div><a class="guzik glowny" href="#/quiz/gra?dzial=3.3.7">Ćwicz luki</a></div></section>
      <section class="sekcja"><h2>Rodziny słów</h2><ul class="wiersze">${db.families.map(x => `<li><a class="wiersz szeroki" href="#/slowotworstwo/${x.id}"><span><span class="nazwa" lang="en">${esc(x.base)}</span><small lang="en">${x.forms.map(y => esc(y.word)).join(', ')}</small></span></a></li>`).join('')}</ul></section></div>`;
    return;
  }
  const steps = [{ tokens: [{ id: 'stem', text: f.base, role: 'stem' }], caption: `Zaczynamy od: ${f.base} (${POS[f.basePos]}), czyli „${f.pl}”.` },
    ...f.forms.map(x => ({ tokens: x.parts.map((p, i) => ({ id: p.role === 'stem' ? 'stem' : p.role + p.text + (p.role === 'prefix' ? i : ''), text: p.text, role: p.role })), caption: `${x.word}: ${x.pl} (${describe(x)}).` }))];
  root.innerHTML = `<div class="ekran">${back('#/slowotworstwo', 'Wszystkie rodziny')}<div><p class="numer">3.3.7</p><h1>Rodzina słowa „${esc(f.base)}”</h1></div><div data-animacja></div>
    ${f.note ? `<p>${esc(f.note)}</p>` : ''}
    <section class="sekcja"><h2>Zbuduj rodzinę</h2><p class="cichy">Wpisz formy z pamięci. Zajrzyj do animacji dopiero, gdy utkniesz.</p>
      <form class="formularz">${f.forms.map((x, i) => `<div><label class="etykieta">${esc(x.pl)}<small>${describe(x)}</small><input class="pole" name="f${i}" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div data-o="${i}" aria-live="polite"></div></div>`).join('')}
      <small role="alert" data-uwaga hidden>Najpierw wpisz choć jedną formę.</small><div class="rzad"><button class="guzik glowny">Sprawdź</button><button type="button" class="guzik" data-pokaz>Pokaż brakujące</button></div></form></section>
    <div><button type="button" class="guzik" data-powtorki ${review(f.id) ? 'disabled' : ''}>${review(f.id) ? 'Jest w powtórkach' : 'Dodaj rodzinę do powtórek'}</button></div></div>`;
  animation(root.querySelector('[data-animacja]'), { steps, joined: true, onEnd: () => touch('3.3.7') });
  const form = root.querySelector('form');
  const good = (x) => result(true, 'Dobrze!', `<p class="zdanie-en">${en(x.example)}</p>`);
  form.addEventListener('submit', e => {
    e.preventDefault();
    root.querySelector('[data-uwaga]').hidden = f.forms.some((x, i) => form['f' + i].value.trim());
    f.forms.forEach((x, i) => {
      const v = form['f' + i].value, r = check(v, [x.word]);
      root.querySelector(`[data-o="${i}"]`).innerHTML = !v.trim() ? '' : r.ok ? good(x) : result(false, r.close ? 'Prawie! Sprawdź pisownię i końcówkę.' : 'Jeszcze nie. Spróbuj jeszcze raz.');
    });
  });
  on(root, 'click', '[data-pokaz]', () => f.forms.forEach((x, i) => {
    if (check(form['f' + i].value, [x.word]).ok) return;
    root.querySelector(`[data-o="${i}"]`).innerHTML = `<div class="wynik"><strong lang="en">${esc(x.word)}</strong><p class="zdanie-en">${en(x.example)}</p></div>`;
  }));
  on(root, 'click', '[data-powtorki]', b => { enqueue(f.id); b.textContent = 'Dodane do powtórek'; b.disabled = true; });
}
