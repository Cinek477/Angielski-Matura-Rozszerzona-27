// Sprawdzanie odpowiedzi. Pisownia jak na maturze: literówka to błąd, ale z podpowiedzią.
export const norm = t => t.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim().replace(/\s*[.?!]+$/, '');

export function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

export function check(given, answers) {
  const g = norm(given), good = answers.map(norm);
  if (good.includes(g)) return { ok: true, close: false };
  return { ok: false, close: g !== '' && good.some(a => distance(g, a) <= (a.replace(/[^a-z]/g, '').length > 8 ? 2 : 1)) };
}

export const countWords = t => t.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;

// Fiszka „get on with somebody”: uznajemy też sb oraz wersję bez dopełnienia.
export function cardAnswers(card) {
  const out = new Set([card.en, ...(card.answers ?? [])]);
  for (const a of [...out]) {
    out.add(a.replace(/\bsomebody\b/g, 'sb').replace(/\bsomething\b/g, 'sth'));
    out.add(a.replace(/\bsomebody\b/g, 'someone'));
    out.add(a.replace(/ (somebody|something)$/, ''));
  }
  // „put something on”: także „put on something” i samo „put on”. „Your” w słownikach bywa zapisane jako „one’s”.
  for (const x of [...out]) {
    const m = x.match(/^(\S+) (?:somebody|something|someone|sb|sth) (up|down|on|off|out|in|away|back|over|aside)$/);
    if (m) { out.add(`${m[1]} ${m[2]}`); for (const o of ['something', 'somebody', 'sth', 'sb']) out.add(`${m[1]} ${m[2]} ${o}`); }
    if (/\byour\b/.test(x)) out.add(x.replace(/\byour\b/g, "one's"));
  }
  // „be fond of something”: samo „fond of” też jest dobre. „Not” zostaje, bo bez niego sens jest odwrotny.
  for (const a of [...out]) {
    if (/^be /.test(a)) out.add(a.replace(/^be /, ''));
    if (/^not (?!be )/.test(a)) { out.add(a.replace(/^not /, "don't ")); out.add(a.replace(/^not /, 'do not ')); }
  }
  return [...out];
}

// Fiszki uczą słówek, więc łącznik i spacja znaczą to samo, a przedimek na początku nie jest ważny („a few” to jednak nie „few”).
const loose = t => norm(t).replace(/[-‐‑–]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:a|an|the) (?!(?:few|little|lot|bit)\b)/, '');
const noArticles = t => t.split(' ').filter(w => !/^(a|an|the|my|your|his|her|its|our|their|one's)$/.test(w)).join(' ');
// article: różni się tylko przedimek albo „your” w środku. To „prawie”, bo bywa ważny („lose your temper”).
export function checkCard(given, answers) {
  const g = loose(given), good = answers.map(loose), r = check(g, good);
  if (r.ok || !g) return r;
  const bare = noArticles(g), article = bare !== '' && good.some(a => noArticles(a) === bare);
  return { ok: false, close: r.close || article, article };
}

const bare = w => norm(w).replace(/[^\p{L}\p{N}']/gu, '');
const split = t => t.split(/\s+/).filter(w => bare(w));

// Porównanie słowo po słowie do dyktanda: [{ word, status: 'ok' | 'missing' | 'extra' }]
export function compareWords(given, target) {
  const a = split(given), b = split(target), t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    t[i][j] = bare(a[i]) === bare(b[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && bare(a[i]) === bare(b[j])) { out.push({ word: b[j], status: 'ok' }); i++; j++; }
    else if (i < a.length && (j === b.length || t[i + 1][j] >= t[i][j + 1])) out.push({ word: a[i++], status: 'extra' });
    else out.push({ word: b[j++], status: 'missing' });
  }
  return out;
}

// „Znajdź błąd”: które słowa w zdaniu są błędne. Gdy takie słowo stoi w zdaniu kilka razy, liczą się te najbliżej miejsca,
// w którym zdanie zaczyna się różnić od poprawnego („He is late, is he?”: drugie „is”).
export function wrongPlaces(words, wrong, right) {
  const plain = w => w.replace(/[.,!?]/g, ''), target = right.split(' ').map(plain), list = words.map(plain);
  const split = list.findIndex((w, i) => w !== target[i]);
  return wrong.flatMap(w => {
    const at = list.flatMap((x, i) => x === w ? [i] : []);
    // Ile z nich znika w poprawnym zdaniu: w „What do you do right now?” błędne są oba „do”.
    const n = Math.max(1, at.length - target.filter(x => x === w).length);
    return at.sort((a, b) => Math.abs(a - split) - Math.abs(b - split)).slice(0, n);
  });
}
