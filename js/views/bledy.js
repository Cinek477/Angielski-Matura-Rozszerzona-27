import { store } from '../store.js';
import { db } from '../data.js';
import { en } from '../translate.js';
import { compareWords } from '../check.js';
import { esc, on, back, newId, today, niceDate, toast } from '../ui.js';

const CAUSES = { nieznalam: 'Nie znałam', pomylilam: 'Pomyliłam', literowka: 'Literówka', polecenie: 'Źle przeczytałam polecenie' };
const causes = v => `<option value="">Nie wiem jeszcze</option>` + Object.entries(CAUSES).map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('');

// Skreślamy tylko słowa, które różnią się od poprawnej wersji, żeby było widać samą pomyłkę.
function marked(wrong, right) {
  const extra = compareWords(wrong, right).filter(w => w.status !== 'missing').map(w => w.status === 'extra');
  let i = 0;
  return wrong.split(/(\s+)/).map(w => /[\p{L}\p{N}]/u.test(w) && extra[i++] ? `<del>${esc(w)}</del>` : esc(w)).join('');
}

function form(root, { go }) {
  root.innerHTML = `<div class="ekran">${back('#/bledy', 'Zeszyt błędów')}<h1>Dopisz błąd</h1><form class="formularz">
    <label>Co było źle?<input class="pole" name="wrong" required autocomplete="off"></label><label>Poprawna wersja<input class="pole" name="right" required autocomplete="off"></label>
    <label>Dział lub strona<input class="pole" name="place" placeholder="np. 2.2 albo s. 100" autocomplete="off"></label><label>Dlaczego?<select class="pole" name="cause">${causes('')}</select></label>
    <div class="rzad"><button class="guzik glowny">Zapisz błąd</button><a class="guzik" href="#/bledy">Anuluj</a></div></form></div>`;
  const f = root.querySelector('form'); f.wrong.focus({ preventScroll: true });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const id = newId('err-'), place = f.place.value.trim(), sec = db.sections.find(s => s.id === place);
    if (!f.wrong.value.trim() || !f.right.value.trim()) return;
    store.update(s => { s.mistakes.unshift({ id, wrong: f.wrong.value.trim(), right: f.right.value.trim(), why: '', source: sec ? 'książka' : place ? 'książka, ' + place : 'książka', section: sec?.id ?? '', cause: f.cause.value, date: today(), mastered: false }); s.reviews[id] = { box: 1, due: today() }; });
    go('#/bledy'); toast('Zapisane. Ten błąd wróci w powtórkach.');
  });
}

export default function (root, ctx) {
  if (ctx.params[0] === 'dopisz') return form(root, ctx);
  const filter = ctx.query.get('powod') ?? '', all = store.state.mistakes, shown = all.filter(m => !filter || m.cause === filter);
  const open = shown.filter(m => !m.mastered), done = shown.filter(m => m.mastered);
  const card = m => `<article class="karta-bledu" data-id="${esc(m.id)}"><p><small>Twoja wersja</small><span class="zdanie-bledu" lang="en">${marked(m.wrong, m.right)}</span></p><p><small>Poprawnie</small><span class="zdanie-bledu poprawnie">${en(m.right)}</span></p>${m.why ? `<p>${esc(m.why)}</p>` : ''}
    <p class="cichy">${esc([m.section, m.source, CAUSES[m.cause]?.toLowerCase(), niceDate(m.date)].filter(Boolean).join(', '))}</p>
    <div class="karta-bledu-dol"><button type="button" class="guzik maly" data-opanowany>${m.mastered ? 'Ćwicz ponownie' : 'Mam to opanowane'}</button>
      <details class="wiecej"><summary>Więcej</summary><div><label class="etykieta">Przyczyna błędu<select class="pole" data-powod>${causes(m.cause)}</select></label><div class="rzad"><a class="guzik maly" href="#/slowka/moje?en=${encodeURIComponent(m.right)}">Zrób fiszkę</a><button type="button" class="guzik maly" data-usun>Usuń</button></div></div></details></div></article>`;
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora"><h1>Zeszyt błędów</h1><p>${all.length ? `Do przećwiczenia: ${all.filter(m => !m.mastered).length}, opanowane: ${all.filter(m => m.mastered).length}` : 'Pomyłki z ćwiczeń trafią tu same.'}</p></header>
    <a class="moje-slowka" href="#/bledy/dopisz"><span class="plus" aria-hidden="true"></span><span><strong>Dopisz błąd z książki</strong><small>Wróci do Ciebie w powtórkach</small></span></a>
    ${all.length ? `<nav class="pastylki" aria-label="Filtruj po przyczynie"><a href="#/bledy" ${filter ? '' : 'aria-current="true"'}>Wszystkie</a>${Object.entries(CAUSES).filter(([k]) => k === filter || all.some(m => m.cause === k)).map(([k, l]) => `<a href="#/bledy?powod=${k}" ${k === filter ? 'aria-current="true"' : ''}>${l}</a>`).join('')}</nav>` : ''}
    ${open.length ? `<div class="karty-bledow">${open.map(card).join('')}</div>` : `<p>${all.length ? 'Nic tu teraz nie ma.' : 'Zeszyt jest jeszcze pusty.'}</p>`}
    ${done.length ? `<details class="rozwijane"><summary>Opanowane: ${done.length}</summary><div class="karty-bledow">${done.map(card).join('')}</div></details>` : ''}</div>`;
  const idOf = el => el.closest('[data-id]').dataset.id;
  root.addEventListener('change', e => { if (e.target.matches('[data-powod]')) store.update(s => { s.mistakes.find(m => m.id === idOf(e.target)).cause = e.target.value; }); });
  on(root, 'click', '[data-opanowany]', b => { store.update(s => { const m = s.mistakes.find(x => x.id === idOf(b)); m.mastered = !m.mastered; if (!m.mastered) s.reviews[m.id] = { box: 1, due: today() }; }); ctx.rerender(); });
  on(root, 'click', '[data-usun]', b => {
    const i = store.state.mistakes.findIndex(m => m.id === idOf(b)), m = store.state.mistakes[i], r = store.state.reviews[m.id];
    store.update(s => { s.mistakes.splice(i, 1); delete s.reviews[m.id]; }); ctx.rerender();
    toast('Usunięto błąd.', { label: 'Cofnij', run() { store.update(s => { s.mistakes.splice(i, 0, m); if (r) s.reviews[m.id] = r; }); ctx.rerender(); } });
  });
}
