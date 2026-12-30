// Zapis postępów. Jedyne miejsce, które dotyka localStorage.
const KEY = 'angielski-matura';
export const VERSION = 5;

const defaults = () => ({
  version: VERSION,
  settings: { theme: 'auto', translator: true, voice: 'en-GB', dailyLimit: 30, textSize: 'normal', countdown: true },
  reviews: {},      // id -> { box: 1-5, due: 'RRRR-MM-DD', hard: true, gdy ostatnio było „nie umiem” }
  sections: {},     // numer -> { state: ręczny stan lub '', touched, mastered, pinned, note }
  quizzes: [],      // { section, date, correct, total }
  ownCards: [],     // { id, set, en, pl, example, answers? }
  mistakes: [],     // { id, wrong, right, why, source, section, cause, date, mastered }
  drafts: [],       // { id, form, text, seconds, date, scores }
  reports: [],      // { id, date, note }
  reading: {},      // id tekstu maturalnego -> { date, correct, total, best }
  exams: {},        // numer arkusza -> { started, left, answers, own, heard, text, topic, scores, points, finished, late, past }
  daily: { date: '', count: 0 },
  tree: { points: 0, sections: {} }, // najwyższy stan drzewka, jaki widziała: dzięki temu nigdy się nie cofa
  last: ''
});

// Każda zmiana struktury zapisu: podnieś VERSION i dopisz krok, np. 1: s => ({ ...s, version: 2, nowe: [] })
const migrations = {
  1: s => ({ ...s, version: 2, tree: { points: 0, sections: {} } }),
  // Dawniej „nie umiem” cofało kartę do pudełka 1 bez śladu. Własne i błędy pomijamy, bo tam pudełko 1 znaczy też „nowe”.
  2: s => ({ ...s, version: 3, reviews: Object.fromEntries(Object.entries(isObject(s.reviews) ? s.reviews : {}).map(([id, r]) => [id, isObject(r) && r.box === 1 && !/^(own|err)-/.test(id) ? { ...r, hard: true } : r])) }),
  3: s => ({ ...s, version: 4, reading: {} }),
  4: s => ({ ...s, version: 5, exams: {} })
};

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

function normalise(raw) {
  if (!isObject(raw) || !Number.isInteger(raw.version)) throw new Error('To nie jest zapis z tej aplikacji.');
  if (raw.version > VERSION) throw new Error('Zapis pochodzi z nowszej wersji aplikacji. Odśwież stronę i spróbuj ponownie.');
  let s = raw;
  while (s.version < VERSION) {
    if (!migrations[s.version]) throw new Error('Nie umiem odczytać tak starego zapisu.');
    s = migrations[s.version](s);
  }
  const base = defaults(), out = { ...s };
  for (const [k, v] of Object.entries(base)) {
    if (Array.isArray(v)) out[k] = Array.isArray(s[k]) ? s[k].filter(isObject) : v;
    else if (isObject(v)) out[k] = isObject(s[k]) ? { ...v, ...s[k] } : v;
    else if (typeof s[k] !== typeof v) out[k] = v;
  }
  for (const [id, r] of Object.entries(out.reviews))
    if (!isObject(r) || !(r.box >= 1 && r.box <= 5) || !/^\d{4}-\d\d-\d\d$/.test(r.due)) delete out.reviews[id];
  for (const [id, r] of Object.entries(out.reading)) if (!isObject(r) || !Number.isInteger(r.best) || !(r.total > 0)) delete out.reading[id];
  for (const [id, x] of Object.entries(out.exams)) if (!isObject(x) || (x.started && !Number.isFinite(x.left))) delete out.exams[id];
  for (const [id, x] of Object.entries(out.sections)) if (!isObject(x)) delete out.sections[id];
  const share = v => typeof v === 'number' && v >= 0 && v <= 1;
  if (!(Number.isFinite(out.tree.points) && out.tree.points >= 0)) out.tree.points = 0;
  out.tree.sections = Object.fromEntries(Object.entries(isObject(out.tree.sections) ? out.tree.sections : {}).filter(([, v]) => share(v)));
  return out;
}

let problem = '';
let locked = false; // nie nadpisujemy zapisu, którego nie umiemy odczytać
let state = read();

function read() {
  let text = null;
  try { text = localStorage.getItem(KEY); }
  catch { problem = 'Przeglądarka blokuje zapis, więc postępy znikną po zamknięciu strony.'; return defaults(); }
  if (!text) return defaults();
  try { return normalise(JSON.parse(text)); }
  catch (e) {
    locked = true;
    problem = `Nie udało się odczytać zapisanych postępów. Nic nie usunięto, ale nowe zmiany się nie zapiszą. Pobierz kopię w ustawieniach. (${e.message})`;
    return defaults();
  }
}

function write() {
  if (locked) return false;
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch {
    problem = 'Nie udało się zapisać postępów. Zrób kopię w ustawieniach.';
    dispatchEvent(new CustomEvent('zapis-problem'));
    return false;
  }
}

// Druga karta przeglądarki zapisała postępy: bierzemy nowszą wersję, żeby jej nie nadpisać.
addEventListener('storage', e => { if (e.key === KEY && !locked) state = read(); });

export const store = {
  get state() { return state; },
  get problem() { return problem; },
  update(change) { change(state); return write(); },
  section(id) { return state.sections[id] ?? {}; },
  setSection(id, patch) { this.update(s => { s.sections[id] = { ...s.sections[id], ...patch }; }); },
  export() {
    // Gdy zapis jest nieczytelny, oddajemy go w oryginale.
    return locked ? localStorage.getItem(KEY) : JSON.stringify(state, null, 2);
  },
  check(text) {
    let raw;
    try { raw = JSON.parse(text); } catch { throw new Error('Ten plik jest uszkodzony albo to nie jest kopia postępów.'); }
    return normalise(raw);
  },
  // Poprzedni stan trafia do osobnego klucza, więc import da się cofnąć.
  replace(next) {
    try {
      const old = localStorage.getItem(KEY);
      if (old) localStorage.setItem(KEY + '-poprzedni', old);
    } catch { throw new Error('Nie udało się odłożyć obecnych postępów, więc nic nie zmieniłam.'); }
    const before = state, wasLocked = locked;
    state = next; locked = false;
    if (!write()) { state = before; locked = wasLocked; throw new Error('Nie udało się zapisać kopii.'); }
    problem = '';
  },
  // Czy jest co zerować. Same ustawienia się nie liczą.
  get started() {
    return ['quizzes', 'ownCards', 'mistakes', 'drafts'].some(k => state[k].length) || Object.keys(state.reviews).length > 0 || Object.keys(state.reading).length > 0 || Object.keys(state.exams).length > 0 || state.tree.points > 0
      || Object.values(state.sections).some(x => Object.values(x).some(Boolean));
  },
  // Nowy początek: ustawienia zostają, a to, co sama wpisała, tylko gdy keep. Idzie przez replace, więc da się cofnąć.
  restart(keep, day) {
    const next = { ...defaults(), settings: { ...state.settings }, reports: structuredClone(state.reports) };
    if (keep) {
      for (const k of ['ownCards', 'mistakes', 'drafts']) next[k] = structuredClone(state[k]);
      for (const [id, x] of Object.entries(state.exams)) if (x.text) next.exams[id] = { text: x.text, topic: x.topic };
      for (const [id, x] of Object.entries(state.sections)) if (x.note || x.pinned) next.sections[id] = { ...(x.note && { note: x.note }), ...(x.pinned && { pinned: true }) };
      for (const x of [...next.ownCards, ...next.mistakes.filter(m => !m.mastered)]) next.reviews[x.id] = { box: 1, due: day };
    }
    this.replace(next);
  },
  get previous() { try { return localStorage.getItem(KEY + '-poprzedni'); } catch { return null; } }
};
