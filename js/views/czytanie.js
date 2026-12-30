import { db } from '../data.js';
import { check, countWords } from '../check.js';
import { en } from '../translate.js';
import { esc, on, back, result, plural } from '../ui.js';
import { saveMistake } from './parts.js';
import sheet, { setCards } from './arkusz.js';

const TASK = { insert: 'Które zdanie pasuje w miejsce luki?', choice: 'Wybierz odpowiedź zgodną z tekstem.', paraphrase: 'Które zdanie znaczy to samo?', context: 'Odgadnij znaczenie z kontekstu.', summary: 'Uzupełnij streszczenie.' };

export default function (root, { params, query, focus, rerender }) {
  const t = db.texts.find(x => x.id === params[0]), sec = x => db.sections.find(s => s.topic === x.topic);
  if (!t) {
    root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><h1>Czytanie</h1><p class="cichy">30% punktów z części pisemnej.</p></div>
      <section class="sekcja"><h2>Zestawy jak na maturze</h2><p>Układ zadań jest taki jak w przykładach CKE, tylko zestaw jest trochę dłuższy: 21 punktów, a w arkuszu 18. Najpierw odpowiadasz na wszystko, potem sprawdzasz. Możesz robić cały zestaw albo pojedyncze teksty.</p>${setCards(db.texts, 'czytanie', query.get('zestaw'))}</section>
      <section class="sekcja"><h2>Na rozgrzewkę</h2><p class="cichy">Krótkie teksty z podpowiedzią po każdej odpowiedzi.</p><ul class="wiersze">${db.texts.filter(x => !x.set).map(x => `<li><a class="wiersz" href="#/czytanie/${x.id}"><span class="numer">${sec(x)?.id}</span><span><span class="nazwa" lang="en">${esc(x.title)}</span><small>${plural(x.tasks.length, 'zadanie', 'zadania', 'zadań')}</small></span></a></li>`).join('')}</ul></section></div>`;
    return;
  }
  if (t.set) { root.addEventListener('odnowa', rerender); return void sheet(root, t, { sectionOf: sec, focus }); }
  const answers = {}, tries = {}; // odpowiedzi trafne lub odsłonięte
  const order = t.tasks.map(q => q.options?.map((_, i) => i).sort((a, b) => (a * 7 + q.id.length) % 3 - (b * 7 + q.id.length) % 3));

  function body() {
    const secret = t.tasks.filter(q => q.word && !(q.id in answers)).map(q => q.word), o = { glossary: t.glossary, exclude: secret };
    const proof = t.tasks.filter(q => q.id in answers).map(q => q.evidence);
    const mark = text => {
      const hits = proof.map(p => [text.indexOf(p), p]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
      let out = '', at = 0;
      for (const [i, p] of hits) { if (i < at) continue; out += en(text.slice(at, i), o) + `<mark class="dowod">${en(p, o)}</mark>`; at = i + p.length; }
      return out + en(text.slice(at), o);
    };
    const html = t.body.map(b => {
      if (typeof b === 'string') return mark(b);
      const q = t.tasks.find(x => x.gap === b.gap);
      return q.id in answers ? ` <span class="wstawione">${en(q.options[q.answer], o)}</span> ` : ' <span class="luka" role="img" aria-label="luka"></span> ';
    }).join('');
    root.querySelector('.tekst').innerHTML = html.split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
  }

  root.innerHTML = `<div class="ekran">${back('#/czytanie', 'Wszystkie teksty')}<div><p class="numer">${sec(t)?.id} ${esc(sec(t)?.title)}</p><h1 lang="en">${esc(t.title)}</h1><button type="button" class="tekstowy" data-do-zadan>Przejdź do zadań</button></div><div class="tekst"></div>
    ${t.tasks.map((q, i) => `<section class="sekcja" data-zad="${i}"><h2>Zadanie ${i + 1}</h2><p>${TASK[q.type]}${q.word ? ` Słowo: <strong lang="en">${esc(q.word)}</strong>` : ''}</p>${q.prompt ? `<p lang="en"><strong>${esc(q.prompt)}</strong></p>` : ''}
      ${q.options ? `<div class="odpowiedzi">${order[i].map(k => `<button type="button" class="guzik" ${q.type === 'context' ? '' : 'lang="en"'} data-k="${k}">${esc(q.options[k])}</button>`).join('')}</div>`
        : `<form class="formularz"><label>Twoja odpowiedź<input class="pole" name="o" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false">${q.maxWords ? `<small>Najwyżej ${plural(q.maxWords, 'wyraz', 'wyrazy', 'wyrazów')}.</small>` : ''}</label><div><button class="guzik glowny">Sprawdź</button></div></form>`}
      <div aria-live="polite" data-odzew></div></section>`).join('')}</div>`;
  body();

  function respond(i, ok, given, close) {
    const q = t.tasks[i], box = root.querySelector(`[data-zad="${i}"]`), good = q.options ? q.options[q.answer] : q.answers[0];
    tries[i] = (tries[i] ?? 0) + 1;
    if (!ok && tries[i] === 1) saveMistake(q.id, { wrong: q.prompt?.includes('___') ? q.prompt.replace('___', () => given) : given, right: q.prompt?.includes('___') ? q.prompt.replace('___', () => good) : good, why: q.explanation, source: `czytanie: ${t.title}`, section: sec(t)?.id ?? '' });
    if (!ok && tries[i] < 2) { box.querySelector('[data-odzew]').innerHTML = result(false, close ? 'Prawie! Sprawdź pisownię.' : 'Jeszcze nie.', '<p>Wróć do tekstu i spróbuj jeszcze raz.</p>'); return; }
    answers[q.id] = true;
    box.querySelectorAll('button,input').forEach(e => { e.disabled = true; });
    box.querySelectorAll('[data-k]').forEach(b => { if (+b.dataset.k === q.answer) { b.classList.add('trafna'); b.textContent = '✓ ' + b.textContent; } });
    box.querySelector('[data-odzew]').innerHTML = result(ok, ok ? 'Dobrze!' : `Poprawnie: <span lang="en">${esc(good)}</span>`, `<p>${esc(q.explanation)}</p><p><button type="button" class="guzik maly" data-dowod="${i}">Pokaż w tekście</button></p>`);
    body();
  }
  on(root, 'click', '[data-do-zadan]', () => { const h = root.querySelector('[data-zad] h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView(); });
  on(root, 'click', '[data-k]', b => { const i = +b.closest('[data-zad]').dataset.zad, q = t.tasks[i], k = +b.dataset.k; if (k !== q.answer) { b.classList.add('chybiona'); b.disabled = true; b.textContent = '✗ ' + q.options[k]; } respond(i, k === q.answer, q.options[k]); });
  root.addEventListener('submit', e => {
    e.preventDefault();
    const i = +e.target.closest('[data-zad]').dataset.zad, q = t.tasks[i], v = e.target.o.value.trim();
    if (!v) return;
    if (q.maxWords && countWords(v) > q.maxWords) { root.querySelector(`[data-zad="${i}"] [data-odzew]`).innerHTML = `<p>Limit to ${plural(q.maxWords, 'wyraz', 'wyrazy', 'wyrazów')}. Spróbuj krócej.</p>`; return; }
    const r = check(v, q.answers); respond(i, r.ok, v, r.close);
  });
  on(root, 'click', '[data-dowod]', b => {
    const p = t.tasks[b.dataset.dowod].evidence, m = [...root.querySelectorAll('.dowod')].find(x => x.textContent === p) ?? root.querySelector('.dowod');
    m?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}
