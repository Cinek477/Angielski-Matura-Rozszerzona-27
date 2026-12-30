// Quiz: wybór zestawu i strona z wylosowanymi zadaniami.
import { store } from '../store.js';
import { db, section, questionsOf } from '../data.js';
import { settle } from '../progress.js';
import { esc, back, plural, today } from '../ui.js';
import { segment } from './parts.js';
import { TYPES, exercises } from './zadania.js';

function setup(root, { query, go }) {
  const sections = db.sections.filter(s => questionsOf(s.id).length), asked = sections.some(s => s.id === query.get('dzial')) ? query.get('dzial') : 'mix';
  const tile = (value, name, note, number = '') => `<label class="kafelek"><input type="radio" name="dzial" value="${value}" ${value === asked ? 'checked' : ''}><span>${number ? `<span class="numer">${number}</span>` : ''}<strong>${esc(name)}</strong><small>${note}</small></span></label>`;
  const tiles = area => `<ul class="kafelki dzialy">${sections.filter(s => s.area === area).map(s => `<li>${tile(s.id, s.title, plural(questionsOf(s.id).length, 'zadanie', 'zadania', 'zadań'), s.id)}</li>`).join('')}</ul>`;
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/cwicz', 'Wszystkie ćwiczenia')}<h1>Quizy</h1><p data-wybrane aria-live="polite"></p></header>
    <form class="sekcja-sesji"><details class="rozwijane" data-dzialy><summary></summary><div>
        <div class="kafelki">${tile('mix', 'Wszystkie działy, wymieszane', 'Nikt nie podpowiada, o co chodzi, tak jak na maturze')}</div>
        <h3>Środki językowe</h3>${tiles('srodki')}<h3>Gramatyka</h3>${tiles('gramatyka')}</div></details>
      <div class="karta-sesji"><div class="ustawienia-sesji"><label class="etykieta">Typ zadania<select class="pole" name="typ"></select></label>
        ${segment('n', 'Ile zadań?', [[5, '5'], [10, '10'], [20, '20'], [30, '30']], 10)}</div>
        <button class="guzik start-sesji">Zacznij</button></div></form></div>`;
  const f = root.querySelector('form'), pick = f.querySelector('[data-dzialy]');
  const show = () => {
    const s = section(f.dzial.value), pool = s ? questionsOf(s.id) : db.quizzes, old = f.typ.value, kinds = Object.entries(TYPES).filter(([k]) => pool.some(q => q.type === k));
    f.typ.innerHTML = `<option value="">Wszystkie typy</option>` + kinds.map(([k, v]) => `<option value="${k}" ${k === old ? 'selected' : ''}>${v} (${pool.filter(q => q.type === k).length})</option>`).join('');
    pick.querySelector('summary').textContent = `Dział: ${s ? `${s.id} ${s.title}` : 'wszystkie, wymieszane'}`;
    root.querySelector('[data-wybrane]').textContent = `Do losowania: ${plural(pool.filter(q => !f.typ.value || q.type === f.typ.value).length, 'zadanie', 'zadania', 'zadań')}`;
  };
  f.addEventListener('change', show); show();
  f.addEventListener('submit', e => { e.preventDefault(); go('#/quiz/gra?' + new URLSearchParams({ dzial: f.dzial.value, typ: f.typ.value, n: f.n.value })); });
}

export default function (root, ctx) {
  if (ctx.params[0] !== 'gra') return setup(root, ctx);
  const { query, focus } = ctx, sec = section(query.get('dzial')), type = query.get('typ'), n = +query.get('n') || 10;
  const pool = (sec ? questionsOf(sec.id) : db.quizzes).filter(q => !type || q.type === type);
  if (!pool.length) { root.innerHTML = `<div class="ekran">${back('#/quiz', 'Quizy')}<h1>Tu nie ma jeszcze pytań</h1></div>`; return; }
  focus(sec?.area === 'gramatyka' ? `#/gramatyka/${sec.id}` : '#/quiz');
  root.innerHTML = '<div class="ekran"><div data-zestaw></div></div>';
  exercises(root.querySelector('[data-zestaw]'), {
    pool, n, heading: 'h1', title: sec ? `${sec.id} ${esc(sec.title)}` : 'Quiz mieszany', here: sec?.id,
    onEnd(correct, total) { if (sec) { store.update(s => { s.quizzes.push({ section: sec.id, date: today(), correct, total }); }); settle(sec.id); } }
  });
}
