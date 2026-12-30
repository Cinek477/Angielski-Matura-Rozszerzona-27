// Odtwarzacz nagrań do zadań ze słuchu. Czyta głos z urządzenia, a gdy nagranie ma pole `audio`, gra plik.
import { playLines, hush, steps, englishVoices, canSpeak } from '../speech.js';
import { esc, on } from '../ui.js';

const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>'.replaceAll('.500', '.5'), PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.500h4.500v15H6zM13.500 4.500H18v15h-4.500z"/></svg>'.replaceAll('.500', '.5');
const NO_VOICE = `<div class="ostrzezenie"><strong>To urządzenie nie ma angielskiego głosu.</strong><p>Bez niego nagrania nie zadziałają. Możesz otworzyć stronę w Chrome albo Edge, a jeśli to nie pomoże, dodać głos:</p>
  <ul><li>Windows: Ustawienia, Czas i język, Mowa, Dodaj głosy, angielski (Wielka Brytania).</li><li>Android: Ustawienia, wyszukaj „zamiana tekstu na mowę”, zainstaluj angielski.</li><li>iPhone: Ustawienia, Dostępność, Zawartość mówiona, Głosy, angielski.</li></ul><p>Potem odśwież stronę.</p></div>`;

// limit: ile razy wolno posłuchać przed sprawdzeniem (próbna matura). heard: zapamiętane odsłuchy, onHeard: gdy przybył kolejny.
export function players(box, root, t, isDone, { limit = 0, heard = {}, onHeard } = {}) {
  const state = t.recordings.map((_, i) => ({ at: 0, heard: heard[`${t.id}-${i}`] ?? 0, on: false }));
  const sound = new Audio(); let current = -1;
  box.innerHTML = `<div data-brak-glosu></div>${t.recordings.map((r, i) => `<div class="nagranie" data-nagranie="${i}"><button type="button" class="graj" data-graj-nagranie></button><div><strong>${esc(r.title)}</strong><div class="postep" aria-hidden="true"><i></i></div><small data-licznik aria-live="polite"></small></div></div>`).join('')}`;
  const show = () => state.forEach((s, i) => {
    const el = box.querySelector(`[data-nagranie="${i}"]`), b = el.querySelector('button');
    b.innerHTML = s.on ? PAUSE : PLAY; b.setAttribute('aria-label', `${s.on ? 'Zatrzymaj' : s.at ? 'Graj dalej' : 'Odtwórz'}: ${t.recordings[i].title}`);
    if (limit && !isDone() && s.heard >= limit) b.disabled = true; else if (limit && isDone() && r_ok(i)) b.disabled = false;
    el.querySelector('i').style.width = (s.part ?? 0) * 100 + '%';
    el.querySelector('[data-licznik]').textContent = s.fail ? 'Nie udało się odtworzyć. Spróbuj jeszcze raz.' : s.on ? 'Gra...' : s.at ? 'Zatrzymane' : !s.heard ? 'Jeszcze nieodtworzone' : s.heard === 1 ? (limit ? 'Odtworzone raz, możesz posłuchać jeszcze raz' : 'Odtworzone raz, na maturze byłby jeszcze drugi') : `Odtworzone ${s.heard} razy${isDone() || s.heard === 2 ? '' : ', na maturze tylko dwa'}`;
  });
  const ok = r => !!r.audio || (canSpeak && englishVoices().length > 0), r_ok = i => ok(t.recordings[i]);
  const voices = () => { box.querySelector('[data-brak-glosu]').innerHTML = t.recordings.every(ok) ? '' : NO_VOICE; box.querySelectorAll('.nagranie button').forEach((b, i) => { b.disabled = !ok(t.recordings[i]); }); };
  const load = r => { const url = new URL('../../data/' + r.audio, import.meta.url).href; if (sound.src !== url) sound.src = url; };
  const halt = () => { hush(); sound.pause(); if (current >= 0) { state[current].on = false; current = -1; } show(); };
  const finish = i => { Object.assign(state[i], { on: false, at: 0, part: 0 }); state[i].heard++; current = -1; heard[`${t.id}-${i}`] = state[i].heard; onHeard?.(); show(); };
  function play(i) {
    dispatchEvent(new CustomEvent('gra', { detail: box })); halt(); const s = state[i], r = t.recordings[i]; s.on = true; s.fail = false; current = i;
    if (r.audio) {
      load(r); sound.playbackRate = 1; sound.currentTime = s.at;
      sound.ontimeupdate = () => { if (current === i) { s.at = sound.currentTime; s.part = sound.currentTime / (sound.duration || 1); show(); } };
      sound.onended = () => finish(i); // Przerwane przełączeniem na inne nagranie to nie awaria.
      const broken = () => { if (current === i) { s.fail = true; halt(); } };
      sound.onerror = broken; sound.play().catch(e => { if (e.name !== 'AbortError') broken(); });
    } else playLines(r.lines, { from: s.at, onStep(k, n) { s.at = k; s.part = k / n; show(); }, onEnd() { finish(i); }, onFail() { s.fail = true; halt(); } });
    show();
  }
  on(box, 'click', '[data-graj-nagranie]', b => { const i = +b.closest('[data-nagranie]').dataset.nagranie; if (state[i].on) halt(); else play(i); });
  // Po sprawdzeniu: pojedyncza wypowiedź z zapisu, zwykle lub wolniej.
  on(root, 'click', '[data-linia]', b => { dispatchEvent(new CustomEvent('gra', { detail: box })); halt(); const [i, l] = b.dataset.linia.split('.').map(Number), r = t.recordings[i];
    if (!r.audio) return playLines([r.lines[l]], { rate: b.dataset.wolno ? .7 : 1 });
    const end = r.times[l + 1] ?? Infinity;
    load(r); sound.playbackRate = b.dataset.wolno ? .75 : 1; sound.currentTime = r.times[l]; sound.onended = sound.onerror = null;
    sound.ontimeupdate = () => { if (sound.currentTime >= end - .1) sound.pause(); };
    sound.play().catch(() => {});
  });
  if (canSpeak) speechSynthesis.addEventListener('voiceschanged', function again() { if (!box.isConnected) return speechSynthesis.removeEventListener('voiceschanged', again); voices(); });
  // Wyjście z ekranu zatrzymuje plik; głos zatrzymuje nawigacja.
  // Na jednym ekranie bywa kilka zadań, a gra tylko jedno nagranie.
  const other = e => { if (e.detail !== box) { sound.pause(); if (current >= 0) halt(); } };
  addEventListener('gra', other);
  addEventListener('hashchange', () => { sound.pause(); removeEventListener('gra', other); }, { once: true });
  voices(); show();
  return show;
}

export const transcript = (t, mark) => t.recordings.map((r, i) => `<section class="zapis"><h3 lang="pl">${esc(r.title)}</h3>${r.lines.map((l, k) => `<div class="wypowiedz"><div>${r.lines.length > 1 ? `<b>${esc(l.who)}</b>` : ''}<p>${mark(l.text)}</p></div>${r.audio || englishVoices().length ? `<span lang="pl"><button type="button" class="tekstowy" data-linia="${i}.${k}">Posłuchaj</button><button type="button" class="tekstowy" data-linia="${i}.${k}" data-wolno="1">Wolniej</button></span>` : ''}</div>`).join('')}</section>`).join('');
export { steps };
