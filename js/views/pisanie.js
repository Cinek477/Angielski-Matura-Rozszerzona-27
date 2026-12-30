// Pisanie: ekran główny i edytor. Formy, wzory, prace do oceny i ćwiczenia są w pisanie-nauka.js, kryteria w ocena.js.
import { store } from '../store.js';
import { db } from '../data.js';
import { touch } from '../progress.js';
import { en } from '../translate.js';
import { esc, on, back, plural, newId, today, niceDate, toast, stopwatch, shuffle } from '../ui.js';
import { words, zone, scoreForm, scoreText, clues } from './ocena.js';
import { forms, topics, topic, modelOf, samples, tasks, GROUPS, formIcon, bank, topicBox, formScreen, modelScreen, sampleScreen, practice } from './pisanie-nauka.js';

const formOf = id => forms().find(f => f.id === id);
// Szkice sprzed tematów znają tylko formę, a jej jedyny ówczesny temat jest teraz pierwszy na liście.
const topicOf = d => topic(d.topic) ?? topics(d.form)[0];

function hub(root, { rerender }) {
  const drafts = store.state.drafts;
  root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><h1>Pisanie</h1><p class="cichy">Jeden tekst na maturze: 200-250 wyrazów, 13 punktów z 60.</p></div>
    <a class="powtorki" href="#/pisanie/losuj"><span><strong>Jak na maturze</strong>Dwa wylosowane tematy, wybierasz jeden</span></a>
    ${drafts.length ? `<section class="sekcja"><h2>Twoje szkice</h2><ul class="wiersze">${drafts.map(d => `<li class="rzad"><a class="wiersz szeroki" style="flex:1" href="#/pisanie/szkic/${d.id}"><span><span class="nazwa">${esc(topicOf(d)?.title ?? 'Szkic')}</span><small>${esc(formOf(d.form)?.title ?? '')}, ${niceDate(d.date)}, ${plural(words(d.text), 'wyraz', 'wyrazy', 'wyrazów')}</small></span></a><button type="button" class="guzik maly" data-usun="${esc(d.id)}">Usuń</button></li>`).join('')}</ul></section>` : ''}
    <section class="sekcja"><h2>Formy wypowiedzi</h2><p class="cichy">Budowa, wzorcowe prace, tematy i zwroty.</p><ul class="kafelki formy-pisania">${forms().map(f => `<li><a class="kafelek" href="#/pisanie/forma/${f.id}"><span><strong>${esc(f.title)}</strong><small>${plural(topics(f.id).length, 'temat', 'tematy', 'tematów')}, ${plural(topics(f.id).filter(modelOf).length, 'wzór', 'wzory', 'wzorów')}</small><span class="kafelek-ikona">${formIcon(f.id)}</span></span></a></li>`).join('')}</ul></section>
    <section class="sekcja"><h2>Ćwicz po kawałku</h2><p class="cichy">Po 10 losowych zadań, bez pisania całego tekstu.</p><ul class="wiersze">${Object.entries(GROUPS).map(([k, [n, o]]) => `<li><a class="wiersz szeroki" href="#/pisanie/cwicz/${k}"><span><span class="nazwa">${n}</span><small>${o}</small></span><span class="stan">${plural(tasks(k).length, 'zadanie', 'zadania', 'zadań')}</span></a></li>`).join('')}
      <li><a class="wiersz szeroki" href="#/slowka/4"><span><span class="nazwa">Fiszki ze zwrotami</span><small>do każdej formy, z przykładami</small></span><span class="stan">${plural(db.cards.filter(c => c.topic === 'pisanie').length, 'karta', 'karty', 'kart')}</span></a></li></ul></section>
    <section class="sekcja"><h2>Oceń pracę jak egzaminator</h2><p class="cichy">Dajesz punkty, a potem porównujesz je z omówieniem. Tak najłatwiej zapamiętać kryteria.</p><ul class="wiersze">${samples().map(s => { const t = topic(s.topic); return `<li><a class="wiersz szeroki" href="#/pisanie/ocen/${s.id}"><span><span class="nazwa">${esc(t.title)}</span><small>${esc(formOf(t.form).title)}</small></span></a></li>`; }).join('')}</ul></section></div>`;
  on(root, 'click', '[data-usun]', b => {
    const i = store.state.drafts.findIndex(d => d.id === b.dataset.usun), d = store.state.drafts[i];
    store.update(s => { s.drafts.splice(i, 1); }); rerender();
    toast('Usunięto szkic.', { label: 'Cofnij', run() { store.update(s => { s.drafts.splice(i, 0, d); }); rerender(); } });
  });
}

// Para zostaje do końca wizyty, więc powrót z edytora pokazuje te same tematy.
let pair = null;
function drawPair(root) {
  const draw = () => { const [a, b] = shuffle(forms()).map(f => shuffle(topics(f.id).filter(t => !pair?.includes(t)))[0]); pair = [a, b]; };
  const show = () => {
    root.innerHTML = `<div class="ekran">${back('#/pisanie', 'Pisanie')}<div><h1>Wybierz jeden temat</h1><p class="cichy">Na maturze też są dwa. Wypowiedź ma mieć od 200 do 250 wyrazów. Na cały arkusz jest 150 minut.</p></div>
      <div class="dwie">${pair.map((t, i) => `<section class="blok temat-do-wyboru"><p class="numer">Temat ${i + 1}</p><p>${esc(t.task)}</p><a class="guzik glowny" href="#/pisanie/nowy/${t.id}">Piszę na temat ${i + 1}</a></section>`).join('')}</div>
      <div><button type="button" class="guzik" data-inne>Wylosuj inne tematy</button></div></div>`;
  };
  if (!pair) draw();
  show();
  on(root, 'click', '[data-inne]', () => { draw(); show(); root.querySelector('[data-inne]').focus({ preventScroll: true }); });
}

const PLAN = [['teza', 'Wstęp: teza albo cel'], ['e1', ''], ['e2', ''], ['koniec', 'Zakończenie: wniosek']];

function editor(root, draft, form, t) {
  // Szkic powstaje dopiero przy pierwszej zmianie, więc samo wejście niczego nie zostawia.
  const save = () => {
    draft.date = today(); draft.seconds = watch.seconds; touch(form.section);
    store.update(s => { const i = s.drafts.findIndex(d => d.id === draft.id); if (i < 0) s.drafts.unshift(structuredClone(draft)); else s.drafts[i] = structuredClone(draft); });
  };
  const model = modelOf(t), plan = draft.plan ?? {}, planned = Object.values(plan).some(Boolean);
  root.innerHTML = `<div class="ekran">${back('#/pisanie', 'Pisanie')}<div><p class="numer">${esc(form.title)}</p><h1>${esc(t.title)}</h1></div>${topicBox(t)}
    <div class="dwie"><section class="sekcja">
        <details class="rozwijane" ${planned ? 'open' : ''}><summary>Najpierw plan (nieobowiązkowy)</summary><div class="formularz plan-pracy">${PLAN.map(([k, l], i) => `<label>${esc(l || `Element ${i}: ${t.points[i - 1]}`)}<input class="pole" data-plan="${k}" value="${esc(plan[k])}" autocomplete="off" placeholder="hasło, argument, przykład"></label>`).join('')}</div></details>
        <div class="formularz" style="max-width:none"><label>Twój tekst<textarea class="pole" id="praca" lang="en" spellcheck="false">${esc(draft.text)}</textarea></label></div>
        <div class="miara" aria-hidden="true"><i></i></div><p data-licznik></p><ul class="wskazowki" data-wskazowki></ul>
        <div class="rzad"><button type="button" class="guzik" data-stoper>Włącz stoper</button><span class="kroki" style="margin:0" data-czas></span><button type="button" class="guzik" data-kopiuj>Skopiuj tekst</button><span class="cichy" data-zapis aria-live="polite">${draft.text || planned ? 'Szkic zapisany' : ''}</span></div></section>
      <section class="sekcja"><h2>Budowa</h2><ol class="budowa">${form.structure.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <details class="rozwijane"><summary>Brakuje mi pomysłu</summary><ul class="budowa">${t.questions.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
        <details class="rozwijane"><summary>Słownictwo do tematu</summary><ul class="zwroty">${t.words.map(w => `<li><strong>${en(w.en)}</strong> <span class="cichy">${esc(w.pl)}</span></li>`).join('')}</ul></details>${bank(form.phrases)}</section></div>
    <details class="rozwijane" data-ocena><summary>Oceń swój tekst według kryteriów CKE</summary><p class="cichy">To Twoja samoocena. Aplikacja tylko dodaje punkty.</p>
      <form class="formularz" style="margin-top:14px">${scoreForm(draft.scores)}</form><div data-suma aria-live="polite" style="margin-top:14px"></div></details>
    ${model ? `<p><a class="guzik" href="#/pisanie/wzor/${model.id}">Zobacz wzorcową pracę na ten temat</a></p><p class="cichy">Najwięcej daje porównanie już po napisaniu własnej.</p>` : ''}</div>`;
  const text = root.querySelector('#praca'), watch = stopwatch(root.querySelector('[data-czas]'), { seconds: draft.seconds || 0 }), saved = root.querySelector('[data-zapis]');
  const count = () => {
    const n = words(text.value); root.querySelector('[data-licznik]').textContent = `${plural(n, 'wyraz', 'wyrazy', 'wyrazów')}. ${zone(n)}`; root.querySelector('.miara i').style.width = Math.min(100, n / 2.8) + '%';
    root.querySelector('[data-wskazowki]').innerHTML = clues(text.value, form.id).map(([ok, x]) => `<li class="${ok ? 'dobra' : ''}"><span aria-hidden="true">${ok ? '✓' : '!'}</span>${esc(x)}</li>`).join('');
  };
  const sum = () => { root.querySelector('[data-suma]').innerHTML = scoreText(draft.scores, words(text.value)); };
  let timer, dirty = false;
  const flush = () => { clearTimeout(timer); if (dirty) { dirty = false; save(); saved.textContent = 'Szkic zapisany'; } };
  const later = () => { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 600); };
  text.addEventListener('input', () => { draft.text = text.value; count(); sum(); later(); });
  root.addEventListener('input', e => { const k = e.target.dataset.plan; if (k) { draft.plan = { ...draft.plan, [k]: e.target.value }; later(); } });
  root.querySelector('form').addEventListener('change', e => { draft.scores[e.target.name] = +e.target.value; save(); sum(); });
  on(root, 'click', '[data-stoper]', b => { if (watch.running) { watch.stop(); b.textContent = 'Włącz stoper'; if (draft.text) save(); } else { watch.start(); b.textContent = 'Zatrzymaj stoper'; } });
  on(root, 'click', '[data-kopiuj]', async () => {
    if (!text.value.trim()) return toast('Najpierw coś napisz.');
    try { await navigator.clipboard.writeText(text.value); toast('Skopiowane. Możesz wkleić tekst do wiadomości, np. do nauczyciela.'); } catch { text.select(); toast('Tekst jest zaznaczony. Skopiuj go ręcznie.'); }
  });
  addEventListener('pagehide', flush);
  count(); sum();
  return () => { if (watch.running && draft.text) dirty = true; watch.stop(); flush(); removeEventListener('pagehide', flush); };
}

export default function (root, ctx) {
  const [mode, id] = ctx.params, find = list => list.find(x => x.id === id);
  // Adresy z wyszukiwarki: numer działu z książki, np. #/pisanie/4.2.1.
  const form = mode === 'forma' ? find(forms()) : forms().find(f => f.section === mode);
  if (form) return void formScreen(root, form);
  if (mode === 'losuj') return void drawPair(root);
  if (mode === 'wzor' || mode === 'ocen') { const x = find(db.writing); if (x?.kind === 'model') return void modelScreen(root, x); if (x?.kind === 'sample') return void sampleScreen(root, x); }
  if (mode === 'cwicz' && Object.hasOwn(GROUPS, id)) return void practice(root, id, ctx.focus);
  if (mode === 'szkic') { const d = find(store.state.drafts), t = d && topicOf(d); if (t && formOf(d.form)) return editor(root, structuredClone(d), formOf(d.form), t); }
  if (mode === 'nowy') { const t = topic(id) ?? topics(id)[0]; if (id && t) return editor(root, { id: newId('szkic-'), form: t.form, topic: t.id, text: '', seconds: 0, date: today(), scores: {} }, formOf(t.form), t); }
  hub(root, ctx);
}
