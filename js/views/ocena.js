// Kryteria wypowiedzi pisemnej. Limity i punktacja: Informator CKE 2024/2025, s. 26-32 (docs/WYMAGANIA.md).
import { countWords } from '../check.js';
import { en } from '../translate.js';

// Podpis XYZ nie liczy się do długości.
export const words = t => countWords(t.replace(/\bXYZ\.?\s*$/, ''));
export function zone(n) {
  if (n < 160) return 'Poniżej 160 oceniana jest tylko zgodność z poleceniem.';
  if (n < 180) return 'Jeszcze trochę: punkt za długość jest od 180.';
  if (n < 200) return 'Długość mieści się w granicach punktu, a polecenie mówi o 200-250.';
  if (n <= 250) return 'Idealna długość.';
  if (n <= 280) return 'Nadal w granicach punktu za długość.';
  return 'Powyżej 280 przepada punkt za długość. Co można skrócić?';
}
export const CONTENT = ['Wstęp z tezą lub celem', 'Pierwszy element tematu', 'Drugi element tematu', 'Zakończenie', 'Trzymanie się tematu'];
export const FORM = ['Cecha gatunku: teza we wstępie, tytuł albo zwroty w liście', 'Proporcje wstępu, rozwinięcia i zakończenia', 'Logiczne akapity', 'Długość 180-280 wyrazów'];
export const REST = [['spojnosc', 'Spójność i logika', 2, 'Do 2 usterek: 2 punkty, od 3 do 5: 1 punkt.'], ['zakres', 'Zakres środków językowych', 3, 'Liczą się precyzja i naturalne zwroty, a nie „nice”, „great” i „interesting”.'], ['poprawnosc', 'Poprawność', 3, 'Gramatyka, pisownia i interpunkcja.']];
export const CRITERIA = [...CONTENT.map((l, i) => ['t' + i, l, 2]), ...FORM.map((l, i) => ['f' + i, l, 1]), ...REST.map(([k, l, m]) => [k, l, m])];
// Tabela C z informatora: wiersze to treść (0-1, 2-3, 4-5, 6-7, 8-9, 10), kolumny to forma (0, 1-2, 3-4).
const TABLE = [[0, 0, 0], [0, 0, 1], [0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]];
export function score(s, n) {
  const content = CONTENT.reduce((a, _, i) => a + (+s['t' + i] || 0), 0), form = FORM.reduce((a, _, i) => a + (+s['f' + i] || 0), 0);
  const fit = TABLE[Math.floor(content / 2)][Math.ceil(form / 2)];
  const cap = fit === 0 || n < 160 ? 0 : fit === 1 ? 1 : 3;
  const rest = REST.map(([k]) => Math.min(cap, +s[k] || 0));
  return { content, form, fit, rest, total: fit + rest.reduce((a, b) => a + b, 0), cap };
}
export const scoreForm = scores => {
  const line = ([name, label, max, hint = '']) => `<label class="punkt"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span><select class="pole" name="${name}">${Array.from({ length: max + 1 }, (_, i) => `<option ${+scores[name] === i ? 'selected' : ''}>${i}</option>`).join('')}</select></label>`;
  return `<h3>Treść, po 0-2</h3>${CRITERIA.slice(0, 5).map(line).join('')}<h3>Forma, po 0-1</h3>${CRITERIA.slice(5, 9).map(line).join('')}<h3>Język</h3>${REST.map(line).join('')}`;
};
export function scoreText(scores, n) {
  const s = score(scores, n);
  return `<div class="plansza"><strong>Razem: ${s.total} z 13</strong><p>Zgodność z poleceniem: ${s.fit} z 5 (treść ${s.content} z 10, forma ${s.form} z 4). Spójność: ${s.rest[0]} z 2. Zakres: ${s.rest[1]} z 3. Poprawność: ${s.rest[2]} z 3.</p>${n < 160 ? '<p>Tekst ma mniej niż 160 wyrazów, więc liczy się tylko zgodność.</p>' : s.fit === 0 ? '<p>Zero za zgodność zeruje cały wynik.</p>' : s.fit === 1 ? '<p>Przy 1 punkcie za zgodność inne kryteria mają najwyżej po 1 punkcie.</p>' : ''}</div>`;
}

// Co da się sprawdzić bez oceniania: [czy w porządku, zdanie]. Celowo nic o poprawności, bo tego program nie umie.
export function clues(text, form) {
  const out = [], n = words(text);
  if (n < 20) return out;
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean), blocks = lines.filter(l => countWords(l) > 12), list = found => [...new Set(found.map(w => w.toLowerCase().replace(/'/g, '’')))].map(w => `„${w}”`).join(', ');
  if (form === 'list-formalny') {
    out.push([/^dear\b/i.test(lines[0]), /^dear\b/i.test(lines[0]) ? 'Jest zwrot rozpoczynający.' : 'Nie widzę zwrotu „Dear…” na początku.']);
    const end = lines.slice(-3).join('\n'), has = /yours (faithfully|sincerely)/i.test(end), unknown = /^dear (sir|madam|editor)/i.test(lines[0]);
    out.push([has && !(unknown && /sincerely/i.test(end)), !has ? 'Nie widzę zwrotu kończącego, np. „Yours faithfully,”.' : unknown && /sincerely/i.test(end) ? 'List zaczyna się bez nazwiska, więc na końcu pasuje „Yours faithfully”.' : 'Jest zwrot kończący.']);
  }
  if (form === 'artykul') { const title = countWords(lines[0]) <= 12 && !/[.]$/.test(lines[0]) && lines.length > 1; out.push([title, title ? 'Pierwszy wiersz wygląda na tytuł.' : 'Nie widzę tytułu w pierwszym wierszu.']); }
  if (n >= 100) out.push([blocks.length >= 4, blocks.length >= 4 ? `Akapity: ${blocks.length}.` : `Dłuższe akapity: ${blocks.length}. Zwykle potrzebne są cztery: wstęp, dwa elementy tematu i zakończenie.`]);
  const short = text.match(/\b(?:\w+n['’]t|\w+['’](?:re|ve|ll|d|m)|(?:it|that|there|he|she|what|let|who)['’]s)\b/gi);
  if (short && form !== 'artykul') out.push([false, `Formy skrócone: ${list(short)}. W tym tekście lepiej pisać je w całości.`]);
  const weak = text.match(/\b(?:nice|great|interesting|good|bad|big|things?|stuff|very)\b/gi);
  if (weak) out.push([weak.length < 3, `Zwykłe słowa: ${list(weak)}. ${weak.length < 3 ? 'Jedno lub dwa nie szkodzą.' : 'Które da się zamienić na dokładniejsze?'}`]);
  return out;
}

// Tekst pracy z tłumaczem i zaznaczonymi zwrotami.
export function marked(text, phrases = [], glossary = {}) {
  const at = phrases.map(p => [text.indexOf(p.en), p.en]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]);
  let out = '', from = 0;
  for (const [i, p] of at) if (i >= from) { out += en(text.slice(from, i), { glossary }) + `<mark class="zwrot-pracy">${en(p, { glossary })}</mark>`; from = i + p.length; }
  return out + en(text.slice(from), { glossary });
}
export const wholeText = w => [w.title, w.greeting, ...w.parts.map(p => p.text), w.closing].filter(Boolean).join('\n\n');
