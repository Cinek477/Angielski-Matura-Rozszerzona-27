// Pisanie bez edytora: formy wypowiedzi, wzorcowe prace, ocenianie cudzej pracy i krótkie ćwiczenia.
import { db } from '../data.js';
import { store } from '../store.js';
import { en } from '../translate.js';
import { esc, on, back, plural } from '../ui.js';
import { CRITERIA, words, score, scoreForm, marked, wholeText } from './ocena.js';
import { exercises } from './zadania.js';

const kind = k => db.writing.filter(x => x.kind === k);
export const forms = () => kind('form');
export const topics = form => kind('topic').filter(t => !form || t.form === form);
export const topic = id => topics().find(t => t.id === id);
export const modelOf = t => kind('model').find(m => m.topic === t.id);
export const samples = () => kind('sample');
export const GROUPS = { budowa: ['Budowa tekstu', 'teza, akapity, zakończenie'], laczniki: ['Łączenie zdań', 'although, despite, whereas'], slowa: ['Zamień nudne słowo', 'nie „nice”, tylko „charming”'], styl: ['Styl formalny', 'co pasuje do listu i rozprawki'], zwroty: ['Gotowe zwroty', 'look forward to, in favour of'] };
export const tasks = group => kind('task').filter(q => q.group === group);

const ICONS = {
  'list-formalny': '<rect x="3" y="7" width="26" height="19" rx="4" fill="var(--kwiat)"/><path d="M4.5 9.5 16 18.5l11.5-9" fill="none" stroke="var(--ciemny)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  artykul: '<rect x="4" y="4" width="24" height="24" rx="4" fill="var(--kwiat)"/><path d="M8 9.5h16" stroke="var(--ciemny)" stroke-width="3" stroke-linecap="round"/><rect x="8" y="14.5" width="7" height="8.5" rx="1.5" fill="var(--lisc)"/><path d="M18 15.5h6M18 19h6M18 22.5h4" stroke="var(--ciemny)" stroke-width="1.8" stroke-linecap="round"/>',
  'rozprawka-za-przeciw': '<path d="M16 5v21M10 27h12M6 10h20" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M1.5 19 6 10l4.5 9a4.6 4.6 0 0 1-9 0z" fill="var(--kwiat)"/><path d="M21.5 19 26 10l4.5 9a4.6 4.6 0 0 1-9 0z" fill="var(--lisc)"/>',
  'rozprawka-opinia': '<path d="M8 4h16a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-8l-7 6v-6H8a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="var(--kwiat)"/><path d="m10.5 13.5 4 4 7.5-8" fill="none" stroke="var(--ciemny)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
};
export const formIcon = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[id] ?? ''}</svg>`;
const drafted = t => store.state.drafts.some(d => d.topic === t.id);
export const topicRows = list => `<ul class="wiersze">${list.map(t => `<li><a class="wiersz szeroki" href="#/pisanie/nowy/${t.id}"><span><span class="nazwa">${esc(t.title)}</span><small>${esc(t.points.join(', '))}</small></span><span class="stan">${drafted(t) ? 'masz szkic' : modelOf(t) ? 'z wzorem' : ''}</span></a></li>`).join('')}</ul>`;
export const bank = names => names.map(g => { const cards = db.cards.filter(c => c.topic === 'pisanie' && c.group === g); return !cards.length ? '' : `<details class="rozwijane"><summary>${esc(g)}</summary><ul class="zwroty">${cards.map(c => `<li><strong>${en(c.en)}</strong> <span class="cichy">${esc(c.pl)}</span></li>`).join('')}</ul><p><a class="tekstowy" href="#/sesja/4?${new URLSearchParams({ n: 'all', tryb: 'karta', kier: 'pl', grupa: g })}">Ćwicz te zwroty na fiszkach</a></p></details>`; }).join('');

export function formScreen(root, f) {
  const list = topics(f.id), models = list.filter(modelOf);
  root.innerHTML = `<div class="ekran">${back('#/pisanie', 'Pisanie')}<div><p class="numer">${f.section}</p><h1>${esc(f.title)}</h1></div>
    <div class="dwie"><section class="blok"><h2>Budowa</h2><ol class="budowa">${f.structure.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
      <section class="blok"><h2>O czym pamiętać</h2><ul class="budowa">${f.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
    <section class="sekcja"><h2>Wzorcowe prace</h2><ul class="wiersze">${models.map(t => { const m = modelOf(t); return `<li><a class="wiersz szeroki" href="#/pisanie/wzor/${m.id}"><span><span class="nazwa">${esc(t.title)}</span><small>${plural(words(wholeText(m)), 'wyraz', 'wyrazy', 'wyrazów')}, z omówieniem</small></span></a></li>`; }).join('')}</ul></section>
    <section class="sekcja"><h2>Tematy</h2>${topicRows(list)}</section>
    <section class="sekcja"><h2>Zwroty</h2>${bank(f.phrases)}</section></div>`;
}

// Sama praca z omówieniem akapitów, bez tematu.
export const modelBody = m => `<article class="praca">${m.title ? `<h2 class="tytul-pracy">${en(m.title)}</h2>` : ''}${m.greeting ? `<p class="zwrot-listu">${en(m.greeting)}</p>` : ''}
      ${m.parts.map(p => `<section class="akapit-pracy"><p class="tekst-pracy">${marked(p.text, m.phrases, m.glossary)}</p><aside><strong>${esc(p.label)}</strong><p>${esc(p.note)}</p></aside></section>`).join('')}${m.closing ? `<p class="zwrot-listu">${en(m.closing)}<br>XYZ</p>` : ''}</article>`;
const task = t => `<section class="plansza temat-pracy"><h2>Temat</h2><p>${esc(t.task)}</p></section>`;
export { task as topicBox };

export function modelScreen(root, m) {
  const t = topic(m.topic), f = forms().find(x => x.id === t.form);
  root.innerHTML = `<div class="ekran">${back('#/pisanie/forma/' + f.id, f.title)}<div><p class="numer">Wzorcowa praca</p><h1>${esc(t.title)}</h1></div>${task(t)}
    <p class="cichy">${plural(words(wholeText(m)), 'wyraz', 'wyrazy', 'wyrazów')}. Zaznaczone zwroty pasują też do innych tematów. To jedna z wielu dobrych odpowiedzi, więc bierz z niej budowę, a nie całe zdania.</p>
    ${modelBody(m)}
    <section class="sekcja"><h2>Zwroty z tej pracy</h2><ul class="zwroty">${m.phrases.map(p => `<li><strong>${en(p.en)}</strong> <span class="cichy">${esc(p.pl)}</span></li>`).join('')}</ul></section>
    <div class="rzad"><a class="guzik glowny" href="#/pisanie/nowy/${t.id}">Napisz własną na ten temat</a></div></div>`;
}

export function sampleScreen(root, s) {
  const t = topic(s.topic), f = forms().find(x => x.id === t.form), n = words(wholeText(s)), mine = {};
  root.innerHTML = `<div class="ekran">${back('#/pisanie', 'Pisanie')}<div><p class="numer">Oceń pracę</p><h1>${esc(t.title)}</h1><p class="cichy">${esc(f.title)}, ${plural(n, 'wyraz', 'wyrazy', 'wyrazów')}. Praca jest wymyślona i ma błędy.</p></div>${task(t)}
    <div class="dwie"><article class="praca ciasna">${s.greeting ? `<p class="zwrot-listu">${en(s.greeting)}</p>` : ''}${s.parts.map(p => `<p class="tekst-pracy">${en(p.text, s)}</p>`).join('')}${s.closing ? `<p class="zwrot-listu">${en(s.closing)}<br>XYZ</p>` : ''}</article>
      <section class="sekcja"><h2>Twoja ocena</h2><form class="formularz">${scoreForm({})}<div><button class="guzik glowny">Porównaj z omówieniem</button></div></form></section></div><section class="sekcja" data-omowienie aria-live="polite"></section></div>`;
  root.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    for (const [k] of CRITERIA) mine[k] = +e.target.elements[k].value;
    const a = score(mine, n), b = score(s.scores, n), box = root.querySelector('[data-omowienie]'), skip = k => n < 160 && ['spojnosc', 'zakres', 'poprawnosc'].includes(k);
    box.innerHTML = `<h2 tabindex="-1">Ty: ${a.total} z 13, omówienie: ${b.total} z 13</h2><p class="cichy">Punkty w omówieniu są przyznane według zasad CKE, ale nie przez egzaminatora. On mógłby ocenić coś o punkt inaczej.</p>
      <ul class="oceny-obok">${CRITERIA.map(([k, label, max]) => { const same = skip(k) || mine[k] === s.scores[k]; return `<li class="${same ? 'zgodne' : ''}"><div><strong>${label}</strong><p>${esc(s.why[k])}</p></div><p class="punkty-pary">${skip(k) ? 'nie ocenia się' : `Ty ${mine[k]}, omówienie ${s.scores[k]} z ${max}`}<small>${same ? '✓ zgodnie' : 'inaczej'}</small></p></li>`; }).join('')}</ul>
      ${s.errors.length ? `<h3>Błędy w tej pracy</h3><ul class="poprawki">${s.errors.map(x => `<li><del lang="en">${esc(x.wrong)}</del><strong>${en(x.right)}</strong><span>${esc(x.why)}</span></li>`).join('')}</ul>` : ''}
      <div class="plansza"><h3>Co dałoby więcej punktów?</h3><p>${esc(s.better)}</p></div>`;
    box.querySelector('h2').focus({ preventScroll: true }); box.scrollIntoView({ block: 'start' }); scrollBy(0, -80);
  });
}

export function practice(root, group, focus) {
  focus('#/pisanie');
  root.innerHTML = '<div class="ekran"><div data-zestaw></div></div>';
  exercises(root.querySelector('[data-zestaw]'), { pool: tasks(group), n: 10, heading: 'h1', title: GROUPS[group][0] });
}
