import { store } from '../store.js';
import { inArea, section, cardsOf, cardsTitle, extraSets } from '../data.js';
import { review, isDue, isHard, stateOf, STATES } from '../progress.js';
import { en } from '../translate.js';
import { speak } from '../speech.js';
import { esc, on, back, plural, toast, newId, today } from '../ui.js';
import { stateIcon } from '../flowers.js';
import { sound, segment, sectionTools, sectionsHead, sectionTiles } from './parts.js';

const status = c => { const r = review(c.id); return !r ? '' : isDue(c.id) ? 'do powtórki' : `pudełko ${r.box} z 5`; };
const words = (cards, own) => `<ul class="slowka-lista">${cards.map(c => `<li><div><strong lang="en">${esc(c.en)}</strong> <span>${esc(c.pl)}</span>${c.example ? `<p class="zdanie-en">${en(c.example, c)}</p>` : ''}${c.note ? `<p class="cichy">${esc(c.note)}</p>` : ''}${status(c) ? `<p class="stan">${status(c)}${isHard(c.id) ? ', nie umiem' : ''}</p>` : ''}${own ? `<button type="button" class="tekstowy" data-usun="${esc(c.id)}" aria-label="Usuń: ${esc(c.en)}">Usuń</button>` : ''}</div>
  <button type="button" class="dzwiek" data-mow="${esc(c.say ?? c.en)}" aria-label="Posłuchaj: ${esc(c.en)}">${sound}</button></li>`).join('')}</ul>`;

const settings = count => `<div class="ustawienia-sesji">
  ${segment('nie', 'Które słówka?', [['', 'Wszystkie'], ['1', 'Tylko te, których nie umiem']], '')}
  ${segment('tryb', 'Jak ćwiczysz?', [['karta', 'Odwracanie'], ['wpisz', 'Wpisywanie'], ['luka', 'Luka w zdaniu'], ['sluch', 'Ze słuchu']], 'karta')}
  ${segment('n', 'Ile kart?', [[5, '5'], [10, '10'], [20, '20'], [30, '30'], [50, '50'], ['all', 'Całość'], ['own', 'Inna']], count < 10 ? 5 : 10)}
  <label class="etykieta" data-ile hidden>Twoja liczba kart<input class="pole" name="ile" type="number" inputmode="numeric" min="1" max="999" step="1" value="15" required></label>
  ${segment('kier', 'Co najpierw?', [['en', 'Angielski'], ['pl', 'Polski'], ['mix', 'Mix']], 'en')}</div>
  <button class="guzik start-sesji" data-start>Zacznij</button>`;

// „angielski - polski”, po jednym w wierszu. Myślnik bez spacji należy do słowa (well-known).
export function parseList(text) {
  const good = [], bad = [];
  for (const line of text.split('\n').map(l => l.trim()).filter(Boolean)) {
    const m = line.match(/^(.+?)(?:\s+[-–—=]\s+|\s*\t\s*)(.+)$/);
    if (m) good.push({ en: m[1].trim(), pl: m[2].trim() }); else bad.push(line);
  }
  return { good, bad };
}

// scope: karty, z których teraz wybiera (grupa, zestaw albo zaznaczone działy).
function wireSetup(root, source, go, scope) {
  const f = root.querySelector('[data-sesja]');
  if (!f) return;
  const sync = () => { f.querySelector('[data-pole=kier]').hidden = f.tryb.value !== 'karta';
    // Ukryte pole jest wyłączone, więc nie blokuje wysłania formularza.
    const own = f.n.value === 'own'; f.querySelector('[data-ile]').hidden = !own; f.ile.disabled = !own; };
  const hard = f.querySelector('[name=nie][value="1"]'), count = () => {
    const n = scope(f).filter(c => isHard(c.id)).length;
    hard.disabled = !n; hard.nextElementSibling.textContent = n ? `Tylko te, których nie umiem (${n})` : 'Tylko te, których nie umiem';
    hard.parentElement.title = n ? '' : 'Pojawią się tu słówka, które ocenisz „Nie umiem”';
    if (!n && hard.checked) f.querySelector('[name=nie][value=""]').checked = true;
  };
  count();
  f.addEventListener('change', e => { sync(); count(); if (e.target.name === 'n' && f.n.value === 'own' ) f.ile.select(); }); sync();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const q = new URLSearchParams({ n: f.n.value === 'own' ? f.ile.value : f.n.value, tryb: f.tryb.value, kier: f.kier.value });
    if (f.nie.value) q.set('nie', '1');
    if (source === 'mix') q.set('dzialy', chosenSections(f).join(','));
    if (f.zestaw?.value) q.set('zestaw', f.zestaw.value);
    if (f.grupa?.value) q.set('grupa', f.grupa.value);
    go(`#/sesja/${source}?${q}`);
  });
}

const chosenSections = f => [...f.querySelectorAll('[name=dzial]:checked')].map(i => i.value);

function mix(root, { query, go }) {
  const all = [...inArea('slownictwo').filter(s => cardsOf(s.id).length), ...extraSets()], asked = query.get('dzialy')?.split(',');
  const start = asked ?? all.filter(s => stateOf(s.id)).map(s => s.id);
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/slowka', 'Wszystkie działy')}<h1>Mix działów</h1><p data-ile-kart aria-live="polite"></p></header>
    <form data-sesja class="sekcja-sesji"><fieldset class="grupa"><legend class="tytul">Co mieszamy?</legend>
      <div class="rzad"><button type="button" class="guzik" data-wszystkie></button></div>
      <ul class="kafelki dzialy">${all.map(s => { const cards = cardsOf(s.id), n = cards.filter(c => isHard(c.id)).length;
        return `<li><label class="kafelek"><input type="checkbox" name="dzial" value="${s.id}" ${start.includes(s.id) ? 'checked' : ''}><span><span class="numer">${s.id}</span><strong>${esc(cardsTitle(s))}</strong><small>${plural(cards.length, 'karta', 'karty', 'kart')}${n ? `, nie umiem: ${n}` : ''}</small><span class="kafelek-ikona haczyk-kafelka" aria-hidden="true"></span></span></label></li>`; }).join('')}</ul></fieldset>
      <div class="karta-sesji">${settings(100)}</div></form></div>`;
  const f = root.querySelector('[data-sesja]'), boxes = [...f.querySelectorAll('[name=dzial]')], toggle = f.querySelector('[data-wszystkie]'), button = f.querySelector('[data-start]');
  const scope = () => chosenSections(f).flatMap(cardsOf);
  wireSetup(root, 'mix', go, scope);
  const show = () => {
    const n = chosenSections(f).length;
    root.querySelector('[data-ile-kart]').textContent = n ? `Wybrane: ${plural(n, 'dział', 'działy', 'działów')}, ${plural(scope().length, 'karta', 'karty', 'kart')}` : 'Zaznacz działy, z których chcesz ćwiczyć.';
    toggle.textContent = n === boxes.length ? 'Odznacz wszystkie' : 'Zaznacz wszystkie';
    button.disabled = !n; button.textContent = n ? 'Zacznij mix' : 'Najpierw wybierz działy';
  };
  f.addEventListener('change', show);
  toggle.addEventListener('click', () => { const on = chosenSections(f).length < boxes.length; boxes.forEach(b => { b.checked = on; }); f.dispatchEvent(new Event('change')); });
  show();
}

const opened = new Set(); // rozwinięte zestawy zostają rozwinięte po usunięciu słówka
function own(root, { query, go, rerender }) {
  const cards = store.state.ownCards, sets = [...new Set(cards.map(c => c.set))];
  const form = `<form class="formularz" data-nowe>
      <label>Lista, po jednym w wierszu<textarea class="pole" name="lista" required placeholder="well-known - znany&#10;give up - poddać się">${query.get('en') ? esc(query.get('en')) + ' - ' : ''}</textarea><small>Najpierw angielski, potem myślnik ze spacjami i polski.</small></label>
      <label>Nazwa zestawu<input class="pole" name="zestaw" list="zestawy" autocomplete="off" placeholder="np. Z książki, s. 12"></label><datalist id="zestawy">${sets.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      <p aria-live="polite" data-podglad class="cichy"></p><button class="guzik ${cards.length ? 'glowny' : 'start-sesji'}">Dodaj słówka</button></form>`;
  const tile = (value, name, n) => `<label class="kafelek"><input type="radio" name="zestaw" value="${esc(value)}" ${value ? '' : 'checked'}><span><strong>${esc(name)}</strong><small>${plural(n, 'słówko', 'słówka', 'słówek')}</small></span></label>`;
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/slowka', 'Wszystkie działy')}<h1>Moje słówka</h1><p>${cards.length ? `${plural(cards.length, 'słówko', 'słówka', 'słówek')}, ${plural(sets.length, 'zestaw', 'zestawy', 'zestawów')}` : 'Wklej własną listę albo dodawaj słówka z tłumacza.'}</p></header>
    ${cards.length ? `<form data-sesja class="sekcja-sesji">${sets.length > 1 ? `<fieldset class="grupa"><legend class="tytul">Co dziś bierzesz?</legend><div class="kafelki">${tile('', 'Wszystkie', cards.length)}${sets.map(s => tile(s, s, cards.filter(c => c.set === s).length)).join('')}</div></fieldset>` : '<input type="hidden" name="zestaw" value="">'}<div class="karta-sesji">${settings(cards.length)}</div></form>
      <details class="rozwijane" ${query.get('en') ? 'open' : ''}><summary>Dodaj słówka</summary>${form}</details>
      ${sets.map(s => `<details class="rozwijane" data-zestaw-slowek="${esc(s)}" ${opened.has(s) ? 'open' : ''}><summary>${esc(s)} (${cards.filter(c => c.set === s).length})</summary>${words(cards.filter(c => c.set === s), true)}</details>`).join('')}`
      : `<section class="karta-sesji"><h2>Dodaj pierwsze słówka</h2>${form}</section>`}</div>`;
  root.querySelectorAll('[data-zestaw-slowek]').forEach(d => d.addEventListener('toggle', () => opened[d.open ? 'add' : 'delete'](d.dataset.zestawSlowek)));
  wireSetup(root, 'moje', go, f => cards.filter(c => !f.zestaw.value || c.set === f.zestaw.value));
  const f = root.querySelector('[data-nowe]'), info = root.querySelector('[data-podglad]');
  f.lista.addEventListener('input', () => {
    const { good, bad } = parseList(f.lista.value);
    info.textContent = f.lista.value.trim() ? `Rozpoznane: ${good.length}.${bad.length ? ` Bez tłumaczenia: ${bad.slice(0, 3).join(', ')}${bad.length > 3 ? '…' : ''}` : ''}` : '';
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const { good, bad } = parseList(f.lista.value);
    if (!good.length) { info.textContent = 'Nie widzę tu żadnej pary. Wpisz np.: give up - poddać się'; return; }
    store.update(s => { for (const g of good) { const id = newId('own-'); s.ownCards.push({ id, set: f.zestaw.value.trim() || 'Moje', ...g, example: '' }); s.reviews[id] = { box: 1, due: today() }; } });
    rerender();
    toast(`Dodano: ${good.length}.${bad.length ? ` Pominięte wiersze bez tłumaczenia: ${bad.length}.` : ''}`);
  });
  on(root, 'click', '[data-usun]', b => {
    const i = cards.findIndex(c => c.id === b.dataset.usun), card = cards[i], r = review(card.id);
    store.update(s => { s.ownCards = s.ownCards.filter(c => c.id !== card.id); delete s.reviews[card.id]; });
    rerender();
    toast(`Usunięto „${card.en}”.`, { label: 'Cofnij', run() { store.update(s => { s.ownCards.splice(i, 0, card); if (r) s.reviews[card.id] = r; }); rerender(); } });
  });
}

export default function (root, ctx) {
  const id = ctx.params[0];
  on(root, 'click', '[data-mow]', b => speak(b.dataset.mow));
  if (id === 'moje') return own(root, ctx);
  if (id === 'mix') return mix(root, ctx);
  const s = section(id);
  if (!s || (s.area !== 'slownictwo' && !cardsOf(id).length)) {
    const n = store.state.ownCards.length, all = inArea('slownictwo');
    root.innerHTML = `<div class="ekran dzial">${sectionsHead('Słówka', all)}
      <div class="skroty"><a class="moje-slowka" href="#/slowka/mix"><span class="plus strzalka" aria-hidden="true"></span><span><strong>Mix działów</strong><small>Połącz kilka działów w jednej sesji</small></span></a>
      <a class="moje-slowka" href="#/slowka/moje"><span class="plus" aria-hidden="true"></span><span><strong>Moje słówka</strong><small>${n ? plural(n, 'słówko', 'słówka', 'słówek') : 'Wklej własną listę albo dodawaj z tłumacza'}</small></span></a>
      ${extraSets().map(x => `<a class="moje-slowka" href="#/slowka/${x.id}"><span class="plus strzalka" aria-hidden="true"></span><span><strong>${esc(cardsTitle(x))}</strong><small>${plural(cardsOf(x.id).length, 'karta', 'karty', 'kart')} z trzema formami</small></span></a>`).join('')}</div>
      ${sectionTiles(all)}</div>`;
    return;
  }
  const cards = cardsOf(id), groups = [...new Set(cards.map(c => c.group).filter(Boolean))], of = g => g ? cards.filter(c => c.group === g) : cards;
  const chosen = groups.includes(ctx.query.get('grupa')) ? ctx.query.get('grupa') : '';
  const known = cards.filter(c => review(c.id)?.box >= 4).length, started = cards.filter(c => review(c.id)).length;
  const tile = g => {
    const all = of(g), begun = all.filter(c => review(c.id)).length, good = all.filter(c => review(c.id)?.box >= 4).length;
    return `<label class="kafelek"><input type="radio" name="grupa" value="${esc(g)}" ${g === chosen ? 'checked' : ''}><span><span class="kafelek-ikona">${stateIcon(good >= .8 * all.length ? 2 : begun ? 1 : 0)}</span><strong>${esc(g || 'Wszystkie')}</strong><small>${begun ? `zaczęte ${begun} z ${all.length}` : plural(all.length, 'karta', 'karty', 'kart')}</small></span></label>`;
  };
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/slowka', 'Wszystkie działy')}
      <div class="dzial-tytul"><div><p class="numer">${s.id}</p><h1>${esc(cardsTitle(s))}</h1></div><span class="stan" data-stan></span></div>
      ${cards.length ? `<div class="postep" aria-hidden="true"><i style="width:${started / cards.length * 100}%"></i><b style="width:${known / cards.length * 100}%"></b></div><p>${started ? `Zaczęte ${started} z ${cards.length}, dobrze utrwalone ${known}` : `${plural(cards.length, 'karta czeka', 'karty czekają', 'kart czeka')} na pierwsze spotkanie`}</p>${s.area === 'gramatyka' ? `<p><a href="#/gramatyka/${s.id}/irregular-verbs">Zobacz tabelę i zadania</a></p>` : ''}` : '<p>Karty do tego działu dopiero powstaną.</p>'}</header>
    ${cards.length ? `<form data-sesja class="sekcja-sesji">${groups.length ? `<fieldset class="grupa"><legend class="tytul">Co dziś bierzesz?</legend><div class="kafelki">${['', ...groups].map(tile).join('')}</div></fieldset>` : ''}<div class="karta-sesji">${settings(cards.length)}</div></form>
      <details class="rozwijane" data-lista><summary></summary><div></div></details>`
      : '<section class="karta-sesji"><h2>Zacznij od własnych słówek</h2><p>Możesz już teraz wkleić słówka z książki i z nich ćwiczyć.</p><a class="guzik start-sesji" href="#/slowka/moje">Dodaj własne słówka</a></section>'}
    <div data-dzial></div></div>`;
  const showState = () => { const st = stateOf(id); root.querySelector('[data-stan]').innerHTML = stateIcon(st) + STATES[st]; };
  showState();
  sectionTools(root.querySelector('[data-dzial]'), id, showState);
  if (!cards.length) return;
  wireSetup(root, id, ctx.go, f => of(f.querySelector('[name=grupa]:checked')?.value ?? ''));
  const f = root.querySelector('[data-sesja]'), box = root.querySelector('[data-lista]');
  // Lista i przycisk idą za wybraną grupą. Słówka rysujemy dopiero po otwarciu listy.
  const follow = () => {
    const g = f.querySelector('[name=grupa]:checked')?.value ?? '';
    f.querySelector('[data-start]').textContent = g ? `Zacznij: ${g}` : 'Zacznij';
    box.querySelector('summary').textContent = `Zobacz listę: ${g || 'wszystkie słówka'} (${of(g).length})`;
    box.lastElementChild.innerHTML = box.open ? words(of(g)) : '';
  };
  f.addEventListener('change', e => { if (e.target.name === 'grupa') follow(); });
  box.addEventListener('toggle', follow);
  follow();
}
