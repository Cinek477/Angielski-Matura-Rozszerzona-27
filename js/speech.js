// Wymowa z głosu wbudowanego w urządzenie.
import { store } from './store.js';
import { toast } from './ui.js';

export const canSpeak = 'speechSynthesis' in window;
let warned = false; // o braku angielskiego głosu mówimy raz na wizytę
let run = 0; // każde nowe odtwarzanie lub zatrzymanie unieważnia poprzednie
export function speak(text, rate = 1) {
  run++;
  if (!canSpeak) return toast('Ta przeglądarka nie ma wbudowanej wymowy.');
  const lang = store.state.settings.voice, voices = speechSynthesis.getVoices().map(v => [v, v.lang.replace('_', '-')]);
  if (!warned && voices.length && !voices.some(([, l]) => l.startsWith('en'))) { warned = true; toast('Na tym urządzeniu brakuje angielskiego głosu, więc wymowa może być niepoprawna.'); }
  const u = new SpeechSynthesisUtterance(text.replace(/\bsomebody\/something\b/g, 'somebody or something'));
  u.lang = lang; u.rate = rate;
  const voice = voices.find(([, l]) => l === lang) ?? voices.find(([, l]) => l.startsWith('en'));
  if (voice) u.voice = voice[0];
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
export const hush = () => { run++; if (canSpeak) speechSynthesis.cancel(); };

/* Nagrania z kilkoma osobami. */
const WOMAN = /female|woman|hazel|susan|libby|sonia|maisie|zira|aria|jenny|michelle|samantha|serena|kate|martha|moira|fiona|karen|tessa|victoria|catherine|emma|amy|olivia|stephanie/i;
const MAN = /\bmale|\bman\b|george|ryan|thomas|daniel|arthur|oliver|david|mark|guy|christopher|eric|james|alex|fred|aaron|brian|andrew/i;
export function englishVoices() {
  if (!canSpeak) return [];
  const lang = store.state.settings.voice, rank = v => { const l = v.lang.replace('_', '-'); return l === lang ? 0 : l === 'en-GB' ? 1 : l === 'en-US' ? 2 : 3; };
  return speechSynthesis.getVoices().filter(v => /^en\b/.test(v.lang.replace('_', '-'))).sort((a, b) => rank(a) - rank(b));
}
// Każda osoba dostaje własny głos. Gdy głosów brakuje, różni się wysokością.
function cast(lines) {
  const voices = englishVoices(), used = [], out = {};
  for (const { who, sex } of lines) {
    if (out[who]) continue;
    const fits = v => (sex === 'k' ? WOMAN.test(v.name) : MAN.test(v.name) && !/female/i.test(v.name)), free = v => !used.includes(v);
    const voice = voices.find(v => fits(v) && free(v)) ?? voices.find(fits) ?? voices.find(v => free(v) && !(sex === 'k' ? MAN : WOMAN).test(v.name)) ?? voices[0], twin = used.includes(voice);
    out[who] = { voice, pitch: voice && fits(voice) ? (twin ? .85 : 1) : sex === 'k' ? 1.2 : .75 };
    used.push(voice);
  }
  return out;
}
// Zdania osobno, bo część przeglądarek ucina długie wypowiedzi po kilkunastu sekundach.
export const steps = lines => lines.flatMap((l, line) => (l.text.match(/[^.!?]+(?:[.!?]+[”"’]?|$)\s*/g) ?? [l.text]).map(text => ({ line, who: l.who, text: text.trim() })).filter(x => x.text));
export function playLines(lines, { from = 0, rate = 1, onStep, onEnd, onFail } = {}) {
  hush();
  const mine = run, list = steps(lines), roles = cast(lines);
  const next = i => {
    if (mine !== run) return;
    if (i >= list.length) return onEnd?.();
    onStep?.(i, list.length);
    const s = list[i], u = new SpeechSynthesisUtterance(s.text), r = roles[s.who];
    u.lang = r.voice?.lang ?? 'en-GB'; if (r.voice) u.voice = r.voice; u.pitch = r.pitch; u.rate = rate;
    let begun = false;
    u.onstart = () => { begun = true; };
    // Krótka przerwa, dłuższa przy zmianie osoby.
    u.onend = () => { if (mine === run) setTimeout(() => next(i + 1), list[i + 1]?.line === s.line ? 120 : 450); };
    u.onerror = () => { if (mine === run) { hush(); onFail?.(); } };
    setTimeout(() => { if (mine === run && !begun && !speechSynthesis.speaking) { hush(); onFail?.(); } }, 5000);
    speechSynthesis.speak(u);
  };
  setTimeout(() => next(from), 60);
}
