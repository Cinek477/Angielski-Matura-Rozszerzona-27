// Próbna matura: cały arkusz na 60 punktów z zegarem. Odpowiedzi zapisują się same, a sprawdza się wszystko naraz na końcu.
import { store } from '../store.js';
import { db } from '../data.js';
import { esc, on, back, plural, today, niceDate, toast } from '../ui.js';
import sheet from './arkusz.js';
import { words, zone, score, scoreForm, scoreText, clues } from './ocena.js';
import { forms, modelBody } from './pisanie-nauka.js';

const TIME = 150 * 60;
export const PARTS = { sluchanie: ['Słuchanie', 15], czytanie: ['Czytanie', 18], srodki: ['Środki', 14], pisanie: ['Pisanie', 13] };
const closed = ['sluchanie', 'czytanie', 'srodki'];
const numbers = () => [...new Set(db.exams.map(t => t.exam))].sort();
const tasksOf = (n, part) => db.exams.filter(t => String(t.exam) === String(n) && t.part === part).sort((a, b) => a.nr - b.nr);
const saved = n => store.state.exams[n];
const formName = id => forms().find(f => f.id === id)?.title ?? '';
const minutes = s => plural(Math.ceil(s / 60), 'minuta', 'minuty', 'minut');
const auto = s => closed.reduce((a, p) => a + (s.points?.[p] ?? 0), 0);
// Pisanie ocenia sama. Dopóki tego nie zrobi, wynik jest z 47 punktów, a nie z 60.
const writing = s => Object.keys(s.scores ?? {}).length ? score(s.scores, words(s.text ?? '')).total : null;
const summary = s => { const w = writing(s); return { points: auto(s) + (w ?? 0), max: w === null ? 47 : 60 }; };
const percent = r => Math.round(r.points / r.max * 100);

function hub(root) {
  root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><h1>Próbna matura</h1><p class="cichy">Całe arkusze w układzie CKE: 60 punktów i 150 minut.</p></div>
    <ul class="arkusze-matury">${numbers().map(n => {
      const s = saved(n), r = s?.finished && summary(s), last = !r && s?.past?.at(-1);
      return `<li><a class="arkusz-matury" href="#/matura/${n}"><span class="numer">Arkusz ${n}</span><strong>${r ? `${r.points} z ${r.max} punktów` : s?.started ? 'W trakcie' : 'Do zrobienia'}</strong>
        <small>${r ? `${niceDate(s.finished)}${r.max === 47 ? ', pisanie czeka na Twoją ocenę' : `, ${percent(r)}%`}` : s?.started ? `Zostało: ${minutes(s.left)}` : last ? `Poprzednio: ${last.points} z ${last.max}` : `Tematy: ${tasksOf(n, 'pisanie')[0].topics.map(t => t.title.toLowerCase()).join(' albo ')}`}</small>
        <span class="guzik ${r ? '' : 'glowny'}">${r ? 'Zobacz wynik' : s?.started ? 'Wróć do arkusza' : 'Otwórz'}</span></a></li>`; }).join('')}</ul>
    <section class="blok"><h2>Z czego składa się arkusz</h2><ul class="budowa"><li>Słuchanie: 15 punktów, każde nagranie dwa razy</li><li>Czytanie: 18 punktów, cztery teksty</li><li>Środki językowe: 14 punktów, literówka to 0</li><li>Wypowiedź pisemna: 13 punktów, jeden z dwóch tematów</li></ul>
      <p class="cichy">Zadania są nasze, ułożone na wzór przykładów CKE. Prawdziwe arkusze z poprzednich lat są na stronie cke.gov.pl i warto zrobić także je.</p></section></div>`;
}

function intro(root, n, { rerender }) {
  root.innerHTML = `<div class="ekran">${back('#/matura', 'Próbna matura')}<div><p class="numer">Arkusz ${n}</p><h1>Zanim zaczniesz</h1></div>
    <section class="blok"><ul class="budowa"><li>Przygotuj słuchawki i około dwie i pół godziny. Możesz też zrobić arkusz na raty.</li><li>Zegar stoi, gdy wyjdziesz z arkusza albo go zatrzymasz.</li><li>Odpowiedzi zapisują się same, także po zamknięciu strony.</li><li>Części możesz robić w dowolnej kolejności. Na maturze słuchanie jest pierwsze.</li><li>Nie ma podpowiedzi ani tłumacza. Wyjaśnienia zobaczysz na końcu.</li></ul>
      <div class="rzad"><button type="button" class="guzik glowny" data-start>Zacznij arkusz</button></div></section></div>`;
  on(root, 'click', '[data-start]', () => { store.update(s => { s.exams[n] = { past: s.exams[n]?.past ?? [], ...(s.exams[n]?.text ? { text: s.exams[n].text, topic: s.exams[n].topic } : {}), started: today(), left: TIME, answers: {}, own: {}, heard: {}, scores: {} }; }); rerender(); });
}

function exam(root, n, { focus, rerender }) {
  const st = structuredClone(saved(n)), topics = tasksOf(n, 'pisanie')[0].topics, $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  st.answers ??= {}; st.own ??= {}; st.heard ??= {}; st.scores ??= {}; st.points ??= {};
  let timer, tick, part = st.finished ? 'sluchanie' : st.part ?? 'sluchanie', gone = false;
  const save = () => { clearTimeout(timer); if (!gone) store.update(s => { s.exams[n] = structuredClone(st); }); };
  const later = () => { clearTimeout(timer); timer = setTimeout(save, 500); };
  focus('#/matura');

  root.innerHTML = `<div class="ekran arkusz-ekran matura"><div><h1>Próbna matura, arkusz ${n}</h1></div><div data-wynik></div>
    <div class="matura-pasek">${st.finished ? '' : '<div class="zegar"><span data-czas role="timer"></span><button type="button" class="guzik maly" data-zegar></button></div>'}<div class="matura-czesci" role="group" aria-label="Części arkusza">${Object.entries(PARTS).map(([k, [l]]) => `<button type="button" data-czesc="${k}">${l}<small data-ile="${k}"></small></button>`).join('')}</div></div>
    ${Object.keys(PARTS).map(k => `<section class="czesc-matury" data-strona="${k}" aria-label="${PARTS[k][0]}"></section>`).join('')}
    <div class="rzad matura-dol"><button type="button" class="guzik glowny" data-dalej></button>${st.finished ? '' : '<button type="button" class="guzik" data-zakoncz>Zakończ i sprawdź</button>'}</div><div data-pytanie aria-live="polite"></div></div>`;

  const tasks = {};
  for (const k of closed) tasks[k] = tasksOf(n, k).map(t => {
    const box = document.createElement('div'); $(`[data-strona="${k}"]`).append(box);
    return sheet(box, t, { exam: { saved: st.answers, own: st.own, heard: st.heard, change() { counts(); later(); }, credit() { st.points[k] = tasks[k].reduce((a, x) => a + x.points(), 0); result(); save(); } } });
  });

  // Wypowiedź pisemna
  const page = $('[data-strona="pisanie"]'), text = () => $('[data-praca]');
  function essay() {
    const t = topics[st.topic];
    page.innerHTML = `<div class="zadanie-matury"><h2>Zadanie ${tasksOf(n, 'pisanie')[0].nr}. Wypowiedź pisemna <span class="razem">(0-13)</span></h2><p>Wypowiedz się na jeden z tematów. Tekst ma mieć od 200 do 250 wyrazów i cechy podanej formy.</p>
      <fieldset class="grupa"><legend class="ukryte">Temat</legend><div class="tematy-matury">${topics.map((x, i) => `<label><input type="radio" name="temat" value="${i}" ${st.topic === i ? 'checked' : ''} ${st.finished ? 'disabled' : ''}><span><b>Temat ${i + 1}</b>${esc(x.task)}</span></label>`).join('')}</div></fieldset>
      <div class="formularz" style="max-width:none"><label>${t ? esc(`${formName(t.form)}: ${t.title}`) : 'Twój tekst'}<textarea class="pole" id="praca" data-praca lang="en" spellcheck="false" ${st.finished ? 'readonly' : ''}>${esc(st.text)}</textarea></label></div><p data-wyrazy></p>
      ${st.finished ? `<ul class="wskazowki">${clues(st.text ?? '', t?.form).map(([ok, x]) => `<li class="${ok ? 'dobra' : ''}"><span aria-hidden="true">${ok ? '✓' : '!'}</span>${esc(x)}</li>`).join('')}</ul>
        <section class="blok"><h3>Oceń swój tekst</h3><p class="cichy">Aplikacja nie umie ocenić wypracowania. Przyznaj sobie punkty według kryteriów CKE albo poproś o to nauczyciela.</p><form class="formularz" data-ocena>${scoreForm(st.scores)}</form><div data-suma aria-live="polite">${scoreText(st.scores, words(st.text ?? ''))}</div></section>
        <h3>Wzorcowe prace</h3>${topics.map((x, i) => `<details class="rozwijane"><summary>Temat ${i + 1}: ${esc(x.title)}</summary>${modelBody(x.model)}</details>`).join('')}` : ''}</div>`;
    length();
  }
  const length = () => { const c = words(text().value); $('[data-wyrazy]').textContent = `${plural(c, 'wyraz', 'wyrazy', 'wyrazów')}. ${c || st.finished ? zone(c) : ''}`; };
  essay();

  function counts() {
    for (const k of closed) $(`[data-ile="${k}"]`).textContent = st.finished ? `${st.points[k]} z ${PARTS[k][1]}` : `${PARTS[k][1] - tasks[k].reduce((a, t) => a + t.missing().length, 0)} z ${PARTS[k][1]}`;
    const w = writing(st); $('[data-ile="pisanie"]').textContent = st.finished ? (w === null ? 'oceń' : `${w} z 13`) : words(st.text ?? '') ? plural(words(st.text), 'wyraz', 'wyrazy', 'wyrazów') : 'brak';
  }
  function show(to, move) {
    part = to; if (!st.finished) { st.part = to; later(); }
    dispatchEvent(new CustomEvent('gra')); // zatrzymuje nagranie z innej części
    $$('[data-strona]').forEach(x => { x.hidden = x.dataset.strona !== to; });
    $$('[data-czesc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.czesc === to));
    const keys = Object.keys(PARTS), next = keys[keys.indexOf(to) + 1], b = $('[data-dalej]');
    b.hidden = !next; b.dataset.dalej = next ?? ''; b.textContent = next ? `Dalej: ${PARTS[next][0].toLowerCase()}` : '';
    $('[data-pytanie]').innerHTML = '';
    if (move) { $('.matura-pasek').scrollIntoView({ block: 'start' }); scrollBy(0, -70); }
  }
  function result() {
    const r = summary(st), w = writing(st);
    $('[data-wynik]').innerHTML = `<div class="blok"><p class="pytanie">Wynik: ${r.points} z ${r.max} punktów, czyli ${percent(r)}%</p>
      <ul class="wynik-matury">${Object.entries(PARTS).map(([k, [l, max]]) => { const p = k === 'pisanie' ? w : st.points[k]; return `<li><span>${l}</span><span class="pasek" aria-hidden="true"><i style="width:${(p ?? 0) / max * 100}%"></i></span><b>${p === null ? 'do oceny' : `${p} z ${max}`}</b></li>`; }).join('')}</ul>
      <p>${w === null ? 'Bez pisania liczymy z 47. Przejdź do części „Pisanie” i oceń swój tekst, a wynik będzie z 60. ' : ''}Przy każdym zadaniu jest teraz wyjaśnienie, a w tekstach działa tłumacz.</p>${st.late ? '<p class="cichy">Arkusz skończony po czasie.</p>' : ''}
      <div class="rzad"><button type="button" class="guzik" data-od-nowa>Zrób ten arkusz od nowa</button></div></div>`;
    counts();
  }

  // Zegar: idzie tylko tutaj, więc wyjście z arkusza go zatrzymuje.
  let before = 0, sinceSave = 0;
  const clock = () => {
    const s = Math.max(0, st.left), el = $('[data-czas]'); if (!el) return;
    el.innerHTML = s ? `<b>${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}</b>` : '<b>Czas minął</b>';
    $('[data-zegar]').textContent = tick ? 'Zatrzymaj' : 'Wznów'; $('[data-zegar]').hidden = !s;
  };
  const stop = () => { clearInterval(tick); tick = null; };
  function run() {
    if (st.finished || st.left <= 0) return;
    before = Date.now(); stop();
    tick = setInterval(() => {
      // Uśpiony telefon nie zabiera całego czasu: liczymy najwyżej minutę na raz.
      const now = Date.now(), d = Math.min(60, (now - before) / 1000); before = now; st.left = Math.max(0, st.left - d); sinceSave += d;
      if (sinceSave > 15) { sinceSave = 0; save(); }
      if (st.left <= 0) { stop(); st.late = true; save(); toast('150 minut minęło. Na maturze to koniec, ale tutaj możesz spokojnie dokończyć.'); }
      clock();
    }, 1000);
  }

  function finish() {
    stop(); $('[data-pytanie]').innerHTML = '';
    st.finished = today(); for (const k of closed) { tasks[k].forEach(t => t.finish()); st.points[k] = tasks[k].reduce((a, t) => a + t.points(), 0); }
    save(); rerender(); scrollTo(0, 0);
  }
  if (st.finished) { for (const k of closed) tasks[k].forEach(t => t.finish()); result(); }
  counts(); show(part); if (!st.finished) { run(); clock(); }

  on(root, 'click', '[data-czesc]', b => show(b.dataset.czesc, true));
  on(root, 'click', '[data-dalej]', b => show(b.dataset.dalej, true));
  on(root, 'click', '[data-zegar]', () => { if (tick) { stop(); save(); } else run(); clock(); });
  on(root, 'change', '[name=temat]', i => { st.topic = +i.value; const v = text().value; st.text = v; essay(); $(`[name=temat][value="${i.value}"]`).focus({ preventScroll: true }); later(); });
  root.addEventListener('input', e => { if (e.target.matches('[data-praca]')) { st.text = e.target.value; length(); counts(); later(); } });
  root.addEventListener('change', e => { if (e.target.closest('[data-ocena]')) { st.scores[e.target.name] = +e.target.value; $('[data-suma]').innerHTML = scoreText(st.scores, words(st.text ?? '')); result(); save(); } });
  on(root, 'click', '[data-zakoncz]', () => {
    const left = closed.map(k => [k, tasks[k].reduce((a, t) => a + t.missing().length, 0)]).filter(x => x[1]), long = closed.flatMap(k => tasks[k].flatMap(t => t.long())), c = words(st.text ?? '');
    $('[data-pytanie]').innerHTML = `<div class="blok"><h2>Kończysz arkusz?</h2><p>${left.length ? `Bez odpowiedzi: ${left.map(([k, x]) => `${PARTS[k][0].toLowerCase()} ${x}`).join(', ')}. Punktów ujemnych nie ma, więc warto zgadywać.` : 'Wszystkie odpowiedzi są wpisane.'}</p>
      ${long.length ? `<p>Za dużo wyrazów, więc będzie 0 punktów: ${long.join(', ')}.</p>` : ''}${!c ? '<p>Nie ma jeszcze wypowiedzi pisemnej.</p>' : st.topic === undefined ? '<p>Nie zaznaczyłaś, na który temat piszesz.</p>' : c < 160 ? `<p>Wypowiedź ma ${plural(c, 'wyraz', 'wyrazy', 'wyrazów')}, a poniżej 160 liczy się tylko zgodność z poleceniem.</p>` : ''}
      <p>Po sprawdzeniu nie zmienisz już odpowiedzi.</p><div class="rzad"><button type="button" class="guzik glowny" data-tak>Tak, sprawdź arkusz</button><button type="button" class="guzik" data-nie>Jeszcze pracuję</button></div></div>`;
    $('[data-nie]').focus({ preventScroll: true }); $('[data-pytanie]').scrollIntoView({ block: 'center' });
  });
  on(root, 'click', '[data-nie]', () => { $('[data-pytanie]').innerHTML = ''; $('[data-zakoncz]').focus({ preventScroll: true }); });
  on(root, 'click', '[data-tak]', finish);
  on(root, 'click', '[data-od-nowa]', () => {
    const old = structuredClone(st), r = summary(st); gone = true;
    store.update(s => { s.exams[n] = { past: [...(st.past ?? []), { date: st.finished, ...r }] }; }); rerender();
    toast('Arkusz jest czysty. Poprzedni wynik zapamiętałam.', { label: 'Cofnij', run() { store.update(s => { s.exams[n] = old; }); rerender(); } });
  });
  const away = () => save();
  addEventListener('pagehide', away);
  return () => { stop(); save(); gone = true; removeEventListener('pagehide', away); };
}

export default function (root, ctx) {
  const n = ctx.params[0];
  if (!n || !tasksOf(n, 'pisanie').length) return void hub(root);
  return saved(n)?.started ? exam(root, n, ctx) : void intro(root, n, ctx);
}
