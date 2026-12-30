// Mix gramatyki: zadania z kilku działów naraz, bez podpowiedzi, z którego są.
import { store } from '../store.js';
import { inArea, section, constructionsOf, questionsOf } from '../data.js';
import { stateOf, settle, STATES } from '../progress.js';
import { esc, back, plural, today } from '../ui.js';
import { segment } from './parts.js';
import { exercises } from './zadania.js';

const KINDS = { matura: ['gap', 'transformation', 'translation'], dotyk: ['picture', 'chat', 'choice', 'order', 'spot'] };
const pool = (ids, kind) => ids.flatMap(questionsOf).filter(q => !KINDS[kind] || KINDS[kind].includes(q.type));
const known = ids => ids.filter(id => section(id)?.area === 'gramatyka' && questionsOf(id).length);

function setup(root, { query, go }) {
  const all = inArea('gramatyka').filter(s => questionsOf(s.id).length), asked = query.get('dzialy')?.split(',');
  const start = asked ?? all.filter(s => stateOf(s.id)).map(s => s.id);
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/gramatyka', 'Wszystkie działy')}<h1>Mix gramatyki</h1><p data-wybrane aria-live="polite"></p></header>
    <form class="sekcja-sesji"><fieldset class="grupa"><legend class="tytul">Co mieszamy?</legend>
      <div class="rzad"><button type="button" class="guzik" data-wszystkie></button></div>
      <ul class="kafelki dzialy">${all.map(s => { const st = stateOf(s.id);
        return `<li><label class="kafelek"><input type="checkbox" name="dzial" value="${s.id}" ${start.includes(s.id) ? 'checked' : ''}><span><span class="numer">${s.id}</span><strong>${esc(s.title)}</strong><small>${st ? STATES[st] + ', ' : ''}${plural(constructionsOf(s.id).length, 'temat', 'tematy', 'tematów')}</small><span class="kafelek-ikona haczyk-kafelka" aria-hidden="true"></span></span></label></li>`; }).join('')}</ul></fieldset>
      <div class="karta-sesji"><div class="ustawienia-sesji">
        ${segment('typ', 'Jakie zadania?', [['', 'Wszystkie'], ['matura', 'Jak na maturze'], ['dotyk', 'Bez pisania']], query.get('typ') ?? '')}
        ${segment('n', 'Ile zadań?', [[10, '10'], [20, '20'], [30, '30'], ['own', 'Inna']], 10)}
        <label class="etykieta" data-ile hidden>Twoja liczba zadań<input class="pole" name="ile" type="number" inputmode="numeric" min="1" max="100" step="1" value="15" required></label></div>
        <p class="cichy" data-opis></p><button class="guzik start-sesji" data-start></button></div></form></div>`;
  const f = root.querySelector('form'), boxes = [...f.querySelectorAll('[name=dzial]')], toggle = f.querySelector('[data-wszystkie]'), button = f.querySelector('[data-start]');
  const chosen = () => boxes.filter(b => b.checked).map(b => b.value);
  const show = () => {
    const ids = chosen(), own = f.n.value === 'own';
    root.querySelector('[data-wybrane]').textContent = ids.length ? `Wybrane: ${plural(ids.length, 'dział', 'działy', 'działów')}, ${plural(pool(ids, f.typ.value).length, 'zadanie', 'zadania', 'zadań')} do losowania` : 'Zaznacz działy, z których chcesz ćwiczyć.';
    f.querySelector('[data-opis]').textContent = { '': 'Obrazki, rozmowy, układanie zdań, szukanie błędów, luki i parafrazy.', matura: 'Luki, parafrazy z podanym słowem i tłumaczenie fragmentów. Wszystko wpisujesz.', dotyk: 'Wybieranie, układanie zdań i szukanie błędów. Wygodne na telefonie.' }[f.typ.value];
    toggle.textContent = ids.length === boxes.length ? 'Odznacz wszystkie' : 'Zaznacz wszystkie';
    f.querySelector('[data-ile]').hidden = !own; f.ile.disabled = !own;
    button.disabled = !ids.length; button.textContent = ids.length ? 'Zacznij mix' : 'Najpierw wybierz działy';
  };
  f.addEventListener('change', e => { show(); if (e.target.name === 'n' && f.n.value === 'own') f.ile.select(); });
  toggle.addEventListener('click', () => { const on = chosen().length < boxes.length; boxes.forEach(b => { b.checked = on; }); show(); });
  f.addEventListener('submit', e => { e.preventDefault(); go('#/gramatyka/mix?' + new URLSearchParams({ dzialy: chosen().join(','), typ: f.typ.value, n: f.n.value === 'own' ? f.ile.value : f.n.value })); });
  show();
}

// Dopiero po wszystkich zadaniach widać, z których działów były i co warto powtórzyć.
const bySection = (list, right) => {
  const rows = new Map();
  list.forEach((q, i) => { const r = rows.get(q.section) ?? { correct: 0, total: 0 }; r.total++; if (right.has(i)) r.correct++; rows.set(q.section, r); });
  return [...rows].map(([id, r]) => ({ id, ...r }));
};
const summary = (list, right) => `<div class="sekcja"><h3>Z których działów to było?</h3><ul class="wiersze">${bySection(list, right).sort((a, b) => a.correct / a.total - b.correct / b.total || list.findIndex(q => q.section === a.id) - list.findIndex(q => q.section === b.id))
  .map(r => `<li><a class="wiersz" href="#/gramatyka/${r.id}"><span class="numer">${r.id}</span><span class="nazwa">${esc(section(r.id).title)}</span><span class="stan">${r.correct} z ${r.total}</span></a></li>`).join('')}</ul></div>`;

export default function (root, ctx) {
  const { query, focus } = ctx, ids = known((query.get('dzialy') ?? '').split(',')), kind = query.get('typ') ?? '', n = Math.min(100, Math.floor(+query.get('n')));
  if (!(n >= 1) || !ids.length) return setup(root, ctx);
  focus(`#/gramatyka/mix?${new URLSearchParams({ dzialy: ids.join(','), typ: kind })}`);
  root.innerHTML = '<div class="ekran"><div data-zestaw></div></div>';
  exercises(root.querySelector('[data-zestaw]'), {
    pool: pool(ids, kind), n, heading: 'h1', title: 'Mix gramatyki', even: true, summary,
    onEnd(correct, total, list, right) {
      const rows = bySection(list, right);
      store.update(s => { for (const r of rows) s.quizzes.push({ section: r.id, date: today(), correct: r.correct, total: r.total }); });
      rows.forEach(r => settle(r.id));
    }
  });
}
