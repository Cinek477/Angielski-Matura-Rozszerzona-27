// Sprawdza treści w data/. Uruchom: node tools/sprawdz.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { check, countWords } from '../js/check.js';
import { hasScene } from '../js/scenes.js';
const dir = new URL('../data/', import.meta.url), read = f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
const errors = [], bad = (...m) => errors.push(m.join(' ')), db = {}, index = read('index.json');
for (const [kind, files] of Object.entries(index)) db[kind] = files.flatMap(f => { try { return read(f); } catch (e) { bad(f, e.message); return []; } });
const listed = new Set([...Object.values(index).flat(), 'index.json']);
for (const f of fs.readdirSync(fileURLToPath(dir), { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.json'))) if (!listed.has(f)) bad(f, 'nie ma go w index.json');

const seen = new Set(), sections = new Set(db.sections.map(s => s.id)), topics = new Set([...db.sections.map(s => s.topic).filter(Boolean), 'pisanie', 'ustna']);
for (const x of Object.entries(db).filter(([k]) => k !== 'dictionary').flatMap(([, v]) => v).flatMap(x => [x, ...(x.tasks ?? [])])) {
  if (!x.id || seen.has(x.id)) bad('powtórzone lub puste ID:', x.id); seen.add(x.id);
  if (!/^[a-z0-9.-]+$/.test(x.id)) bad('zły zapis ID:', x.id);
}
for (const x of [...db.cards, ...db.families, ...db.texts]) if (!topics.has(x.topic)) bad(x.id, 'nieznany temat', x.topic);
// Próbne matury: suma punktów, a potem te same reguły co dla zwykłych zestawów.
for (const n of new Set((db.exams ?? []).map(t => t.exam))) {
  const part = p => db.exams.filter(t => t.exam === n && t.part === p);
  for (const [p, max] of [['sluchanie', 15], ['czytanie', 18], ['srodki', 14]]) { const sum = part(p).reduce((a, t) => a + t.tasks.length, 0); if (sum !== max) bad(`arkusz ${n}`, p, 'ma', sum, 'punktów zamiast', max); }
  for (const t of part('pisanie').flatMap(x => x.topics)) { const m = t.model, all = [m.title, m.greeting, ...m.parts.map(p => p.text), m.closing].filter(Boolean).join(' '), c = countWords(all); if (c < 200 || c > 250) bad(t.id, 'wzór ma', c, 'wyrazów'); if (!db.writing.some(f => f.kind === 'form' && f.id === t.form)) bad(t.id, 'nieznana forma'); for (const p of m.phrases) if (!all.includes(p.en)) bad(t.id, 'zwrotu nie ma w pracy:', p.en); }
  db.listening.push(...part('sluchanie')); db.texts.push(...part('czytanie')); db.srodki.push(...part('srodki'));
}
for (const c of db.cards) { if (!c.en || !c.pl || !c.example) bad(c.id, 'brakuje pola'); if (c.gap && !c.example.includes(c.gap)) bad(c.id, 'luki nie ma w przykładzie'); }
for (const f of db.families) for (const w of f.forms) { if (w.parts.map(p => p.text).join('') !== w.word) bad(f.id, w.word, 'części nie składają się w słowo'); if (!w.example.toLowerCase().includes(w.word)) bad(f.id, w.word, 'nie ma go w przykładzie'); }
for (const q of db.quizzes) {
  if (!sections.has(q.section)) bad(q.id, 'nieznany dział', q.section);
  if (q.construction && !db.constructions.some(c => c.id === q.construction)) bad(q.id, 'nieznana konstrukcja', q.construction);
  if (!q.answers?.length || !q.explanation) bad(q.id, 'brakuje odpowiedzi lub wyjaśnienia');
  if (['choice', 'picture', 'chat'].includes(q.type) && q.options.filter(o => check(o, q.answers).ok).length !== 1) bad(q.id, 'powinna być dokładnie jedna dobra opcja');
  if (q.type === 'picture') { if (!hasScene(q.scene)) bad(q.id, 'nieznana scenka'); }
  else if (q.type === 'order') { const has = q.words.map(w => w.toLowerCase()).sort().join(' ').split(' ').sort().join(' '); for (const a of q.answers) if (a.toLowerCase().split(' ').sort().join(' ') !== has) bad(q.id, 'odpowiedź nie składa się z kafelków:', a); }
  else if (q.type === 'spot') { for (const w of q.wrong ?? ['']) if (!q.prompt.replace(/[.,!?]/g, '').split(' ').includes(w)) bad(q.id, 'błędnego słowa nie ma w zdaniu:', w); }
  else if (q.type === 'chat') { if (q.chat.filter(m => m.text.includes('___')).length !== 1) bad(q.id, 'rozmowa musi mieć jedną lukę'); }
  else if (q.type === 'lexicalset' ? q.sentences?.length !== 3 : !(q.gapped ?? q.prompt)?.includes('___')) bad(q.id, 'brakuje luki lub zdań');
  for (const a of q.answers) if (q.maxWords && countWords(a) > q.maxWords) bad(q.id, 'odpowiedź ponad limit:', a);
}
for (const c of db.constructions) { if (!sections.has(c.section)) bad(c.id, 'nieznany dział'); for (const s of [...c.animation.steps, ...(c.extra?.steps ?? [])]) if (new Set(s.tokens.map(t => t.id)).size !== s.tokens.length) bad(c.id, 'powtórzone id tokenu'); }
for (const c of db.constructions) for (const s of c.animation.steps) if (s.scene && !hasScene(s.scene)) bad(c.id, 'nieznana scenka', s.scene);
for (const c of db.constructions) for (const x of (c.phrases ?? []).flatMap(g => g.items)) if (!x.en || !x.pl || !x.example) bad(c.id, 'niepełny zwrot:', x.en);
for (const t of db.texts) { const all = t.body.filter(b => typeof b === 'string').join('\n'); for (const q of t.tasks) { if (!t.body.some(b => b.includes?.(q.evidence))) bad(q.id, 'dowodu nie ma w tekście'); if (q.word && !all.includes(q.word)) bad(q.id, 'słowa nie ma w tekście'); }
  if (!t.set && !t.exam) continue;
  const letters = t.tasks.map(q => q.answer), parts = all.split('\n').filter(p => p.trim()).length;
  if (t.format === 'match' && (parts !== 4 || t.tasks.length !== 5 || new Set(letters).size !== 4)) bad(t.id, 'dobieranie: potrzebne 4 części i 5 pytań, jedna część dwa razy');
  if (t.format === 'insert' && (t.sentences?.length !== 5 || new Set(letters).size !== 4 || t.tasks.some(q => !t.body.some(b => b.gap === q.gap)))) bad(t.id, 'wstawianie: 4 luki i 5 zdań');
  for (const q of t.tasks) {
    if (q.type === 'choice' && (q.options.length !== 4 || !(q.answer in q.options))) bad(q.id, 'potrzebne 4 opcje');
    if (q.type === 'open') { if (!q.prompt.includes('___') || !q.answers.length) bad(q.id, 'brakuje luki lub odpowiedzi'); for (const a of q.answers) if (q.maxWords && countWords(a) > q.maxWords) bad(q.id, 'odpowiedź ponad limit:', a); }
    if (!q.explanation || !q.evidence) bad(q.id, 'brakuje wyjaśnienia lub dowodu');
  } }
for (const t of db.srodki ?? []) {
  if (t.format === 'u-choice' && (t.tasks.length !== (t.exam ? 5 : 6) || t.tasks.some(q => q.options.length !== 4 || new Set(q.options).size !== 4 || !t.body.some(b => b.gap === q.gap)))) bad(t.id, '6 luk po 4 opcje');
  if (t.format === 'u-words' && (t.box?.length !== 6 || t.tasks.length !== 4)) bad(t.id, '4 luki i 6 wyrazów');
  for (const q of t.tasks) {
    if (!q.explanation) bad(q.id, 'brakuje wyjaśnienia');
    if (q.kind === 'set' && (q.sentences.length !== 3 || q.sentences.some(s => s.split('___').length !== 2))) bad(q.id, 'set: 3 zdania z jedną luką');
    if (q.type === 'open' && q.kind !== 'set' && (q.gapped ?? q.prompt).split('___').length !== 2) bad(q.id, 'brakuje luki');
    if (q.kind === 'tf') for (const a of q.answers) if (!(' ' + a.toLowerCase() + ' ').includes(' ' + q.keyword.toLowerCase() + ' ')) bad(q.id, 'brak podanego słowa:', a);
    for (const a of q.answers ?? []) if (q.maxWords && countWords(a) > q.maxWords) bad(q.id, 'odpowiedź ponad limit:', a);
  }
}
for (const t of db.listening ?? []) {
  const L = { 'l-choice': 3, 'l-match': 4 }[t.format] ?? 1, letters = t.tasks.map(q => q.answer);
  if (t.recordings.length !== L) bad(t.id, 'zła liczba nagrań');
  if (t.format === 'l-match' && (t.sentences?.length !== 5 || new Set(letters).size !== 4)) bad(t.id, 'dobieranie: 4 osoby i 5 zdań');
  for (const r of t.recordings) if (r.audio && (!fs.existsSync(new URL(r.audio, dir)) || r.times?.length !== r.lines.length)) bad(t.id, 'brak pliku nagrania albo czasów');
  for (const r of t.recordings) for (const l of r.lines) if (!l.who || !/^[km]$/.test(l.sex) || !l.text) bad(t.id, 'niepełna wypowiedź');
  for (const q of t.tasks) {
    if (!q.explanation || !(q.rec === undefined ? t.recordings : [t.recordings[q.rec]]).some(r => r.lines.some(l => l.text.includes(q.evidence)))) bad(q.id, 'dowodu nie ma w nagraniu');
    if (q.type === 'choice' && !(q.answer in q.options)) bad(q.id, 'zła opcja');
    if (q.type === 'open' && (!q.prompt.includes('___') || !q.answers.length)) bad(q.id, 'brakuje luki lub odpowiedzi');
    for (const a of q.answers ?? []) if (q.maxWords && countWords(a) > q.maxWords) bad(q.id, 'odpowiedź ponad limit:', a);
  }
}
// Pisanie: tematy, wzory, prace do oceny i ćwiczenia.
{ const W = k => db.writing.filter(x => x.kind === k), ids = new Set(W('topic').map(t => t.id)), formIds = new Set(W('form').map(f => f.id)), groups = new Set(db.cards.filter(c => c.topic === 'pisanie').map(c => c.group));
  for (const x of db.writing) if (!['form', 'topic', 'model', 'sample', 'task'].includes(x.kind)) bad(x.id, 'nieznany rodzaj', x.kind);
  for (const f of W('form')) { if (!sections.has(f.section)) bad(f.id, 'nieznany dział'); for (const g of f.phrases) if (!groups.has(g)) bad(f.id, 'nie ma takiej grupy zwrotów:', g); }
  for (const t of W('topic')) if (!formIds.has(t.form) || t.points?.length !== 2 || !t.task || !t.words?.length) bad(t.id, 'niepełny temat');
  const all = x => [x.title, x.greeting, ...x.parts.map(p => p.text), x.closing].filter(Boolean).join(' ');
  for (const x of [...W('model'), ...W('sample')]) if (!ids.has(x.topic)) bad(x.id, 'nieznany temat pracy', x.topic);
  for (const m of W('model')) { const n = countWords(all(m)); if (n < 200 || n > 250) bad(m.id, 'wzór ma mieć 200-250 wyrazów, a ma', n); for (const p of m.phrases) if (!m.parts.some(x => x.text.includes(p.en))) bad(m.id, 'zwrotu nie ma w pracy:', p.en); }
  for (const s of W('sample')) { const n = countWords(all(s)), max = { t: 2, f: 1, spojnosc: 2, zakres: 3, poprawnosc: 3 }; for (const [k, v] of Object.entries(s.scores)) if (v > (max[k] ?? max[k[0]]) || !s.why[k]) bad(s.id, 'zła ocena', k); if ((s.scores.f3 === 1) !== (n >= 180 && n <= 280)) bad(s.id, 'punkt za długość nie zgadza się z liczbą wyrazów', n); for (const e of s.errors) if (!e.wrong.split('… ').every(w => all(s).includes(w))) bad(s.id, 'błędu nie ma w pracy:', e.wrong); }
  for (const q of W('task')) {
    if (!q.answers?.length || !q.explanation) bad(q.id, 'brakuje odpowiedzi lub wyjaśnienia');
    if (q.type === 'choice' && q.options.filter(o => check(o, q.answers).ok).length !== 1) bad(q.id, 'powinna być dokładnie jedna dobra opcja');
    if (q.type === 'choice' && !q.prompt && !q.task) bad(q.id, 'brakuje pytania');
    if (['gap', 'translation', 'transformation'].includes(q.type) && !(q.gapped ?? q.prompt).includes('___')) bad(q.id, 'brakuje luki');
    if (q.type === 'spot') for (const w of q.wrong) if (!q.prompt.replace(/[.,!?]/g, '').split(' ').includes(w)) bad(q.id, 'błędnego słowa nie ma w zdaniu:', w);
    if (q.type === 'transformation') for (const a of q.answers) if (!(' ' + a.toLowerCase() + ' ').includes(' ' + q.keyword.toLowerCase() + ' ')) bad(q.id, 'brak podanego słowa:', a);
    for (const a of q.answers) if (q.maxWords && countWords(a) > q.maxWords) bad(q.id, 'odpowiedź ponad limit:', a);
  }
}
const forms = db.dictionary.map(d => d.form); for (const f of forms) if (forms.indexOf(f) !== forms.lastIndexOf(f)) bad('słownik: powtórzone', f);

// Czego brakuje w słowniku (podpowiedź, nie błąd)
const easy = new Set(`a an the and or but if so as at by for from in into of off on out to up with about after before over than that this these those there here what when where which who whom whose why how i you he she it we they me him her us them my your his its our their mine yours is am are was were be been being do does did done have has had having will would can could should must may might not no yes ok more most much many some any all each every other another one two three four five six seven eight nine ten first last next new old good better best bad big small long little few very too also just only never always often usually sometimes still already now then again ever own same go goes going went gone get gets got make makes made take takes took taken give gives gave come comes came coming see say says said know think thinks thinking want like likes look looking play playing work works working read reading write writing wrote eat eaten ate cook cooking use live lives living talk talking talked sit sat stop start started call open opening find found meet met help need move put buy bought love tell let try train bus car phone house home room school university family mother father dad brother sister boy boys girl friend friends people person man children child day days week weeks month months year years morning evening tonight tomorrow today sunday sundays weekend weekends summer may dog book books film cinema city sea park shop shops shopping music email emails letter letters lunch soup sushi water window name idea door time minute hour hours hair eyes red blue hot young younger older high near because while since until however really maybe well please sorry somebody someone something anyone nobody things thing thirty nineteen fifteen fifty hundred both kilometres kilometer spanish english tv television radio café laptop project concert online place project coat warm part lots lot way slow easy happy finished closed point bike mrs sir madam sing singing accent runs running run sleep sleeping bed money fun prefer personal topics serious asked ask questions`.split(/\s+/));
// Zwrot nie wystarcza: „health care” w słowniku nie tłumaczy samego „health”. Liczy się tak jak w js/translate.js.
const missing = new Map(), byFirst = new Map(), low = t => t.toLowerCase().replace(/[’‘]/g, "'"), words = t => low(t).match(/[a-zé]+(?:'[a-z]+)?/g) ?? [];
for (const f of forms) { const w = words(f); if (w.length) byFirst.set(w[0], [...(byFirst.get(w[0]) ?? []), w].sort((a, b) => b.length - a.length)); }
const texts = [...db.cards.map(c => c.example), ...db.families.flatMap(f => f.forms.map(w => w.example)), ...db.quizzes.flatMap(q => [...(q.chat ?? []).map(m => m.text), q.prompt, q.gapped, ...(q.sentences ?? [])]), ...db.texts.flatMap(t => t.body.filter(b => typeof b === 'string')), ...db.constructions.flatMap(c => [...c.examples.map(e => e.en), ...c.mistakes.map(m => m.right), ...[...c.animation.steps, ...(c.extra?.steps ?? [])].map(s => s.tokens.map(t => t.text).join(' ')), ...(c.phrases ?? []).flatMap(g => g.items.map(x => x.example)), ...(c.pairs ?? []).flatMap(p => [p.state.en, p.action.en])]), ...db.dictations.map(d => d.text), ...db.speaking.map(s => s.en), ...db.phrases.map(p => p.en), ...db.writing.flatMap(x => [...(x.parts ?? []).map(p => p.text), ...(x.words ?? []).map(w => w.en)]), ...[...db.listening, ...db.srodki].flatMap(t => [...(t.body ?? []).filter(b => typeof b === 'string'), ...(t.recordings ?? []).flatMap(r => r.lines.map(l => l.text)), ...(t.sentences ?? []), t.summary])].filter(Boolean);
const names = new Set(), small = new Set();
for (const t of texts) for (const [w] of t.matchAll(/[A-Za-zé]+/g)) (/^[A-Z]/.test(w) ? names : small).add(w.toLowerCase());
for (const t of texts) {
  const list = words(t.replace(/\([^)]*\)/g, ''));
  for (let i = 0; i < list.length;) {
    const hit = (byFirst.get(list[i]) ?? []).find(f => f.every((w, n) => w === list[i + n]));
    if (hit) { i += hit.length; continue; }
    const k = list[i++], b = k.replace(/'(s|m|re|ve|d|ll)$/, '');
    if (!easy.has(b) && !byFirst.get(b)?.some(f => f.length === 1) && !/n't$/.test(k) && b.length > 1 && (small.has(b) || !names.has(b))) missing.set(b, (missing.get(b) ?? 0) + 1);
  }
}

console.log(Object.entries(db).map(([k, v]) => `${k}: ${v.length}`).join(', '));
if (missing.size) console.log(`\nBrak w słowniku (${missing.size}):`, [...missing.keys()].sort().join(', '));
console.log(errors.length ? `\nBłędy (${errors.length}):\n` + errors.join('\n') : '\nBez błędów.');
process.exitCode = errors.length ? 1 : 0;
