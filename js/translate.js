// Tłumacz słówek: własny słownik z data/dictionary, bez wysyłania czegokolwiek.
import { store } from './store.js';
import { db } from './data.js';
import { esc, newId, today } from './ui.js';
import { speak } from './speech.js';

const key = t => t.toLowerCase().replace(/[’‘]/g, "'");
const pattern = forms => new RegExp(`(?<![\\p{L}'’])(?:${forms.sort((a, b) => b.length - a.length).map(f => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]")).join('|')})(?!\\p{L})`, 'giu');
const word = /[\p{L}]+(?:['’][\p{L}]+)*/gu;
let dictionary = new Map(), cards = new Map(), general = null, extra = {};

export function prepare() {
  dictionary = new Map(db.dictionary.map(d => [key(d.form), d]));
  cards = new Map();
  for (const c of db.cards) for (const f of [c.forms?.[0] ?? c.en, ...(c.forms ? [] : c.answers ?? [])]) if (!cards.has(key(f)) || key(c.en) === key(f)) cards.set(key(f), c.pl);
  general = dictionary.size ? pattern([...dictionary.keys()]) : null;
}

const unknown = t => esc(t).replace(/&#39;/g, "'").replace(word, m => /^(amp|lt|gt|quot)$/.test(m) ? m : `<span class="w" lang="en">${m}</span>`);

// Angielski tekst z podpowiedziami. exclude: słowa, których nie zdradzamy. glossary: znaczenia tylko w tym tekście.
export function en(text, { glossary = {}, exclude = [] } = {}) {
  const own = Object.fromEntries(Object.entries(glossary).map(([k, v]) => [key(k), v])), secret = exclude.map(key);
  const forms = Object.keys(own);
  const re = forms.length ? pattern([...new Set([...forms, ...dictionary.keys()])]) : general;
  if (!re) return unknown(text);
  let out = '', at = 0;
  for (const m of text.matchAll(re)) {
    const k = key(m[0]);
    out += unknown(text.slice(at, m.index));
    if (secret.includes(k)) out += `<span lang="en">${esc(m[0])}</span>`;
    else {
      if (own[k]) extra[k + '|' + own[k]] = { form: k, base: dictionary.get(k)?.base ?? k, pl: own[k] };
      out += `<span class="w" lang="en" data-w="${esc(own[k] ? k + '|' + own[k] : k)}">${esc(m[0])}</span>`;
    }
    at = m.index + m[0].length;
  }
  return out + unknown(text.slice(at));
}

// Para na fiszkę. „Went out = zgasły” to nie „go out = zgasły”, więc do formy podstawowej szukamy jej własnego tłumaczenia.
// Gdy go nie ma, na fiszkę trafia forma z tekstu: ta para jest zawsze prawdziwa.
export function flashcard(d) {
  const form = d.form ?? d.base, base = key(d.base);
  if (key(form) === base) return { en: d.base, pl: d.pl };
  const plain = d.pl.replace(/\s*\((?:przeszłość|forma -ing|-ing|[IVi ,]+ forma)\)$/, ''), first = plain.match(/^\p{L}+/u)?.[0] ?? '';
  if (/ć$|^(po)?móc$|^(po)?biec$|^u?piec$/.test(first) && !/ość$/.test(first)) return { en: d.base, pl: plain };
  // „Boxes = pudełka”, ale karta „box” to loża w teatrze: bierzemy tylko tłumaczenie o podobnym początku.
  const starts = t => (t.toLowerCase().match(/\p{L}{3,}/gu) ?? []).map(w => w.slice(0, 3)), mine = starts(plain);
  const pl = [dictionary.get(base)?.pl, cards.get(base)].find(t => t && starts(t).some(w => mine.includes(w)));
  return pl ? { en: d.base, pl } : { en: form, pl: d.pl };
}

const enabled = () => store.state.settings.translator;
const box = () => document.querySelector('#dymek');
let pinned = false, timer;

export function refresh() {
  const on = enabled(), button = document.querySelector('#tlumacz');
  document.body.classList.toggle('tl', on);
  button.setAttribute('aria-checked', on);
  button.textContent = 'Tłumacz: ' + (on ? 'włączony' : 'wyłączony');
  mark(document);
  if (!on) close();
}
function mark(root) {
  const on = enabled();
  root.querySelectorAll?.('.w[data-w]').forEach(e => {
    if (on) { e.tabIndex = 0; e.setAttribute('role', 'button'); } else { e.removeAttribute('tabindex'); e.removeAttribute('role'); }
  });
}
export function close() {
  clearTimeout(timer); box().hidden = true; pinned = false;
  document.querySelector('.w.otwarte')?.classList.remove('otwarte');
}

// Zdanie, w którym stoi słowo: trafia na fiszkę jako przykład.
function sentence(el) {
  const block = el.closest('p,li,h1,.zdanie-en,.klocek,.strona') ?? el.parentElement;
  if (block.matches('.klocek')) return '';
  return block.textContent.match(/[^.!?]+[.!?]+/g)?.find(s => s.includes(el.textContent))?.trim() ?? '';
}

function open(el, pin) {
  if (!enabled()) return;
  close(); pinned = pin; el.classList.add('otwarte');
  const b = box(), d = extra[el.dataset.w] ?? dictionary.get(el.dataset.w), text = el.textContent;
  if (d) {
    const card = flashcard(d), has = store.state.ownCards.some(c => c.en === card.en);
    b.innerHTML = `<strong>${esc(d.pl)}</strong><span>Forma podstawowa: <span lang="en">${esc(d.base)}</span></span>
      <div class="rzad"><button type="button" data-posluchaj>Posłuchaj</button><button type="button" data-dodaj ${has ? 'disabled' : ''}>${has ? 'Jest w fiszkach' : 'Dodaj do fiszek'}</button></div>`;
    b.querySelector('[data-dodaj]').addEventListener('click', e => {
      const id = newId('own-');
      store.update(s => { s.ownCards.push({ id, set: 'Z tłumacza', ...card, example: sentence(el) }); s.reviews[id] = { box: 1, due: today() }; });
      e.target.textContent = 'Dodano do fiszek'; e.target.disabled = true; b.querySelector('button').focus();
    });
  } else {
    b.innerHTML = `<strong lang="en">${esc(text)}</strong><span>Nie mam jeszcze tego słowa.</span>
      <div class="rzad"><button type="button" data-posluchaj>Posłuchaj</button><a href="https://dictionary.cambridge.org/dictionary/english-polish/${encodeURIComponent(key(text))}" target="_blank" rel="noopener noreferrer">Sprawdź w słowniku</a></div>`;
  }
  b.querySelector('[data-posluchaj]').addEventListener('click', () => speak(d?.base ?? text));
  b.hidden = false;
  const r = el.getBoundingClientRect(), width = document.documentElement.clientWidth, menu = innerWidth < 860 && !document.body.classList.contains('skupienie') ? 80 : 0;
  const shift = parseFloat(getComputedStyle(document.body).paddingLeft) || 0;
  b.style.left = Math.max(12 + shift, Math.min(r.left, width - b.offsetWidth - 12)) + 'px';
  b.style.top = scrollY + (r.bottom + b.offsetHeight + 8 < innerHeight - menu ? r.bottom + 6 : r.top - b.offsetHeight - 6) + 'px';
}

export function start() {
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const w = e.target.closest('.w[data-w]');
    if (w && !pinned) { if (!w.classList.contains('otwarte')) open(w, false); else clearTimeout(timer); }
    else if (e.target.closest('#dymek')) clearTimeout(timer);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'mouse' && !pinned && e.target.closest('.w,#dymek')) { clearTimeout(timer); timer = setTimeout(() => { if (!pinned) close(); }, 300); }
  });
  document.addEventListener('click', e => {
    const w = e.target.closest('.w');
    if (w && enabled() && !w.closest('button,a')) open(w, true);
    else if (!e.target.closest('#dymek') && !box().hidden) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !box().hidden) { const w = document.querySelector('.w.otwarte'); close(); w?.focus(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.w')) { e.preventDefault(); e.stopPropagation(); open(e.target, true); box().querySelector('button').focus(); }
  }, true);
  document.querySelector('#tlumacz').addEventListener('click', () => { store.update(s => { s.settings.translator = !s.settings.translator; }); refresh(); });
  new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) mark(n); }).observe(document.querySelector('#main'), { childList: true, subtree: true });
}
