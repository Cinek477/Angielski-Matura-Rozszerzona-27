// Drobne narzędzia wspólne dla ekranów.
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export function addDays(n) { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }
export const niceDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }); };
export function daysTo(y, m, d) { const n = new Date(); return Math.max(0, Math.round((Date.UTC(y, m - 1, d) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5)); }

export function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  return `${n} ${n === 1 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many}`;
}
export const days = n => n === 1 ? 'jutro' : n === 7 ? 'za tydzień' : n === 14 ? 'za 2 tygodnie' : n === 30 ? 'za miesiąc' : `za ${plural(n, 'dzień', 'dni', 'dni')}`;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const newId = prefix => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[’‘]/g, "'");

export function on(root, event, selector, fn) {
  root.addEventListener(event, e => { const el = e.target.closest(selector); if (el && root.contains(el)) fn(el, e); });
}

let hide, shownAt = 0;
// Przy zmianie ekranu stary komunikat znika. Ten pokazany przed chwilą („Zapisane” i od razu przejście) zostaje.
export function clearToast() { if (performance.now() - shownAt > 400) { clearTimeout(hide); document.querySelector('#komunikat').innerHTML = ''; } }
export function toast(text, action) {
  const box = document.querySelector('#komunikat');
  clearTimeout(hide); shownAt = performance.now();
  box.innerHTML = `<div class="toast"><span>${esc(text)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}</div>`;
  box.querySelector('button')?.addEventListener('click', () => { box.innerHTML = ''; action.run(); });
  hide = setTimeout(() => { box.innerHTML = ''; }, action ? 9000 : 4500);
}

export const back = (href, text) => `<div><a class="wroc" href="${href}">${esc(text)}</a></div>`;
export const result = (ok, title, body = '') => `<div class="wynik ${ok ? 'tak' : 'nie'}"><strong>${title}</strong>${body}</div>`;
export const choice = (name, options, value) => options.map(([v, label]) => `<label class="wybor"><input type="radio" name="${name}" value="${esc(v)}" ${String(v) === String(value) ? 'checked' : ''}><span>${esc(label)}</span></label>`).join('');

export function stopwatch(el, { seconds = 0, down = false, done } = {}) {
  let t = seconds, id = null;
  const show = () => { el.textContent = `${Math.floor(t / 60)}:${pad(t % 60)}`; };
  show();
  const stop = () => { clearInterval(id); id = null; };
  return {
    get running() { return id !== null; }, get seconds() { return t; }, stop,
    start() { stop(); id = setInterval(() => { t += down ? -1 : 1; show(); if (down && t <= 0) { stop(); done?.(); } }, 1000); },
    reset() { stop(); t = seconds; show(); }
  };
}
