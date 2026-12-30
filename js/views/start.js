import { store } from '../store.js';
import { db, inArea, section } from '../data.js';
import { review, stateOf, dueToday, knowledge, rememberTree, STATES } from '../progress.js';
import { growingTree, stage, SEED, bloom, stateIcon } from '../flowers.js';
import { sectionTiles } from './parts.js';
import { esc, plural, daysTo, plain } from '../ui.js';

let seen = null; // co drzewko pokazywało ostatnio w tej wizycie
const home = { slownictwo: 'slowka', gramatyka: 'gramatyka', srodki: 'quiz', pisanie: 'pisanie' };
export const row = s => {
  const st = stateOf(s.id), href = s.area === 'srodki' ? `#/quiz?dzial=${s.id}` : `#/${home[s.area]}/${s.id}`;
  return `<li><a class="wiersz" href="${href}"><span class="numer">${s.id}</span><span class="nazwa">${esc(s.title)}</span><span class="stan">${STATES[st]}${stateIcon(st)}</span></a></li>`;
};
export const list = rows => `<ul class="wiersze">${rows.map(row).join('')}</ul>`;

function search(q) {
  const p = plain(q.trim());
  if (!p) return '';
  const sections = db.sections.filter(s => plain(`${s.id} ${s.title}`).includes(p));
  const grammar = db.constructions.filter(c => plain(c.title).includes(p));
  const words = p.length < 2 ? [] : [...store.state.ownCards, ...db.cards].filter(c => plain(`${c.en} ${c.pl}`).includes(p)).slice(0, 8);
  if (!sections.length && !grammar.length && !words.length) return '<p>Nic nie znalazłam. Spróbuj numeru z książki, np. 2.2, albo słówka po polsku lub angielsku.</p>';
  return `<section class="sekcja"><h2>Wyniki</h2>${sections.length ? list(sections) : ''}
    ${grammar.length ? `<ul class="wiersze">${grammar.map(c => `<li><a class="wiersz" href="#/gramatyka/${c.section}/${c.id}"><span class="numer">${c.section}</span><span class="nazwa">${esc(c.title)}</span></a></li>`).join('')}</ul>` : ''}
    ${words.length ? `<ul class="wiersze">${words.map(c => { const s = db.sections.find(x => x.topic && x.topic === c.topic); return `<li><a class="wiersz szeroki" href="#/slowka/${s?.id ?? 'moje'}"><span><span class="nazwa" lang="en">${esc(c.en)}</span><small>${esc(c.pl)}</small></span><span class="numer">${s?.id ?? 'moje'}</span></a></li>`; }).join('')}</ul>` : ''}</section>`;
}

// Najpierw to, co zaczęte, potem nowe, na końcu opanowane.
const nearby = area => inArea(area).map(s => [[1, 0, 2][stateOf(s.id)], s]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);

// Dwa paski: zaczęte (różowe) i utrwalone (zielone). Kolory są też nazwane w podpisie.
function bars() {
  const begun = db.cards.filter(c => review(c.id)), states = inArea('gramatyka').map(s => stateOf(s.id));
  return [['Słownictwo', '#/slowka', begun.length, begun.filter(c => review(c.id).box >= 4).length, db.cards.length, 'kart', 'Utrwalone'],
    ['Gramatyka', '#/gramatyka', states.filter(Boolean).length, states.filter(x => x === 2).length, states.length, 'działów', 'Opanowane']].map(([name, href, a, b, all, unit, good]) => {
    const width = n => n ? Math.max(2.5, n / all * 100) : 0;
    return `<a class="start-postep" href="${href}"><strong>${name}</strong><span class="postep" aria-hidden="true"><i style="width:${width(a)}%"></i><b style="width:${width(b)}%"></b></span>
      <small>${a ? `<span class="start-podpis zaczete">Zaczęte: ${a} z ${all} ${unit}</span><span class="start-podpis utrwalone">${good}: ${b}</span>` : 'Zacznij, od czego chcesz'}</small></a>`;
  }).join('');
}

export default function (root) {
  const s = store.state, due = dueToday(), last = section(s.last.split('/')[2]), k = knowledge();
  const pinned = db.sections.filter(x => store.section(x.id).pinned), n = daysTo(2027, 5, 7);
  const flowering = k.look.sections.filter(x => x === 1).length;
  const about = `${k.cards ? `Znasz już ${plural(k.cards, 'słówko', 'słówka', 'słówek')}.` : k.look.g ? 'Rośnie razem z Twoją wiedzą.' : 'Urośnie z pierwszym słówkiem.'}${flowering ? ` W pełni kwitnie ${plural(flowering, 'dział', 'działy', 'działów')}.` : ''}${k.grew && s.tree.points ? ' Podrosło od ostatniego razu!' : ''}`;
  root.innerHTML = `<div class="ekran start"><header class="gora"><div class="powitanie">
      <div>${s.settings.countdown ? `<p>${n ? plural(n, 'dzień', 'dni', 'dni') + ' do matury' : 'Powodzenia!'}</p>` : ''}
        <h1>Cześć!<br>Co dziś ćwiczysz?</h1>
        <input class="szukaj" type="search" aria-label="Szukaj działu lub słówka" placeholder="Np. 2.2, dom, outgoing" autocomplete="off"></div>
      <div><div data-drzewko></div><div class="pod-drzewkiem"><p><strong>${stage(k.look.g)}</strong><span>${about}</span></p></div></div>
    </div><div class="start-paski">${bars()}</div></header>
    <div data-wyniki aria-live="polite" hidden></div>
    <section class="na-dzis" aria-label="Na dziś">
      ${due.ids.length ? `<a class="powtorki" href="#/sesja/powtorki"><span><strong>Powtórki na dziś: ${due.ids.length}</strong>${due.waiting > due.ids.length ? 'Reszta poczeka, taki limit masz w ustawieniach.' : 'Zajmie to ' + (due.ids.length < 8 ? 'chwilę.' : 'kilka minut.')}</span><svg viewBox="-20 -20 40 40" aria-hidden="true">${bloom('#fff', '#fdeef2')}</svg></a>`
        : `<a class="powtorki spokojne" href="#/slowka"><span><strong>${due.waiting ? 'Limit na dziś zrobiony' : 'Na dziś nie ma powtórek'}</strong>${due.waiting ? 'Reszta spokojnie poczeka do jutra.' : 'Możesz zacząć nowe słówka.'}</span><svg viewBox="-20 -20 40 40" aria-hidden="true">${bloom()}</svg></a>`}
      ${last ? `<a class="moje-slowka" href="${esc(s.last)}"><span class="plus strzalka" aria-hidden="true"></span><span><strong>Wróć do działu ${last.id}</strong><small>${esc(last.title)}</small></span></a>` : ''}
      <a class="moje-slowka" href="#/bledy/dopisz"><span class="plus" aria-hidden="true"></span><span><strong>Dopisz błąd z książki</strong><small>Wróci do Ciebie w powtórkach</small></span></a>
    </section>
    ${pinned.length ? `<section class="sekcja"><h2>Przypięte</h2>${sectionTiles(pinned)}</section>` : ''}
    <div class="dwie"><section class="sekcja"><h2>Słownictwo</h2>${sectionTiles(nearby('slownictwo'))}<a class="wroc-dalej" href="#/slowka">Wszystkie działy słownictwa</a></section>
      <section class="sekcja"><h2>Gramatyka</h2>${sectionTiles(nearby('gramatyka'))}<a class="wroc-dalej" href="#/gramatyka">Wszystkie działy gramatyki</a></section></div></div>`;
  // Przy otwarciu strony wyrasta od kiełka, potem tylko dorasta o to, co nowe.
  const grow = growingTree(root.querySelector('[data-drzewko]'), seen ?? SEED);
  if (JSON.stringify(seen) !== JSON.stringify(k.look)) grow(k.look);
  seen = k.look;
  rememberTree(k);
  const out = root.querySelector('[data-wyniki]');
  root.querySelector('.szukaj').addEventListener('input', e => { out.innerHTML = search(e.target.value); out.hidden = !out.innerHTML; });
}
