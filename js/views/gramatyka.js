import { inArea, section, constructionsOf, questionsOf, cardsOf } from '../data.js';
import { enqueue, review, touch, stateOf, STATES } from '../progress.js';
import { stateIcon } from '../flowers.js';
import { exercises } from './zadania.js';
import mix from './mix-gramatyki.js';
import { animation } from '../animations/engine.js';
import { scene } from '../scenes.js';
import { en } from '../translate.js';
import { store } from '../store.js';
import { speak } from '../speech.js';
import { esc, on, back, plural, toast, newId, today } from '../ui.js';
import { sound, sectionTools, sectionsHead, sectionTiles } from './parts.js';

// Zwykłe zdanie z zaznaczonym czasownikiem i słowem, które podpowiada czas.
const sentence = (tokens, c) => tokens.map(t => { const x = c ? en(t.text, c) : esc(t.text); return t.role === 'verb' || t.role === 'auxiliary' ? `<mark class="${t.role === 'verb' ? 'm-czasownik' : 'm-posilkowy'}">${x}</mark>` : t.role === 'trigger' ? `<mark class="m-sygnal">${x}</mark>` : x; }).join(' ');
const situations = (steps, c) => `<ul class="scenki ${steps[0].scene ? '' : 'bez-obrazka'}">${steps.map((s, i) => {
  const wrong = s.tokens.some(t => t.wrong);
  return `<li class="scenka">${s.scene ? `<button type="button" class="obrazek" data-scenka aria-label="Odtwórz obrazek: ${esc(s.title)}">${scene(s.scene)}</button>` : ''}<div><h3>${s.tense ? `<span class="czas ${/^(Past )?Simple$/.test(s.tense) ? '' : 'drugi'}">${s.tense}</span> ` : ''}${esc(s.title)}</h3>
    <p class="mowi ${wrong ? 'zle' : ''}" lang="en">${wrong ? `<span aria-label="Źle:">✗</span> <del>${esc(s.tokens.map(t => t.text).join(' '))}</del>` : sentence(s.tokens, c)}</p>${s.pl ? `<p class="cichy">${esc(s.pl)}</p>` : ''}<p class="czemu">${esc(s.caption).replace(/-ing\b/g, '\u2011ing')}</p></div></li>`;
}).join('')}</ul>`;

// Tabele do powtórki. *Gwiazdki* w komórce zaznaczają to, co się zmienia.
const cell = t => esc(t).replace(/\*([^*]+)\*/g, '<b>$1</b>');
const SIGNS = { '+': ['plus', 'Zdanie twierdzące'], '−': ['minus', 'Przeczenie'], '?': ['pyt', 'Pytanie'], Tak: ['tak', 'Krótka odpowiedź: tak'], Nie: ['nie', 'Krótka odpowiedź: nie'] };
// change: wiersz to jedna przemiana (było → jest), a pierwsza z trzech komórek jest podpisem nad nią.
const table = t => {
  const change = t.look === 'zmiana', role = r => change ? `role="${r}"` : '', named = change && t.head.length === 3;
  const row = ([h, ...cells]) => {
    const s = SIGNS[h];
    return `<tr ${role('row')} class="${s ? 'w-' + s[0] : ''}"><th scope="row" ${role('rowheader')} ${change && !named ? 'lang="en"' : ''}>${s ? `<span class="znak" aria-hidden="true">${s[0] === 'tak' ? '✓' : s[0] === 'nie' ? '✗' : h}</span><span class="ukryte">${s[1]}</span>` : cell(h)}</th>${cells.map(x => `<td ${role('cell')} lang="en">${cell(x)}</td>`).join('')}</tr>`;
  };
  return `<section class="tabela-karta ${t.tone ? 'ton-' + t.tone : ''}"><header><h3>${esc(t.title)}</h3>${t.note ? `<p>${esc(t.note)}</p>` : ''}</header>
    <div class="tabela ${change ? 'zmiana' : ''} ${named ? 'z-podpisem' : ''}" tabindex="0" role="region" aria-label="Tabela: ${esc(t.title)}"><table ${role('table')}><thead ${role('rowgroup')}><tr ${role('row')}>${t.head.map(h => h ? `<th scope="col" ${role('columnheader')}>${esc(h)}</th>` : '<td></td>').join('')}</tr></thead><tbody ${role('rowgroup')}>${t.rows.map(row).join('')}</tbody></table></div>
    ${t.link ? `<a href="#/gramatyka/${t.link}">Wyjaśnienie i zadania: ${t.link.split('/')[0]}</a>` : ''}</section>`;
};
const tables = all => [...new Set(all.map(t => t.group ?? ''))].map(g => { const of = all.filter(t => (t.group ?? '') === g); return `<section class="tabele-grupa">${g ? `<h3 class="tabele-tytul">${esc(g)}</h3>` : ''}<div class="tabele ${of.length === 1 ? 'jedna' : g ? '' : 'kolumny'}">${of.map(table).join('')}</div></section>`; }).join('');
// Czasowniki nieregularne: ta sama lista co na fiszkach, w tych samych grupach.
function verbTable(id) {
  const cards = cardsOf(id), groups = [...new Set(cards.map(c => c.group))];
  return `<section class="sekcja"><h3>Wszystkie czasowniki (${cards.length})</h3><a class="guzik" href="#/slowka/${id}">Ucz się ich na fiszkach</a>${groups.map((g, i) => { const of = cards.filter(c => c.group === g);
    return `<details class="rozwijane" ${i ? '' : 'open'}><summary><span>${esc(g)}, ${plural(of.length, 'czasownik', 'czasowniki', 'czasowników')}</span></summary><div class="tabela czasowniki" tabindex="0" role="region" aria-label="Tabela: ${esc(g)}"><table><thead><tr><th scope="col">Bezokolicznik</th><th scope="col">II forma</th><th scope="col">III forma</th></tr></thead><tbody>${of.map(c => `<tr><th scope="row"><span lang="en">${esc(c.forms[0])}</span><small>${esc(c.pl)}</small></th><td lang="en">${esc(c.forms[1])}</td><td lang="en">${esc(c.forms[2])}</td></tr>`).join('')}</tbody></table></div></details>`; }).join('')}</section>`;
}

const NEW_AT_ADVANCED = '<span class="znaczek">tylko rozszerzenie</span>';

export default function (root, ctx) {
  const { params } = ctx;
  if (params[0] === 'mix') return mix(root, ctx);
  const s = section(params[0]);
  if (!s || s.area !== 'gramatyka') {
    root.innerHTML = `<div class="ekran dzial">${sectionsHead('Gramatyka', inArea('gramatyka'))}
      <a class="moje-slowka" href="#/gramatyka/mix"><span class="plus strzalka" aria-hidden="true"></span><span><strong>Mix gramatyki</strong><small>Zadania z kilku działów naraz, bez podpowiedzi</small></span></a>
      ${sectionTiles(inArea('gramatyka'))}</div>`;
    return;
  }
  const all = constructionsOf(s.id), c = all.find(x => x.id === params[1]) ?? all[0], questions = questionsOf(s.id), own = questions.filter(q => q.construction === c?.id);
  const cards = c?.animation.type === 'scenes';
  root.innerHTML = `<div class="ekran dzial"><header class="gora dzial-gora">${back('#/gramatyka', 'Wszystkie działy')}
      <div class="dzial-tytul"><div><p class="numer">${s.id}</p><h1>${esc(s.title)}</h1></div><span class="stan" data-stan></span></div>
      ${all.length > 1 ? `<nav class="tematy" aria-label="Tematy w dziale">${all.map(x => `<a href="#/gramatyka/${s.id}/${x.id}" ${x === c ? 'aria-current="page"' : ''}>${esc(x.title)}</a>`).join('')}</nav>` : ''}</header>
    ${c ? `<div class="temat"><h2>${esc(c.title)} ${c.advanced ? NEW_AT_ADVANCED : ''}</h2><p>${esc(c.why)}</p></div>
    ${cards ? situations(c.animation.steps, c) : '<div data-animacja></div>'}
    <section class="blok"><h3>${c.forms ? 'Jak to zbudować' : 'W skrócie'}</h3><p class="wzor">${esc(c.pattern)}</p>${c.forms ? `<div class="formy">${c.forms.map(f => `<div><span class="cichy">${esc(f.label)}</span><p class="mowi" lang="en">${sentence(f.tokens)}</p></div>`).join('')}</div>` : ''}${c.formsNote ? `<p class="cichy">${esc(c.formsNote)}</p>` : ''}</section>
    ${c.tables ? tables(c.tables) : ''}${c.verbTable ? verbTable(s.id) : ''}
    ${c.extra ? `<section class="sekcja"><h3>${esc(c.extra.title)}</h3>${situations(c.extra.steps, c)}</section>` : ''}
    ${c.pairs ? `<section class="sekcja"><h3>${esc(c.pairsTitle ?? 'Dwa znaczenia, dwa czasy')}</h3><div class="pary">${c.pairs.map(p => `<article class="blok"><h4 lang="en">${esc(p.verb)}</h4>${[[p.names?.[0] ?? 'Simple', p.state], [p.names?.[1] ?? 'Continuous', p.action]].map(([name, x]) => `<div><p><span class="czas">${name}</span> ${esc(x.pl)}</p><p class="zdanie-en">${en(x.en, c)}</p></div>`).join('')}</article>`).join('')}</div></section>` : ''}
    <div class="dwie bloki">${(c.boxes ?? []).map(b => `<section class="blok"><h3>${esc(b.title)}</h3>${b.items.map(x => `<div class="slowa"><p class="cichy">${esc(x.label)}</p><ul class="${x.words[0].pl ? 'z-tlumaczeniem' : ''}">${x.words.map(w => `<li><b lang="en">${esc(w.en ?? w)}</b>${w.pl ? ` <span>${esc(w.pl)}</span>` : ''}</li>`).join('')}</ul>${x.note ? `<p class="cichy">${esc(x.note)}</p>` : ''}</div>`).join('')}</section>`).join('')}
      <section class="blok"><h3>Przykłady</h3><ul class="przyklady">${c.examples.map(e => `<li><p class="zdanie-en">${en(e.en, c)}</p><p class="cichy">${esc(e.pl)}</p></li>`).join('')}</ul></section>
      <section class="blok"><h3>${c.mistakes.length > 1 ? 'Częste błędy' : 'Częsty błąd'}</h3>${c.mistakes.map(m => `<div class="porownanie"><del lang="en">${esc(m.wrong)}</del><strong>${en(m.right, c)}</strong><span>${esc(m.why)}</span></div>`).join('')}</section></div>
    ${c.phrases ? `<section class="blok zwroty-dzialu"><h3>Częste zwroty</h3><div class="zwroty-grupy">${c.phrases.map((g, i) => `<div><h4>${esc(g.label)}</h4><ul>${g.items.map((x, j) => `<li><button type="button" class="dzwiek" data-zwrot-mow="${i}.${j}" aria-label="Posłuchaj: ${esc(x.en)}">${sound}</button><div><strong lang="en">${esc(x.en)}</strong><span>${esc(x.pl)}</span><p class="zdanie-en">${en(x.example, c)}</p></div><button type="button" class="dodaj-zwrot" data-zwrot="${i}.${j}"></button></li>`).join('')}</ul></div>`).join('')}</div><div><button type="button" class="guzik" data-zwroty-wszystkie></button></div></section>` : ''}
    ${own.length ? '<div data-cwiczenia></div>' : ''}
    <div class="cwicz-temat">${questions.length ? `<a class="guzik start-sesji" href="#/quiz/gra?dzial=${s.id}&n=10">Quiz z całego działu ${s.id}</a>` : ''}<button type="button" class="tekstowy" data-powtorki ${review(c.id) ? 'disabled' : ''}>${review(c.id) ? 'Jest w powtórkach' : 'Dodaj wzór do powtórek'}</button></div>` : '<section class="karta-sesji"><h2>Tematy dopiero powstaną</h2><p>Możesz już prowadzić tu notatki.</p></section>'}
    <div data-dzial></div></div>`;
  const showState = () => { const st = stateOf(s.id); root.querySelector('[data-stan]').innerHTML = stateIcon(st) + STATES[st]; };
  showState();
  sectionTools(root.querySelector('[data-dzial]'), s.id, showState);
  if (!c) return;
  if (!cards) animation(root.querySelector('[data-animacja]'), { steps: c.animation.steps, glossary: c.glossary, onEnd: () => { touch(s.id); showState(); } });
  // Obrazek porusza się raz, gdy pojawi się na ekranie. Dotknięcie odtwarza go jeszcze raz.
  const play = b => { b.classList.remove('gra'); void b.offsetWidth; b.classList.add('gra'); };
  const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); play(e.target); } }), { threshold: .6 });
  root.querySelectorAll('[data-scenka]').forEach(b => seen.observe(b));
  on(root, 'click', '[data-scenka]', b => { play(b); touch(s.id); showState(); });
  if (c.phrases) phrases(root.querySelector('.zwroty-dzialu'), c, s.id);
  if (own.length) exercises(root.querySelector('[data-cwiczenia]'), { pool: own, title: 'Ćwiczenia', here: s.id, onEnd: showState });
  on(root, 'click', '[data-powtorki]', b => { enqueue(c.id); b.textContent = 'Dodane do powtórek'; b.disabled = true; });
}

// Zwroty można odsłuchać i dodać do własnych fiszek, pojedynczo albo wszystkie naraz.
function phrases(root, c, sectionId) {
  const all = c.phrases.flatMap(g => g.items), find = path => { const [i, j] = path.split('.'); return c.phrases[i].items[j]; };
  const bare = t => t.replace(/\s*…/g, '').replace(/[?!.,]+$/, '').trim(), clean = t => t.replace(/[\s,]*…$/, '');
  const has = x => store.state.ownCards.some(o => o.en === clean(x.en));
  const show = () => {
    root.querySelectorAll('[data-zwrot]').forEach(b => { const x = find(b.dataset.zwrot), h = has(x); b.disabled = h; b.classList.toggle('jest', h); b.setAttribute('aria-label', h ? `Jest w fiszkach: ${x.en}` : `Dodaj do fiszek: ${x.en}`); b.title = h ? 'Jest w fiszkach' : 'Dodaj do fiszek'; });
    const left = all.filter(x => !has(x)).length, b = root.querySelector('[data-zwroty-wszystkie]');
    b.disabled = !left; b.textContent = left ? `Dodaj do fiszek: ${left === all.length ? 'wszystkie' : 'pozostałe'} (${left})` : 'Wszystkie są w fiszkach';
  };
  const add = list => {
    const cards = list.filter(x => !has(x)).map(x => ({ id: newId('own-'), set: `Zwroty ${sectionId}`, en: clean(x.en), pl: clean(x.pl), example: x.example, answers: [bare(x.en)] }));
    if (!cards.length) return;
    store.update(s => { for (const k of cards) { s.ownCards.push(k); s.reviews[k.id] = { box: 1, due: today() }; } });
    show();
    const ids = new Set(cards.map(k => k.id));
    toast(`Dodano do „Moich słówek”: ${cards.length}.`, { label: 'Cofnij', run() { store.update(s => { s.ownCards = s.ownCards.filter(k => !ids.has(k.id)); ids.forEach(i => delete s.reviews[i]); }); if (root.isConnected) show(); } });
  };
  on(root, 'click', '[data-zwrot-mow]', b => speak(find(b.dataset.zwrotMow).en.replace(/…/g, ' ')));
  on(root, 'click', '[data-zwrot]', b => add([find(b.dataset.zwrot)]));
  on(root, 'click', '[data-zwroty-wszystkie]', () => add(all));
  show();
}
