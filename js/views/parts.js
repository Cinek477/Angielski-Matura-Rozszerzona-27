// Kawałki wspólne dla ekranów działów i ćwiczeń.
import { store } from '../store.js';
import { cardsOf, constructionsOf } from '../data.js';
import { review, stateOf, settle, STATES } from '../progress.js';
import { stateIcon } from '../flowers.js';
import { esc, plural, toast, newId, today } from '../ui.js';

export const sound = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';

// Rząd przycisków do wyboru jednej opcji.
export const segment = (name, label, options, value) => `<fieldset class="ustawienie" data-pole="${name}"><legend>${label}</legend><div class="segment">${options.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`;

// Przypięcie, stan i notatka działu: schowane, bo potrzebne rzadziej niż ćwiczenia.
export function sectionTools(root, id, onState) {
  const s = store.section(id);
  root.innerHTML = `<details class="rozwijane" ${s.note ? 'open' : ''}><summary>Notatka i ustawienia działu</summary><div class="narzedzia">
    <label class="etykieta">Notatka<textarea class="pole" placeholder="Co warto zapamiętać z tego działu?">${esc(s.note)}</textarea></label>
    <div class="sekcja"><label class="etykieta">Stan działu<select class="pole">${[['', 'Ustawia się sam'], ['new', 'Nowy'], ['progress', 'W trakcie'], ['mastered', 'Opanowany']].map(([v, l]) => `<option value="${v}" ${(s.state ?? '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <p class="stan" data-stan-dzialu></p><label class="haczyk"><input type="checkbox" ${s.pinned ? 'checked' : ''}>Przypnij na starcie</label></div></div></details>`;
  const show = () => { const st = stateOf(id); root.querySelector('[data-stan-dzialu]').innerHTML = stateIcon(st) + 'Teraz: ' + STATES[st]; onState?.(); };
  root.querySelector('[type=checkbox]').addEventListener('change', e => store.setSection(id, { pinned: e.target.checked }));
  root.querySelector('select').addEventListener('change', e => { store.setSection(id, { state: e.target.value }); settle(id); show(); });
  root.querySelector('textarea').addEventListener('input', e => store.setSection(id, { note: e.target.value }));
  show();
}

// Ekran ze wszystkimi działami: nagłówek z postępem i kafelki.
export function sectionsHead(title, rows) {
  const states = rows.map(s => stateOf(s.id)), good = states.filter(x => x === 2).length, begun = states.filter(Boolean).length;
  return `<header class="gora dzial-gora"><h1>${title}</h1><div class="postep" aria-hidden="true"><i style="width:${begun / rows.length * 100}%"></i><b style="width:${good / rows.length * 100}%"></b></div>
    <p>${begun ? `Zaczęte działy: ${begun} z ${rows.length}, opanowane: ${good}` : `${rows.length} działów, zacznij od dowolnego`}</p></header>`;
}
const meta = {
  slownictwo(s) { const c = cardsOf(s.id), begun = c.filter(k => review(k.id)).length; return !c.length ? 'karty wkrótce' : begun ? `${begun} z ${c.length} kart` : plural(c.length, 'karta', 'karty', 'kart'); },
  gramatyka(s) { const n = constructionsOf(s.id).length; return n ? plural(n, 'temat', 'tematy', 'tematów') : 'tematy wkrótce'; }
};
const place = { slownictwo: 'slowka', gramatyka: 'gramatyka' };
export const sectionTiles = rows => `<ul class="kafelki dzialy">${rows.map(s => {
  const st = stateOf(s.id);
  return `<li><a class="kafelek" href="#/${place[s.area]}/${s.id}"><span><span class="numer">${s.id}</span><strong>${esc(s.title)}</strong><small>${st ? STATES[st] + ', ' : ''}${meta[s.area](s)}</small><span class="kafelek-ikona">${stateIcon(st)}</span></span></a></li>`;
}).join('')}</ul>`;

export function report(id) {
  store.update(s => { s.reports.push({ id: newId('zgl-'), item: id, date: today(), note: '' }); });
  toast('Zapisane. Zgłoszenie znajdzie się w kopii postępów.');
}

// Błąd z zadania ma stałe ID, więc ta sama pomyłka nie tworzy kilku wpisów.
export function saveMistake(itemId, data) {
  const id = 'err-' + itemId;
  const before = { m: store.state.mistakes.find(x => x.id === id), r: store.state.reviews[id] };
  store.update(s => {
    s.mistakes = [{ id, date: today(), cause: '', mastered: false, ...data }, ...s.mistakes.filter(x => x.id !== id)];
    const d = new Date(); d.setDate(d.getDate() + 1);
    s.reviews[id] = { box: 1, due: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
  });
  return () => store.update(s => {
    s.mistakes = s.mistakes.filter(x => x.id !== id);
    if (before.m) s.mistakes.unshift(before.m);
    if (before.r) s.reviews[id] = before.r; else delete s.reviews[id];
  });
}
