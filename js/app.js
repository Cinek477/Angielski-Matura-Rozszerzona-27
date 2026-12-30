// Start i nawigacja (#/slowka/1.1?n=10).
import { store } from './store.js';
import { db, load, section } from './data.js';
import { prepare, start as startTranslator, refresh, close } from './translate.js';
import { esc, toast, clearToast } from './ui.js';
import { hush } from './speech.js';
import start from './views/start.js';
import slowka from './views/slowka.js';
import sesja from './views/sesja.js';
import gramatyka from './views/gramatyka.js';
import quiz from './views/quiz.js';
import cwicz from './views/cwicz.js';
import slowotworstwo from './views/slowotworstwo.js';
import czytanie from './views/czytanie.js';
import sluch from './views/sluch.js';
import srodki from './views/srodki.js';
import pisanie from './views/pisanie.js';
import matura from './views/matura.js';
import ustna from './views/ustna.js';
import bledy from './views/bledy.js';
import ustawienia from './views/ustawienia.js';

const views = { start, slowka, sesja, gramatyka, quiz, cwicz, slowotworstwo, czytanie, sluch, srodki, pisanie, matura, ustna, bledy, ustawienia };
// Ikony menu: a = główny kształt, b = akcent, c = zieleń, n = tło pod ikoną (kolory w app.css).
const menu = {
  start: ['Start', '<path class="a" d="M12.9 13.5l.6 7.5h-3l.6-7.5z"/><path class="c" d="M5 20.2h14v1.8H5z"/><circle class="b" cx="7.6" cy="10.6" r="4.3"/><circle class="b" cx="16.4" cy="10.6" r="4.3"/><circle class="b" cx="12" cy="6.6" r="4.8"/><circle class="a" cx="12" cy="7.5" r="1.3"/><circle class="a" cx="7.6" cy="11" r="1"/><circle class="a" cx="16.4" cy="11" r="1"/>'],
  slowka: ['Słówka', '<rect class="b" x="8.5" y="2.5" width="13" height="16" rx="2.8" transform="rotate(10 15 10.5)"/><rect class="a" x="2.5" y="5" width="13.5" height="16.5" rx="2.8"/><path class="n" d="M8.2 9h2.1l3.1 8.5h-2.1l-.6-1.8H7.8l-.6 1.8H5.1zM8.4 14h1.7l-.85-2.7z"/>'],
  gramatyka: ['Gramatyka', '<path class="a" d="M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/><rect class="n" x="5" y="6.8" width="4" height="2.6" rx="1.3"/><rect class="b" x="10.3" y="6.8" width="8.7" height="2.6" rx="1.3"/><rect class="n" x="5" y="11.6" width="9" height="2.6" rx="1.3"/><rect class="c" x="15.3" y="11.6" width="3.7" height="2.6" rx="1.3"/>'],
  cwicz: ['Ćwicz', '<g transform="rotate(45 12 12)"><path class="b" d="M9 5h6v12H9z"/><path class="a" d="M9 17h6l-3 5.5zM9 3a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1H9z"/></g><path class="c" d="M12.5 20.2h8.5a.9.9 0 0 1 0 1.8h-8.5a.9.9 0 0 1 0-1.8z"/>'],
  bledy: ['Błędy', '<path class="b" d="M4 4.5A2.5 2.5 0 0 1 6.5 2H8v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path class="a" d="M8 2h10a2.5 2.5 0 0 1 2.5 2.5v15A2.5 2.5 0 0 1 18 22H8z"/><path class="kreska" d="M11.5 8.5l5.5 5.5m0-5.5L11.5 14"/>']
};
const parent = { sesja: 'slowka', ustawienia: '' };

let cleanup = null, first = true;

function parse() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch { return p; } });
  return { name: parts[0] || 'start', params: parts.slice(1), query: new URLSearchParams(query) };
}

function render() {
  try { cleanup?.(); } catch (e) { console.error(e); }
  cleanup = null; hush(); close(); clearToast(); focusMode(false);
  const { name, params, query } = parse(), main = document.querySelector('#main'), root = document.createElement('div');
  main.replaceChildren(root);
  const view = Object.hasOwn(views, name) ? views[name] : null;
  try {
    if (view) cleanup = view(root, { params, query, go, focus: focusMode, rerender: render }) ?? null;
    else root.innerHTML = '<div class="ekran"><h1>Nie ma takiej strony</h1><p><a class="guzik glowny" href="#/">Wróć na start</a></p></div>';
  } catch (e) {
    console.error(e);
    root.innerHTML = '<div class="ekran"><h1>Coś się popsuło</h1><p>Twoje postępy są bezpieczne. Wróć na start i spróbuj jeszcze raz.</p><p><a class="guzik glowny" href="#/">Wróć na start</a></p></div>';
  }
  const active = menu[name] ? name : parent[name] ?? (view ? 'cwicz' : '');
  document.querySelector('.menu').innerHTML = Object.entries(menu).map(([k, [label, icon]]) => `<a href="#/${k === 'start' ? '' : k}" ${k === active ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}</a>`).join('');
  document.title = (name === 'start' ? '' : (root.querySelector('h1')?.textContent ?? '') + ' · ') + 'Angielski do matury';
  if (['slowka', 'gramatyka'].includes(name) && section(params[0])) store.update(s => { s.last = `#/${name}/${params[0]}`; });
  warnings();
  if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  first = false;
}

function warnings() {
  document.querySelector('#ostrzezenie')?.remove();
  const text = [store.problem, db.errors.length ? 'Części treści nie udało się wczytać. Odśwież stronę.' : ''].filter(Boolean).join(' ');
  if (text) document.querySelector('#main').insertAdjacentHTML('afterbegin', `<p class="ostrzezenie" id="ostrzezenie" role="alert">${esc(text)}</p>`);
}

function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

// Tryb skupienia: podczas ćwiczeń menu znika, zostaje „Zakończ”.
function focusMode(href) {
  document.body.classList.toggle('skupienie', !!href);
  const end = document.querySelector('.belka-koniec');
  end.hidden = !href;
  if (href) end.href = href;
}

const dark = matchMedia('(prefers-color-scheme: dark)');
export function appearance() {
  const { theme, textSize } = store.state.settings, isDark = theme === 'dark' || (theme !== 'light' && dark.matches), h = document.documentElement;
  h.dataset.motyw = isDark ? 'ciemny' : 'jasny';
  h.dataset.tekst = textSize;
  const b = document.querySelector('#motyw');
  b.setAttribute('aria-label', isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw');
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${isDark ? '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>' : '<path d="M19 14.5A8 8 0 0 1 9.5 5 8 8 0 1 0 19 14.5Z"/>'}</svg>`;
}

appearance();
dark.addEventListener('change', appearance);
document.querySelector('#motyw').addEventListener('click', () => {
  store.update(s => { s.settings.theme = document.documentElement.dataset.motyw === 'ciemny' ? 'light' : 'dark'; });
  appearance();
});
document.querySelector('[data-pomin]').addEventListener('click', () => document.querySelector('#main').focus());
addEventListener('wyglad', () => { appearance(); refresh(); });
addEventListener('zapis-problem', () => toast(store.problem));

try {
  await load();
  prepare(); startTranslator(); refresh();
  addEventListener('hashchange', render);
  render();
} catch (e) {
  console.error(e);
  document.querySelector('#main').innerHTML = '<div class="ekran"><h1>Nie udało się wczytać strony</h1><p>Sprawdź połączenie i odśwież stronę. Twoje postępy są bezpieczne.</p></div>';
}
