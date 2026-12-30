// Powtórki (5 pudełek) i stan działów.
import { store } from './store.js';
import { db, section, cardsOf } from './data.js';
import { today, addDays, shuffle } from './ui.js';

const DAYS = [1, 3, 7, 14, 30];
const POS = { noun: 'rzeczownik', verb: 'czasownik', adjective: 'przymiotnik', adverb: 'przysłówek' };
export { POS };

// Wspólny wygląd wszystkiego, co może wrócić w powtórkach.
export function item(id) {
  const own = store.state.ownCards.find(c => c.id === id);
  if (own) return { id, kind: 'card', card: own };
  const m = store.state.mistakes.find(x => x.id === id);
  if (m) return m.mastered ? null : { id, kind: 'mistake', label: 'Popraw zdanie', front: m.wrong, frontEn: true, back: m.right, backEn: true, more: m.why ?? '' };
  const hit = db.byId.get(id);
  if (!hit) return null;
  const d = hit.data;
  if (hit.kind === 'cards') return { id, kind: 'card', card: d };
  if (hit.kind === 'families') return { id, kind: 'family', label: 'Przypomnij sobie całą rodzinę słowa', front: d.base, frontEn: true, back: d.forms.map(f => f.word).join(', '), backEn: true, more: d.forms.map(f => `${f.word}: ${POS[f.pos]}`).join(', ') };
  if (hit.kind === 'constructions') return { id, kind: 'construction', label: 'Przypomnij sobie wzór i przykład', front: d.title, back: d.pattern, more: d.examples[0].en, moreEn: true };
  return null;
}

export const review = id => store.state.reviews[id];
export const isHard = id => !!review(id)?.hard;
export const isDue = id => { const r = review(id); return !!r && r.due <= today(); };

// Co się stanie po ocenie. Ćwiczenie przed terminem nie przyspiesza karty, ale „nie umiem” ją cofa.
export function preview(id, grade) {
  const r = review(id);
  if (r && !isDue(id) && grade !== 'nie') return { ...r, days: null };
  const box = grade === 'umiem' ? Math.min(5, (r?.box ?? 1) + 1) : grade === 'prawie' ? (r?.box ?? 1) : 1;
  return { box, due: addDays(DAYS[box - 1]), days: DAYS[box - 1] };
}

export function grade(id, value) {
  const { box, due } = preview(id, value), counts = isDue(id);
  store.update(s => {
    // „Nie umiem” zaznacza kartę, „umiem” zdejmuje znak, „prawie” zostawia, jak było.
    const hard = value === 'nie' || (value === 'prawie' && !!s.reviews[id]?.hard);
    s.reviews[id] = hard ? { box, due, hard } : { box, due };
    if (counts) s.daily = { date: today(), count: (s.daily.date === today() ? s.daily.count : 0) + 1 };
  });
  const topic = db.byId.get(id)?.data.topic, sec = topic && db.sections.find(x => x.topic === topic);
  if (sec) settle(sec.id);
}

export const enqueue = id => store.update(s => { s.reviews[id] ??= { box: 1, due: today() }; });

export function dueToday() {
  const s = store.state, done = s.daily.date === today() ? s.daily.count : 0;
  const all = Object.keys(s.reviews).filter(id => isDue(id) && item(id)).sort((a, b) => s.reviews[a].due.localeCompare(s.reviews[b].due));
  return { ids: all.slice(0, Math.max(0, s.settings.dailyLimit - done)), waiting: all.length };
}

// Zaległe, potem nowe, na końcu te, które mają jeszcze czas.
export function pick(cards, n) {
  const rank = c => isDue(c.id) ? 0 : review(c.id) ? 2 : 1;
  return [...cards].sort((a, b) => rank(a) - rank(b)).slice(0, n);
}

// Mix: ta sama kolejność, ale karty z działów na zmianę, żeby pierwszy dział nie zajął całej sesji.
export function pickMix(sets, n) {
  const rank = c => isDue(c.id) ? 0 : review(c.id) ? 2 : 1;
  return shuffle(sets).flatMap(cards => { const at = [0, 0, 0]; return cards.map(c => { const r = rank(c); return { c, r, i: at[r]++ }; }); })
    .sort((a, b) => a.r - b.r || a.i - b.i).slice(0, n).map(x => x.c);
}

/* Stan działu: 0 nowy, 1 w trakcie, 2 opanowany */
export const STATES = ['nowy', 'w trakcie', 'opanowany'];
const manual = { new: 0, progress: 1, mastered: 2 };

function earned(id) {
  if (section(id)?.area === 'slownictwo') {
    const cards = cardsOf(id);
    return cards.length > 0 && cards.filter(c => review(c.id)?.box >= 4).length >= .8 * cards.length;
  }
  return new Set(store.state.quizzes.filter(q => q.section === id && q.total >= 5 && q.correct >= .8 * q.total).map(q => q.date)).size >= 2;
}
export function settle(id) { if (!store.section(id).mastered && earned(id)) store.setSection(id, { mastered: true }); }

export function stateOf(id) {
  const s = store.section(id);
  if (s.state in manual) return manual[s.state];
  if (s.mastered) return 2;
  return s.touched || store.state.quizzes.some(q => q.section === id) || cardsOf(id).some(c => review(c.id)) ? 1 : 0;
}
export const touch = id => { if (section(id) && !store.section(id).touched) store.setSection(id, { touched: true }); };

/* Wiedza dla drzewka. Słówko liczy się tym mocniej, im wyżej jest w pudełkach.
   Drzewko pamięta najwyższy stan, więc zapomniane słówko ani nowe karty go nie zmniejszą. */
const WEIGHT = [0, .2, .4, .7, 1], FULL = 1200;
const weight = id => WEIGHT[(review(id)?.box ?? 1) - 1];

export function knowledge() {
  const s = store.state, words = db.sections.filter(x => x.area === 'slownictwo'), grammar = db.sections.filter(x => x.area === 'gramatyka');
  const best = {};
  for (const q of s.quizzes) if (q.total >= 5) best[q.section] = Math.max(best[q.section] ?? 0, q.correct / q.total);
  const points = Math.max(s.tree.points, Object.keys(s.reviews).reduce((sum, id) => sum + weight(id), 0) + Object.values(best).reduce((a, b) => a + b * 5, 0));
  const earnedShare = {}, shown = [];
  for (const x of words) {
    const cards = cardsOf(x.id), now = cards.length ? cards.reduce((a, c) => a + weight(c.id), 0) / cards.length / .56 : 0;
    const e = earnedShare[x.id] = Math.max(s.tree.sections[x.id] ?? 0, store.section(x.id).mastered ? 1 : Math.min(.99, now));
    const st = stateOf(x.id);
    shown.push(st === 2 ? 1 : st === 1 ? Math.min(.99, Math.max(.02, e)) : store.section(x.id).state === 'new' ? 0 : e);
  }
  const cards = Object.keys(s.reviews).filter(id => s.reviews[id].box > 1 && item(id)?.kind === 'card').length;
  return { grew: points > s.tree.points + .01, cards, save: { points, sections: earnedShare },
    look: { g: Math.min(1, Math.sqrt(points / FULL)), sections: shown, grammar: grammar.map(x => stateOf(x.id)) } };
}
export const rememberTree = k => { if (JSON.stringify(k.save) !== JSON.stringify(store.state.tree)) store.update(s => { s.tree = k.save; }); };
