import { db } from '../data.js';
import { check, compareWords } from '../check.js';
import { en } from '../translate.js';
import { speak, canSpeak } from '../speech.js';
import { esc, on, back, result, shuffle } from '../ui.js';
import { saveMistake } from './parts.js';
import sheet, { setCards } from './arkusz.js';

// 6:15 i 6.15 to ta sama godzina.
const strip = t => t.replace(/(\d):(?=\d)/g, '$1.').replace(/[,!?;:"“”]/g, '').replace(/\.$/, '');
const LABEL = { missing: 'brakuje', extra: 'zbędne' };

export default function (root, ctx) {
  const t = db.listening.find(x => x.id === ctx.params[0]);
  if (t) { root.addEventListener('odnowa', ctx.rerender); return void sheet(root, t, { sectionOf: x => db.sections.find(s => s.topic === x.topic), focus: ctx.focus }); }
  if (ctx.params[0] === 'dyktanda') return dictation(root);
  root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><h1>Słuchanie</h1><p class="cichy">25% punktów z części pisemnej.</p></div>
    <section class="sekcja"><h2>Zestawy jak na maturze</h2><p>Układ zadań jest taki jak w przykładach CKE, tylko zestaw jest trochę dłuższy: 18 punktów, a w arkuszu 15. Głosy są komputerowe, więc prawdziwe nagrania ćwicz też z książką i arkuszami CKE.</p>${setCards(db.listening, 'sluch', ctx.query.get('zestaw'))}</section>
    <section class="sekcja"><h2>Na rozgrzewkę</h2><ul class="wiersze"><li><a class="wiersz szeroki" href="#/sluch/dyktanda"><span><span class="nazwa">Dyktanda</span><small>krótkie zdania w szybkiej mowie: gonna, should’ve, d’you</small></span><span class="stan">${db.dictations.length} zdań</span></a></li></ul></section>
    ${db.listening.some(t => t.recordings.some(r => r.audio)) ? '<p class="cichy">Nagrania powstały w programie Piper. Głosy Cori, Norman, John i Bryce są w domenie publicznej.</p>' : ''}</div>`;
}

function dictation(root) {
  const queue = shuffle(db.dictations);
  let at = 0, done = false;
  function show() {
    done = false;
    const d = queue[at];
    if (!d) { root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<h1>Nie ma jeszcze dyktand</h1></div>`; return; }
    root.innerHTML = `<div class="ekran">${back('#/sluch', 'Słuchanie')}<div><h1>Dyktando</h1><p class="cichy">Zdanie ${at + 1} z ${queue.length}. Słuchaj tyle razy, ile chcesz. Głos jest komputerowy, więc pełne nagrania ćwicz z książką.</p></div>
      ${canSpeak ? '<div class="rzad"><button type="button" class="guzik glowny" data-graj="1">Odtwórz</button><button type="button" class="guzik" data-graj="0.6">Odtwórz wolniej</button></div>' : '<p class="ostrzezenie">Ta przeglądarka nie ma wbudowanej wymowy, więc dyktando tu nie zadziała.</p>'}
      <form class="formularz"><label>Co słyszysz?<input class="pole" name="o" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div><button class="guzik glowny">Sprawdź</button></div></form><div aria-live="polite" data-odzew></div></div>`;
  }
  root.addEventListener('submit', e => {
    e.preventDefault();
    const v = e.target.o.value.trim(), d = queue[at];
    if (!v || done) return;
    done = true;
    const targets = [d.text, ...(d.answers ?? [])], ok = check(strip(v), targets.map(strip)).ok;
    const diff = targets.map(t => compareWords(v, t)).sort((a, b) => a.filter(w => w.status !== 'ok').length - b.filter(w => w.status !== 'ok').length)[0];
    if (!ok) saveMistake(d.id, { wrong: v, right: d.text, why: d.explanation, source: 'dyktando', section: '' });
    e.target.querySelectorAll('input,button').forEach(x => { x.disabled = true; });
    root.querySelector('[data-odzew]').innerHTML = `<div class="sekcja">${ok ? '' : `<ul class="dyktando" lang="en">${diff.map(w => `<li class="${w.status}">${esc(w.word)}${LABEL[w.status] ? `<small lang="pl">${LABEL[w.status]}</small>` : ''}</li>`).join('')}</ul>`}
      ${result(ok, ok ? 'Dobrze!' : 'Porównaj z nagraniem.', `<p class="zdanie-en">${en(d.text)}</p><p>${esc(d.explanation)}</p>`)}<div><button type="button" class="guzik glowny" data-nast>${at + 1 < queue.length ? 'Następne' : 'Od początku'}</button></div></div>`;
    root.querySelector('[data-nast]').focus();
  });
  on(root, 'click', '[data-graj]', b => { speak(queue[at].spoken ?? queue[at].text, +b.dataset.graj); if (!done) root.querySelector('input').focus(); });
  on(root, 'click', '[data-nast]', () => { at = (at + 1) % queue.length; show(); root.querySelector('[data-graj]')?.focus(); });
  show();
}
