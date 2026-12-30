// Czytanie jak na maturze: najpierw wszystkie odpowiedzi, potem jedno sprawdzenie. Układ zadań według informatora CKE.
import { store } from '../store.js';
import { db } from '../data.js';
import { check, countWords } from '../check.js';
import { touch } from '../progress.js';
import { en } from '../translate.js';
import { esc, on, plural, today, toast } from '../ui.js';
import { players, transcript } from './nagrania.js';

const LETTERS = 'ABCDE';
export const FORMATS = {
  match: ['Dobieranie', 'Dopasuj do każdego pytania właściwą część tekstu (A-D). W jednej części są odpowiedzi na dwa pytania.'],
  insert: ['Wstawianie zdań', 'Z tekstu usunięto cztery zdania. Wybierz do każdej luki właściwe (A-E). Jedno zdanie jest dodatkowe.'],
  choice: ['Wybór wielokrotny', 'Wybierz odpowiedź zgodną z tekstem.'],
  open: ['Dokańczanie zdań', 'Uzupełnij luki po angielsku, zgodnie z treścią tekstu i jak najbardziej precyzyjnie.'],
  'l-choice': ['Wybór wielokrotny', 'Usłyszysz trzy teksty. Wybierz odpowiedzi zgodne z nagraniami.'],
  'l-match': ['Dobieranie', 'Usłyszysz cztery wypowiedzi na jeden temat. Dopasuj do każdej zdanie (A-E). Jedno zdanie jest dodatkowe.'],
  'l-open': ['Dokańczanie zdań', 'Uzupełnij luki po angielsku, zgodnie z nagraniem i jak najbardziej precyzyjnie.'],
  'l-note': ['Notatka', 'Uzupełnij notatkę po angielsku, zgodnie z nagraniem.'],
  'u-choice': ['Tekst z lukami', 'Wybierz do każdej luki właściwą odpowiedź (A-D), tak aby tekst był logiczny i poprawny.'],
  'u-words': ['Słowotwórstwo', 'Uzupełnij każdą lukę, przekształcając jeden z wyrazów z ramki. Dwa wyrazy są dodatkowe.'],
  'u-zdania': ['Zdania', 'Set leksykalny, gramatykalizacja, tłumaczenie i transformacje.'],
  summary: ['Streszczenie', 'Uzupełnij streszczenie po angielsku, zgodnie z treścią tekstu.']
};
export const score = t => store.state.reading[t.id];
const unique = q => q.type === 'insert' || q.type === 'speaker';
// Zadania pod wspólnym poleceniem na arkuszu ze zdaniami.
const KIND = {
  set: ['Set leksykalny', 'Wpisz jeden wyraz, który pasuje do wszystkich trzech zdań.'],
  gram: ['Gramatykalizacja', 'Użyj podanych wyrazów w odpowiedniej formie. Nie zmieniaj ich kolejności, ale dodaj, czego brakuje. Najwyżej 4 wyrazy.'],
  trans: ['Tłumaczenie', 'Przetłumacz fragmenty podane w nawiasach. Najwyżej 5 wyrazów.'],
  tf: ['Transformacje', 'Uzupełnij drugie zdanie, tak aby znaczyło to samo. Użyj podanego wyrazu bez zmian. Najwyżej 5 wyrazów.']
};
// Zestawy (czytanie, słuchanie, środki): lista zadań z najlepszym wynikiem.
export const setCards = (texts, base, open) => [...new Set(texts.map(t => t.set).filter(Boolean))].sort().map(n => {
  const all = texts.filter(t => t.set === n), done = all.filter(score), points = done.reduce((a, t) => a + score(t).best, 0), max = all.reduce((a, t) => a + t.tasks.length, 0);
  return `<details class="rozwijane zestaw-czytania" ${String(n) === open ? 'open' : ''}><summary><span><strong>Zestaw ${n}</strong><small>${done.length ? `zrobione ${done.length} z ${all.length}, ${points} z ${max} punktów` : `${base === 'srodki' ? '3 arkusze' : base === 'sluch' ? plural(all.length, 'zadanie', 'zadania', 'zadań') : plural(all.length, 'tekst', 'teksty', 'tekstów')}, ${plural(max, 'punkt', 'punkty', 'punktów')}`}</small></span></summary>
    <ul class="wiersze">${all.map(t => `<li><a class="wiersz szeroki" href="#/${base}/${t.id}"><span><span class="nazwa" lang="en">${esc(t.title)}</span><small>${t.nr}. ${FORMATS[t.format][0]}</small></span><span class="stan">${score(t) ? `${score(t).best} z ${score(t).total}` : plural(t.tasks.length, 'punkt', 'punkty', 'punktów')}</span></a></li>`).join('')}</ul></details>`;
}).join('');

// exam: zadanie jest częścią próbnej matury. Nie ma wtedy własnego przycisku ani wyniku, a odpowiedzi trzyma matura.js.
export default function (root, t, { sectionOf = () => null, focus, exam }) {
  const picked = {}, results = {}; let done = false;
  const audio = !!t.recordings, strict = t.format.startsWith('u-'), base = audio ? 'sluch' : strict ? 'srodki' : 'czytanie', noted = ['summary', 'l-note', 'u-words'].includes(t.format);
  const mates = (audio ? db.listening : strict ? db.srodki : db.texts).filter(x => x.set === t.set), nr = q => t.tasks.indexOf(q) + 1, letterRow = t.format === 'match' ? 'ABCD' : LETTERS, sec = sectionOf(t);
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  if (!exam) focus(`#/${base}?zestaw=${t.set}`);

  // Tekst: przed sprawdzeniem bez tłumacza, bo na maturze go nie ma. Potem z tłumaczem i zaznaczonymi dowodami.
  function body() {
    const o = { glossary: t.glossary }, proof = done ? t.tasks.map(q => q.evidence).filter(Boolean) : [];
    const mark = text => {
      if (!done) return esc(text);
      const hits = proof.map(p => [text.indexOf(p), p]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
      let out = '', at = 0;
      for (const [i, p] of hits) { if (i < at) continue; out += en(text.slice(at, i), o) + `<mark class="dowod" data-p="${proof.indexOf(p)}">${en(p, o)}</mark>`; at = i + p.length; }
      return out + en(text.slice(at), o);
    };
    if (audio) { $('.tekst').innerHTML = done ? transcript(t, mark) : ''; $('.tekst').hidden = !done; return; }
    if (!t.body) { $('.arkusz-tekst').hidden = true; return; }
    const html = t.body.map(b => {
      if (typeof b === 'string') return mark(b);
      const q = t.tasks.find(x => x.gap === b.gap), l = done ? q.answer : picked[q.id], full = l === undefined ? '' : q.type === 'choice' ? q.options[l] : t.sentences[LETTERS.indexOf(l)];
      return ` <button type="button" class="luka-w-tekscie ${full ? 'pelna' : ''} ${q.type === 'choice' ? 'slowna' : ''}" data-do-luki="${b.gap}"><b>${b.gap}</b>${full ? ` ${done ? en(full, o) : esc(full)}` : '<span class="ukryte">luka</span>'}</button> `;
    }).join('');
    $('.tekst').innerHTML = html.split('\n').filter(p => p.trim()).map((p, i) => t.format === 'match' ? `<div class="czesc" id="czesc-${LETTERS[i]}"><b aria-label="Część ${LETTERS[i]}">${LETTERS[i]}</b><p>${p}</p></div>` : `<p>${p}</p>`).join('');
  }

  const letters = q => `<div class="litery" role="radiogroup" aria-label="Odpowiedź ${nr(q)}">${[...letterRow].map(l => `<label><input type="radio" name="${q.id}" value="${l}"><span>${l}</span></label>`).join('')}</div>`;
  const field = q => `<input class="pole" name="${q.id}" lang="en" aria-label="Luka ${nr(q)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
  const wide = q => esc(q.gapped ?? q.prompt).replace('___', () => field(q));
  const sentences = () => `<ol class="pytania-arkusza">${t.tasks.map((q, i) => `${q.kind !== t.tasks[i - 1]?.kind ? `<li class="naglowek-tekstu"><h3>${KIND[q.kind][0]}</h3><p>${KIND[q.kind][1]}</p></li>` : ''}<li data-pyt="${q.id}"><div class="pyt-gora"><b class="nr">${nr(q)}</b><div class="zdania-zadania" lang="en">${q.kind === 'set' ? `<ul>${q.sentences.map(s => `<li>${esc(s).replace('___', '<span class="luka"></span>')}</li>`).join('')}</ul>${field(q)}` : `${q.kind === 'tf' ? `<p>${esc(q.prompt)} <b class="klucz">${esc(q.keyword)}</b></p>` : ''}<p class="z-luka">${wide(q)}</p>`}</div></div><div data-odzew="${q.id}"></div></li>`).join('')}</ol>`;
  const tasks = () => t.format === 'u-zdania' ? sentences() : noted
    ? `${t.box ? `<ul class="ramka-slow" lang="en" aria-label="Wyrazy do użycia">${t.box.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}<div class="streszczenie" lang="en">${esc(t.summary).split('\n').map(l => l.startsWith('# ') ? `<h3>${l.slice(2)}</h3>` : audio || strict ? `<p>${l}</p>` : l).join('').replace(/\{(\d)\}([.,]?)/g, (_, n, end) => `<span class="w-luce"><b>${n}</b>${field(t.tasks[n - 1])}${end}</span>`)}</div>${t.tasks[0].maxWords ? `<p class="cichy">W każdej luce najwyżej ${plural(t.tasks[0].maxWords, 'wyraz', 'wyrazy', 'wyrazów')}.</p>` : ''}${t.tasks.map(q => `<div data-odzew="${q.id}"></div>`).join('')}`
    : `${t.sentences ? `<ol class="zdania-do-luk" lang="en">${t.sentences.map((s, i) => `<li><b>${LETTERS[i]}</b><span>${esc(s)}</span></li>`).join('')}</ol>` : ''}
      ${t.format === 'l-match' ? '<p class="pytanie" lang="en">This speaker</p>' : ''}${t.format === 'match' ? '<p class="pytanie" lang="en">In which paragraph does the author</p>' : ''}
      <ol class="pytania-arkusza">${t.tasks.map((q, i) => `${t.format === 'l-choice' && q.rec !== t.tasks[i - 1]?.rec ? `<li class="naglowek-tekstu"><h3>${t.recordings[q.rec].title}</h3></li>` : ''}<li data-pyt="${q.id}"><div class="pyt-gora"><b class="nr">${nr(q)}</b>${q.type === 'insert' || (q.type === 'choice' && q.gap) ? `<p>Luka ${q.gap}</p>` : q.type === 'speaker' ? `<p lang="en">Speaker ${nr(q)}</p>` : q.type === 'open' ? `<p lang="en" class="z-luka">${esc(q.prompt).replace('___', () => field(q))}</p>` : `<p lang="en">${esc(q.prompt)}</p>`}</div>
        ${q.type === 'choice' ? `<div class="opcje-arkusza ${q.gap ? 'krotkie' : ''}">${q.options.map((o, i) => `<label><input type="radio" name="${q.id}" value="${i}"><span><b>${LETTERS[i]}</b><span lang="en">${esc(o)}</span></span></label>`).join('')}</div>` : q.type === 'open' ? '' : letters(q)}<div data-odzew="${q.id}"></div></li>`).join('')}</ol>`;

  const kinds = [...new Set(t.tasks.map(q => q.kind).filter(Boolean))];
  const about = exam ? `<div class="zadanie-matury"><h2>Zadanie ${t.nr}. ${FORMATS[t.format][0]} <span class="razem">(0-${t.tasks.length})</span></h2><p>${kinds.length ? kinds.map(k => KIND[k][0]).join(', ') + '.' : FORMATS[t.format][1]}</p>${t.pair ? `<p class="cichy">${t.pair}</p>` : ''}${t.body ? `<h3 lang="en">${esc(t.title)}</h3>` : ''}` : `<div class="ekran arkusz-ekran"><div><p class="numer">Zestaw ${t.set}, zadanie ${t.nr}. ${FORMATS[t.format][0]} <span class="razem">(0-${t.tasks.length})</span></p><h1 lang="en">${esc(t.title)}</h1><p>${FORMATS[t.format][1]}</p><p class="cichy">${audio ? 'Na maturze każde nagranie słychać dwa razy. Zapis rozmów i tłumacz pojawią się po sprawdzeniu.' : strict && !t.body ? 'Pisownia musi być bezbłędna, tak jak na maturze.' : 'Tłumacz włączy się w tekście po sprawdzeniu, bo na maturze go nie ma.'}</p>${t.pair ? `<p class="cichy">${t.pair}</p>` : ''}</div>`;
  root.innerHTML = `${about}
    <div class="arkusz ${audio ? 'ze-sluchu' : ''} ${audio || t.body ? '' : 'bez-tekstu'}"><div class="arkusz-tekst">${audio ? '<div data-nagrania></div>' : ''}<article class="tekst" lang="en"></article></div><form class="arkusz-zadania" novalidate>${tasks()}
      <p data-uwaga role="alert" hidden></p><div data-koniec aria-live="polite">${exam ? '' : '<button class="guzik start-sesji">Sprawdź odpowiedzi</button>'}</div></form></div></div>`;
  if (exam) for (const q of t.tasks) { const v = exam.saved[q.id]; if (v === undefined) continue; if (q.type === 'open') $(`[name="${q.id}"]`).value = v; else { const r = $(`[name="${q.id}"][value="${v}"]`); if (r) { r.checked = true; picked[q.id] = q.type === 'choice' ? +v : v; } } }
  body();
  const restart = audio ? players($('[data-nagrania]'), root, t, () => done, exam ? { limit: 2, heard: exam.heard, onHeard: exam.change } : {}) : null;

  const value = q => q.type === 'open' ? $(`[name="${q.id}"]`).value.trim() : $(`[name="${q.id}"]:checked`)?.value ?? '';
  const good = q => q.type === 'choice' ? LETTERS[q.answer] : q.type === 'open' ? q.answers.slice(0, 2).join(' / ') : q.answer;

  // Nazwisko z literowania: tu liczy się każda litera.
  const name = q => audio && q.answers.length === 1 && /^\p{Lu}\p{Ll}+$/u.test(q.answers[0]);

  const scored = () => t.tasks.filter(q => results[q.id] === 'ok').length;
  function points() {
    if (exam) return;
    const n = t.tasks.filter(q => results[q.id] === 'ok').length, all = t.tasks.length, i = mates.indexOf(t), next = mates[i + 1];
    store.update(s => { const old = s.reading[t.id]; s.reading[t.id] = { date: today(), correct: n, total: all, best: Math.max(n, old?.best ?? 0) }; });
    $('[data-koniec]').innerHTML = `<div class="blok"><p class="pytanie">Punkty: ${n} z ${all}</p><p>${n === all ? 'Komplet. Brawo!' : strict ? 'Przeczytaj wyjaśnienia przy pomyłkach i spróbuj jeszcze raz za kilka dni.' : 'Przy każdej odpowiedzi możesz zobaczyć fragment, z którego wynika. W tekście działa już tłumacz.' + (audio ? ' Każdą wypowiedź możesz odsłuchać osobno, także wolniej.' : '')}</p><div class="rzad">${next ? `<a class="guzik glowny" href="#/${base}/${next.id}">Następne: ${FORMATS[next.format][0].toLowerCase()}</a>` : `<a class="guzik glowny" href="#/${base}?zestaw=${t.set}">Zobacz wynik zestawu</a>`}<button type="button" class="guzik" data-odnowa>Zrób jeszcze raz</button></div></div>`;
  }
  function feedback(q) {
    const r = results[q.id], v = value(q), i = t.tasks.indexOf(q), ok = r === 'ok', near = q.near, own = q.own;
    $(`[data-odzew="${q.id}"]`).innerHTML = `<div class="wynik ${ok ? 'tak' : 'nie'}"><strong>${noted ? `Luka ${nr(q)}. ` : ''}${ok ? (own ? 'Zaliczone po Twojej ocenie.' : 'Dobrze!') : v ? (q.typo ? 'Prawie! Na maturze za literówkę jest 0 punktów.' : near ? (name(q) ? 'Prawie! Nazwisko musi być zapisane dokładnie.' : 'Blisko. Porównaj swoją odpowiedź z poprawną.') : 'Nie tym razem.') : 'Bez odpowiedzi.'}</strong>
      ${ok && !own && q.type !== 'open' ? '' : `<p>${q.type === 'open' ? 'Przykładowa odpowiedź' : 'Poprawnie'}: <strong lang="en">${esc(good(q))}</strong></p>`}<p>${esc(q.explanation)}</p></div>
      <div class="drobne">${q.evidence ? `<button type="button" class="tekstowy" data-dowod="${i}">Pokaż w tekście</button>` : ''}${q.type === 'open' && !ok && v && !q.typo && !(near && name(q)) && q.kind !== 'set' ? '<button type="button" class="tekstowy" data-zalicz="' + q.id + '">' + (strict ? 'Moja odpowiedź też jest dobra' : 'Moja odpowiedź znaczy to samo') + '</button>' : ''}</div>`;
  }

  on(root, 'change', '.litery input', i => {
    const q = t.tasks.find(x => x.id === i.name);
    // Przy wstawianiu każde zdanie pasuje tylko raz, więc wybrane gdzie indziej się zwalnia.
    if (unique(q)) { for (const x of t.tasks) if (x !== q && picked[x.id] === i.value) { delete picked[x.id]; $(`[name="${x.id}"]:checked`).checked = false; } picked[q.id] = i.value; body(); }
  });
  on(root, 'change', '.opcje-arkusza input', i => { const q = t.tasks.find(x => x.id === i.name); if (q.gap) { picked[q.id] = +i.value; body(); } });
  on(root, 'click', '[data-do-luki]', b => { const q = t.tasks.find(x => x.gap === +b.dataset.doLuki); $(`[data-pyt="${q.id}"]`).scrollIntoView({ block: 'center' }); ($(`[name="${q.id}"]:checked`) ?? $(`[name="${q.id}"]`)).focus({ preventScroll: true }); });
  on(root, 'click', '[data-dowod]', b => {
    const m = $(`.dowod[data-p="${b.dataset.dowod}"]`) ?? $$('.dowod').find(x => x.textContent.includes(t.tasks[b.dataset.dowod].evidence.slice(0, 20)));
    $$('.dowod.teraz-ten').forEach(x => x.classList.remove('teraz-ten')); m?.classList.add('teraz-ten');
    m?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  on(root, 'click', '[data-zalicz]', b => {
    const q = t.tasks.find(x => x.id === b.dataset.zalicz); results[q.id] = 'ok'; q.own = true; if (exam) { exam.own[q.id] = true; exam.credit(); }
    store.update(s => { s.reports.push({ id: 'odp-' + q.id, item: q.id, date: today(), note: 'Moja odpowiedź: ' + value(q) }); });
    feedback(q); points(); toast('Zaliczone. Odpowiedź zapisałam do sprawdzenia.');
  });
  on(root, 'click', '[data-odnowa]', () => { root.dispatchEvent(new CustomEvent('odnowa')); });
  // „change” też, bo przełożone zdanie zwalnia starą lukę dopiero po „input”.
  if (exam) for (const kind of ['input', 'change']) root.addEventListener(kind, () => { for (const q of t.tasks) { const v = value(q); if (v) exam.saved[q.id] = v; else delete exam.saved[q.id]; } exam.change(); });
  let warned = false;
  root.addEventListener('submit', e => {
    e.preventDefault();
    if (done || exam) return;
    const empty = t.tasks.filter(q => !value(q)), long = t.tasks.filter(q => q.maxWords && countWords(value(q)) > q.maxWords), note = $('[data-uwaga]');
    note.hidden = false;
    if (long.length) { note.textContent = `Za dużo wyrazów: ${long.map(q => `luka ${nr(q)} (limit ${q.maxWords})`).join(', ')}.`; return; }
    if (empty.length && !warned) { warned = true; note.textContent = `Brakuje odpowiedzi: ${empty.map(nr).join(', ')}. Na maturze nie ma punktów ujemnych, więc warto zgadywać. Kliknij jeszcze raz, żeby sprawdzić mimo to.`; return; }
    note.hidden = true; grade(); points();
    $('[data-koniec]').scrollIntoView({ block: 'center' });
  });
  function grade() {
    done = true;
    for (const q of t.tasks) {
      delete q.own; delete q.near; delete q.typo;
      const v = value(q);
      // „Popular” i „unpopular” różnią się dwiema literami, więc podobna odpowiedź nie dostaje punktu sama. Może go sobie przyznać.
      if (q.type === 'open') { const r = v ? check(v, q.answers) : { ok: false }; q.near = !strict && !r.ok && r.close && v.length > 5; q.typo = strict && !r.ok && r.close; results[q.id] = r.ok ? 'ok' : 'nie'; }
      else results[q.id] = v === String(q.answer) ? 'ok' : 'nie';
      $$(`[name="${q.id}"]`).forEach(x => { x.disabled = true; if (x.type === 'radio') { if (x.value === String(q.answer)) x.closest('label').classList.add('trafna'); else if (x.checked) x.closest('label').classList.add('chybiona'); } });
      // Za długa odpowiedź na maturze nie dostaje punktu.
      if (exam && q.maxWords && countWords(v) > q.maxWords) results[q.id] = 'nie';
      if (exam?.own[q.id]) { results[q.id] = 'ok'; q.own = true; }
      feedback(q);
    }
    if (sec) touch(sec.id);
    body(); restart?.();
  }
  return { points: scored, finish: () => { if (!done) grade(); }, missing: () => t.tasks.filter(q => !value(q)), long: () => t.tasks.filter(q => q.maxWords && countWords(value(q)) > q.maxWords).map(q => `zadanie ${t.nr}, luka ${nr(q)}`) };
}
