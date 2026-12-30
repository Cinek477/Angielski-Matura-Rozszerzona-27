// Test oceniania: node tools/test-oceniania.mjs. Pilnuje błędów znalezionych w audycie z 2026-12-30.
import fs from 'node:fs';
import { check, checkCard, cardAnswers, wrongPlaces } from '../js/check.js';
const read = dir => fs.readdirSync(new URL(`../data/${dir}/`, import.meta.url)).flatMap(f => JSON.parse(fs.readFileSync(new URL(`../data/${dir}/${f}`, import.meta.url), 'utf8')));
const cards = read('cards'), quizzes = read('quizzes');
let bad = 0;
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('ŹLE:', what, 'jest', got, 'ma być', want); } };
const verdict = (en, text, answers) => { const r = checkCard(text, cardAnswers({ en, answers })); return r.ok ? 'tak' : r.close ? 'prawie' : 'nie'; };

for (const [en, text, want] of [
  ['not mind something', 'mind', 'nie'], ['not mind something', 'don’t mind', 'tak'], ['not mind something', 'not mind', 'tak'],
  ['not be somebody’s cup of tea', 'be somebody’s cup of tea', 'nie'], ['be fond of something', 'fond of', 'tak'],
  ['put something on', 'put on', 'tak'], ['put something on', 'put on something', 'tak'], ['lose your temper', 'lose one’s temper', 'tak'],
  ['full-time', 'full time', 'tak'], ['ice-skating', 'ice skating', 'tak'], ['the news', 'news', 'tak'], ['press', 'the press', 'tak'],
  ['a few', 'few', 'prawie'], ['restart a computer', 'restart the computer', 'prawie'], ['lose your temper', 'lose a temper', 'prawie'],
  ['dog', 'the', 'nie'], ['dog', '', 'nie'], ['dog', 'cat', 'nie']
]) same(`${en} / ${text}`, verdict(en, text), want);
same('arkusz: „popular” nie jest odpowiedzią „unpopular”', check('popular', ['unpopular']).ok, false);

// Każda fiszka uznaje własną odpowiedź.
for (const c of cards) {
  if (!c.forms) same(c.id, checkCard(c.en, cardAnswers(c)).ok, true);
  if (c.gap) same(c.id + ' luka', checkCard(c.gap, [c.gap]).ok, true);
}
// W każdym „znajdź błąd” jest miejsce dla każdego błędnego słowa.
for (const q of quizzes.filter(q => q.type === 'spot')) {
  same(q.id, q.wrong.every(w => wrongPlaces(q.prompt.split(' '), [w], q.answers[0]).length > 0), true);
}
const spot = id => { const q = quizzes.find(q => q.id === id); return wrongPlaces(q.prompt.split(' '), q.wrong, q.answers[0]); };
same('rozlaczne-010', spot('rozlaczne-010'), [3]);
same('czasy-terazniejsze-087', spot('czasy-terazniejsze-087'), [1, 3]);
same('warunkowe-069', spot('warunkowe-069'), [2, 3]);
same('dzierzawcze-emfaza-040', spot('dzierzawcze-emfaza-040'), [2, 3]);
console.log(bad ? `Błędy: ${bad}` : 'Bez błędów.');
process.exitCode = bad ? 1 : 0;
