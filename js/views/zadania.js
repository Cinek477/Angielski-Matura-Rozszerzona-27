// Zestaw zadań na jednej stronie: losowane z puli, każde sprawdzane osobno.
import { store } from '../store.js';
import { section } from '../data.js';
import { touch } from '../progress.js';
import { check, countWords, wrongPlaces } from '../check.js';
import { en } from '../translate.js';
import { esc, on, shuffle, today, result, toast, plural } from '../ui.js';
import { report, saveMistake } from './parts.js';
import { scene } from '../scenes.js';

export const TYPES = { picture: 'Obrazek', chat: 'Rozmowa', order: 'Ułóż zdanie', spot: 'Znajdź błąd', choice: 'Wybór', gap: 'Luka', wordformation: 'Słowotwórstwo', transformation: 'Transformacja', translation: 'Tłumaczenie', grammaticalisation: 'Gramatykalizacja', lexicalset: 'Set leksykalny' };
const task = q => ({
  picture: 'Które zdanie pasuje do obrazka?',
  chat: 'Co pasuje w tej rozmowie?',
  order: 'Ułóż zdanie. Jeden kafelek jest niepotrzebny.',
  spot: 'Dotknij słowa, które jest błędne.',
  choice: 'Wybierz poprawną odpowiedź.',
  gap: 'Uzupełnij lukę.',
  wordformation: `Wstaw słowo <strong lang="en">${esc(q.keyword)}</strong> w odpowiedniej formie.`,
  transformation: `Dokończ drugie zdanie tak, żeby znaczyło to samo. Użyj słowa <strong lang="en">${esc(q.keyword)}</strong> i go nie zmieniaj.`,
  translation: 'Przetłumacz fragment w nawiasie.',
  grammaticalisation: `Uzupełnij zdanie wyrazami <strong lang="en">${esc((q.words ?? []).join(' / '))}</strong>. Zachowaj kolejność, zmień formy i dodaj, czego brakuje.`,
  lexicalset: 'Znajdź jedno słowo, które pasuje do wszystkich trzech zdań.'
}[q.type]);

// Całe akapity i wybór najlepszego zdania nic nie znaczą w zeszycie błędów bez polecenia.
const kept = q => !q.task || !!q.prompt;
const capital = t => t[0].toUpperCase() + t.slice(1);
const picks = q => ['choice', 'picture', 'chat'].includes(q.type);
const lines = q => ['picture', 'order', 'spot', 'chat'].includes(q.type) ? [] : q.type === 'lexicalset' ? q.sentences : [q.prompt, q.gapped].filter(Boolean);
// Pełne zdanie z odpowiedzią. Nawiasy w pytaniach to zawsze podpowiedzi, więc znikają.
function fill(q, text) {
  if (q.type === 'picture') return text;
  if (q.type === 'order') return text === '…' ? text : capital(text) + q.end;
  if (q.type === 'spot') return q.answers.includes(text) ? text : q.prompt;
  if (q.type === 'chat') return q.chat.find(m => m.text.includes('___')).text.replace('___', () => text);
  const t = q.type === 'lexicalset' ? q.sentences[0] : q.gapped ?? q.prompt ?? '';
  return t.includes('___') ? t.replace('___', () => text).replace(/\s*\([^)]*\)/g, '') : text;
}

// Po kolei z każdego rodzaju, żeby w zestawie nie trafiło się dziesięć takich samych zadań.
function varied(pool, n) {
  const by = {}; for (const q of shuffle(pool)) (by[q.type] ??= []).push(q);
  const kinds = shuffle(Object.values(by)), out = [];
  while (out.length < n && kinds.some(k => k.length)) for (const k of kinds) if (k.length && out.length < n) out.push(k.pop());
  return shuffle(out);
}

// Mix: działy po równo, a z każdego działu ten rodzaj zadania, którego dotąd było najmniej.
function even(pool, n) {
  const by = {}; for (const q of shuffle(pool)) (by[q.section] ??= []).push(q);
  const sets = shuffle(Object.values(by)), used = {}, out = [];
  while (out.length < n && sets.some(k => k.length)) for (const k of sets) if (k.length && out.length < n) {
    const best = k.reduce((a, q, i) => (used[q.type] ?? 0) < (used[k[a].type] ?? 0) ? i : a, 0), [q] = k.splice(best, 1);
    used[q.type] = (used[q.type] ?? 0) + 1; out.push(q);
  }
  return shuffle(out);
}

// Najpierw zadania, których w tej wizycie jeszcze nie było.
const seen = new Set();
function draw(pool, n, choose = varied) {
  let fresh = pool.filter(q => !seen.has(q.id));
  let out = choose(fresh, n);
  if (out.length < n) { pool.forEach(q => seen.delete(q.id)); const have = new Set(out); out = shuffle([...out, ...choose(pool.filter(q => !have.has(q)), n - out.length)]); }
  out.forEach(q => seen.add(q.id));
  return out;
}
const bubbles = (q, text) => `<div class="czat">${q.chat.map(m => `<p class="${m.me ? 'ja' : ''}" lang="en">${text ? en(m.text.replace('___', () => text), q) : esc(m.text).replace('___', '<span class="luka"></span>')}</p>`).join('')}</div>`;


// Jedno zadanie. `done(ok)` po pierwszej odpowiedzi, `fixed()` gdy zaliczy ją sama. `practice`: poprawianie pomyłek, bez zapisu.
function task1(box, source, number, { practice, here, done, fixed }) {
  const q = source.options ? { ...source, options: shuffle(source.options) } : source;
  let state = null, undo = null, built = [];
  const $ = s => box.querySelector(s), $$ = s => box.querySelectorAll(s);
  // Tłumacz działa dopiero po odpowiedzi, więc tu zwykły tekst.
  box.innerHTML = `<div class="polecenie"><span class="nr">${number}</span><h3>${q.task ? esc(q.task) : task(q)}</h3></div>${q.type === 'picture' ? `<div class="obrazek">${scene(q.scene)}</div>` : ''}${q.type === 'chat' ? `<div data-czat>${bubbles(q)}</div>` : ''}
    <div class="sekcja" data-tresc ${lines(q).length ? '' : 'hidden'}>${lines(q).map(l => `<p class="pytanie" lang="en">${esc(l)}</p>`).join('')}</div>
    ${picks(q) ? `<div class="odpowiedzi">${q.options.map((o, i) => `<button type="button" class="guzik" lang="en" data-opcja="${i}">${esc(o)}</button>`).join('')}</div>`
      : q.type === 'spot' ? `<p class="slowa-do-klikniecia" lang="en">${q.prompt.split(' ').map((w, i) => `<button type="button" data-slowo="${i}">${esc(w)}</button>`).join(' ')}</p>`
      : q.type === 'order' ? `<div class="ukladanka ${q.task ? 'ze-zdan' : ''}"><div class="ulozone" lang="en" role="group" aria-label="Twoje zdanie"></div><div class="kafle" lang="en">${shuffle([...q.words, ...(q.extra ?? [])]).map((w, i) => `<button type="button" data-kafel="${i}">${esc(w)}</button>`).join('')}</div><div class="rzad"><button type="button" class="guzik glowny" data-gotowe disabled>Sprawdź</button><button type="button" class="guzik" data-niewiem>Nie wiem</button></div></div>`
      : `<form><label class="etykieta"><span class="ukryte">Twoja odpowiedź</span><input class="pole" name="o" lang="en" placeholder="Twoja odpowiedź" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${q.maxWords ? `<small>Najwyżej ${plural(q.maxWords, 'wyraz', 'wyrazy', 'wyrazów')}.</small>` : ''}</label><p data-uwaga role="alert" hidden></p><div class="rzad"><button class="guzik glowny">Sprawdź</button><button type="button" class="guzik" data-niewiem>Nie wiem</button></div></form>`}
    <div aria-live="polite" data-odzew></div>`;

  function feedback() {
    const s = section(q.section), shown = q.answers.filter((a, i, all) => i < (q.type === 'order' ? 1 : 3) && all.indexOf(a) === i).map(a => q.type === 'order' ? fill(q, a) : a);
    const title = state.ok ? (state.own ? 'Zaliczone po Twojej ocenie.' : 'Dobrze!') : state.close ? 'Prawie! Sprawdź pisownię i końcówkę.' : 'Jeszcze nie.';
    $('[data-odzew]').innerHTML = `${result(state.ok, title, `${state.ok && !state.own && q.type !== 'spot' ? '' : `<p>Poprawnie: <strong lang="en">${shown.map(esc).join(' / ')}</strong></p>`}<p>${esc(q.explanation)}</p>`)}
      <div class="drobne">${!state.ok && !picks(q) && q.type !== 'spot' && state.text ? '<button type="button" class="tekstowy" data-tezdobra>Moja odpowiedź też jest dobra</button>' : ''}${s?.area === 'gramatyka' && here !== s.id ? `<a class="tekstowy" href="#/gramatyka/${s.id}${q.construction ? '/' + q.construction : ''}">Zobacz dział ${s.id}</a>` : ''}<button type="button" class="tekstowy" data-zglos>Zgłoś błąd w zadaniu</button></div>`;
  }
  function answer(text, forced) {
    if (state) return;
    const r = forced ?? check(text, q.answers), good = q.answers[0];
    state = { ...r, text };
    touch(q.section);
    if (!r.ok && !practice && kept(q)) undo = saveMistake(q.id, { wrong: fill(q, text || '…'), right: fill(q, good), why: q.explanation, source: 'quiz', section: q.section, cause: r.close ? 'literowka' : '' });
    if ($('form')) { $('form input').disabled = true; $('form .rzad').remove(); }
    $$('[data-opcja]').forEach(b => {
      const o = q.options[b.dataset.opcja];
      if (check(o, q.answers).ok) { b.classList.add('trafna'); b.textContent = '✓ ' + o; } else if (o === text) { b.classList.add('chybiona'); b.textContent = '✗ ' + o; }
    });
    $('.ukladanka > .rzad')?.remove();
    $$('[data-opcja],[data-slowo],.ukladanka button').forEach(b => { b.disabled = true; });
    if (q.type === 'chat') $('[data-czat]').innerHTML = bubbles(q, good);
    $('[data-tresc]').innerHTML = lines(q).map(l => `<p class="pytanie">${en(l, q)}</p>`).join('');
    box.classList.add(r.ok ? 'zrobione' : 'pomylka');
    feedback();
    box.tabIndex = -1; box.focus({ preventScroll: true });
    done(r.ok);
  }

  // Układanka: kafelek przechodzi do zdania, a dotknięty w zdaniu wraca.
  const place = () => {
    $('.ulozone').innerHTML = built.map(i => `<button type="button" data-zdejmij="${i}">${esc($(`[data-kafel="${i}"]`).textContent)}</button>`).join('');
    $$('[data-kafel]').forEach(b => { b.disabled = built.includes(b.dataset.kafel); });
    $('[data-gotowe]').disabled = !built.length;
    ($('[data-kafel]:not(:disabled)') ?? $('[data-gotowe]')).focus({ preventScroll: true });
  };
  on(box, 'click', '[data-opcja]', b => answer(q.options[b.dataset.opcja]));
  on(box, 'click', '[data-kafel]', b => { built.push(b.dataset.kafel); place(); });
  on(box, 'click', '[data-zdejmij]', b => { if (!state) { built = built.filter(i => i !== b.dataset.zdejmij); place(); } });
  on(box, 'click', '[data-gotowe]', () => answer([...$$('.ulozone button')].map(b => b.textContent).join(' ')));
  on(box, 'click', '[data-slowo]', b => {
    const words = [...$$('[data-slowo]')], bad = wrongPlaces(words.map(x => x.textContent), q.wrong, q.answers[0]), ok = bad.includes(words.indexOf(b));
    bad.forEach(i => words[i].classList.add('to-blad'));
    if (!ok) b.classList.add('pudlo');
    answer(b.textContent, { ok, close: false });
  });
  on(box, 'click', '[data-niewiem]', () => answer(''));
  on(box, 'click', '[data-zglos]', b => { report(q.id); b.disabled = true; });
  on(box, 'click', '[data-tezdobra]', () => {
    undo?.(); state.ok = state.own = true; box.classList.replace('pomylka', 'zrobione');
    store.update(s => { s.reports.push({ id: 'odp-' + q.id, item: q.id, date: today(), note: 'Moja odpowiedź: ' + state.text }); });
    feedback(); fixed(); toast('Zaliczone. Odpowiedź zapisałam do sprawdzenia.');
  });
  box.addEventListener('submit', e => {
    e.preventDefault();
    if (state) return;
    const text = $('form input').value.trim(), note = $('[data-uwaga]'), words = countWords(text);
    note.hidden = false;
    if (!text) { note.textContent = 'Najpierw wpisz odpowiedź.'; return; }
    if (q.maxWords && words > q.maxWords) { note.textContent = `Masz ${plural(words, 'wyraz', 'wyrazy', 'wyrazów')}, a limit to ${q.maxWords}. Spróbuj krócej.`; return; }
    note.hidden = true; answer(text);
  });
}

// Cały zestaw. onEnd(correct, total, list, right) po zrobieniu wszystkich zadań, raz na wylosowany zestaw.
export function exercises(root, { pool, n = 10, title, heading = 'h2', here, onEnd, even: evenly, summary }) {
  const choose = evenly ? even : varied;
  function start(list, practice) {
    const total = list.length, right = new Set(), did = new Set(); let saved = false;
    root.innerHTML = `<div class="zestaw"><div class="zestaw-gora"><div><${heading}>${title}</${heading}><p class="cichy">${practice ? 'Poprawiasz pomyłki. To już nie zmienia wyniku.' : pool.length > total ? `Wylosowane: ${total} z ${pool.length}. Kolejność dowolna.` : 'Kolejność dowolna.'}</p></div>${pool.length > n ? `<button type="button" class="guzik" data-losuj>Wylosuj nowe ${n}</button>` : ''}</div>
      <div class="licznik"><div class="pasek" aria-hidden="true"><i style="width:0"></i></div><span data-ile></span></div>
      <ol class="zadania">${list.map(() => '<li class="zadanie"></li>').join('')}</ol><div aria-live="polite" data-wynik></div></div>`;
    const show = () => {
      root.querySelector('.pasek i').style.width = did.size / total * 100 + '%';
      root.querySelector('[data-ile]').textContent = `Zrobione ${did.size} z ${total}`;
      if (did.size < total) return;
      const wrong = list.filter((_, i) => !right.has(i));
      root.querySelector('[data-wynik]').innerHTML = `<div class="blok koniec-zestawu"><p class="pytanie">Dobrze: ${right.size} z ${total}</p><p>${wrong.length ? practice ? (wrong.some(kept) ? 'Wrócą jeszcze w powtórkach.' : 'Przejrzyj wyjaśnienia i spróbuj jeszcze raz.') : !wrong.some(kept) ? 'Możesz je od razu poprawić.' : 'Pomyłki są w zeszycie błędów i wrócą w powtórkach. Możesz je też poprawić od razu.' : 'Wszystko dobrze. Brawo!'}</p>${summary && !practice ? summary(list, right) : ''}<div class="rzad">${wrong.length ? `<button type="button" class="guzik glowny" data-popraw>Popraw pomyłki (${wrong.length})</button>` : ''}<button type="button" class="guzik ${wrong.length ? '' : 'glowny'}" data-losuj>${pool.length > n ? `Wylosuj nowe ${n}` : 'Jeszcze raz'}</button></div></div>`;
      root.querySelector('[data-popraw]')?.addEventListener('click', () => { start(shuffle(wrong), true); top(); });
      if (!practice && !saved) { saved = true; onEnd?.(right.size, total, list, right); }
    };
    root.querySelectorAll('.zadanie').forEach((box, i) => task1(box, list[i], i + 1, { practice, here, done(ok) { did.add(i); if (ok) right.add(i); show(); }, fixed() { right.add(i); show(); } }));
    // Obrazki ożywają dopiero wtedy, gdy je widać.
    const look = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { look.unobserve(e.target); e.target.classList.add('gra'); } }), { threshold: .6 });
    root.querySelectorAll('.obrazek').forEach(e => look.observe(e));
    show();
  }
  const top = () => { root.scrollIntoView({ block: 'start' }); scrollBy(0, -80); root.querySelector('.zestaw').tabIndex = -1; root.querySelector('.zestaw').focus({ preventScroll: true }); };
  on(root, 'click', '[data-losuj]', () => { start(draw(pool, n, choose)); top(); });
  start(draw(pool, n, choose));
}
