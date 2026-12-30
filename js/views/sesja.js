// Sesja fiszek: powtórki, dział albo własny zestaw.
import { store } from '../store.js';
import { section, cardsOf, cardsTitle } from '../data.js';
import { item, grade, preview, dueToday, pick, pickMix, isHard } from '../progress.js';
import { checkCard, cardAnswers } from '../check.js';
import { en } from '../translate.js';
import { speak, canSpeak } from '../speech.js';
import { bigFlower } from '../flowers.js';
import { esc, on, shuffle, days, result } from '../ui.js';

const GRADES = [['nie', 'Nie umiem'], ['prawie', 'Prawie'], ['umiem', 'Umiem']];

export default function (root, { params, query, focus, rerender }) {
  const source = params[0] ?? 'powtorki', n = query.get('n') === 'all' ? Infinity : Math.max(1, Math.floor(+query.get('n')) || 10), side = query.get('kier');
  const group = query.get('grupa'), hardOnly = query.get('nie') === '1', mix = source === 'mix' ? (query.get('dzialy') ?? '').split(',').filter(id => cardsOf(id).length) : [];
  const home = source === 'powtorki' ? '#/' : source === 'mix' ? `#/slowka/mix?dzialy=${mix.join(',')}` : `#/slowka/${source}${group ? '?grupa=' + encodeURIComponent(group) : ''}`;
  const wanted = c => !hardOnly || isHard(c.id);
  const pool = source === 'moje' ? store.state.ownCards.filter(c => !query.get('zestaw') || c.set === query.get('zestaw')) : cardsOf(source).filter(c => !query.get('grupa') || c.group === query.get('grupa'));
  const chosen = source === 'mix' ? pickMix(mix.map(id => cardsOf(id).filter(wanted)), n) : pick(pool.filter(wanted), n);
  const ids = source === 'powtorki' ? dueToday().ids : shuffle(chosen).map(c => c.id);
  const queue = ids.map(item).filter(Boolean);
  const title = source === 'powtorki' ? 'Powtórki' : source === 'moje' ? 'Moje słówka' : source === 'mix' ? (mix.length === 1 ? cardsTitle(section(mix[0])) : 'Mix działów') : query.get('grupa') || `${source} ${cardsTitle(section(source))}`;
  // Mix: po równo obu kierunków w losowej kolejności, ustalone raz na sesję.
  const polishFirst = side === 'mix' ? shuffle(queue.map((_, i) => i % 2 === 0)) : queue.map(() => side === 'pl');
  let at = 0, known = 0, open = false, best = null;

  if (!queue.length && hardOnly) {
    root.innerHTML = `<div class="ekran koniec">${bigFlower()}<h1>Nic tu nie zostało</h1><p>Nie masz tu teraz słówek z oceną „Nie umiem”.</p><a class="guzik glowny" href="${esc(home)}">Wróć do wyboru</a></div>`;
    return;
  }
  if (!queue.length) {
    root.innerHTML = `<div class="ekran koniec">${bigFlower()}<h1>Nic tu nie czeka</h1><p>Na dziś nie ma więcej kart. Możesz zacząć nowe słówka albo po prostu odpocząć.</p><a class="guzik glowny" href="#/slowka">Zobacz słówka</a></div>`;
    return;
  }
  focus(home);

  const mode = it => {
    const m = query.get('tryb') ?? 'karta';
    if (it.kind !== 'card' || !['wpisz', 'luka', 'sluch'].includes(m)) return 'karta';
    return (m === 'luka' && !it.card.gap) || (m === 'sluch' && !canSpeak) ? 'wpisz' : m;
  };
  const listen = t => canSpeak ? `<button type="button" class="guzik" data-mow="${esc(t)}">Posłuchaj</button>` : '';
  const grades = id => `<div class="oceny">${GRADES.map(([g, label], i) => { const p = preview(id, g); return `<button type="button" class="guzik ${g === (best ?? 'umiem') ? 'glowny' : ''}" data-ocena="${g}" aria-keyshortcuts="${i + 1}">${label}<small>${p.days ? days(p.days) : g === 'umiem' && isHard(id) ? 'znika z trudnych' : 'bez zmian'}</small></button>`; }).join('')}</div>`;

  function faces(it) {
    if (it.kind === 'card') {
      const pl = polishFirst[queue.indexOf(it)], c = it.card, ang = `<span class="slowo" lang="en">${esc(c.en)}</span>`, pol = `<span class="slowo">${esc(c.pl)}</span>`;
      const more = `${c.example ? `<p class="zdanie-en">${en(c.example, c)}</p>` : ''}${c.note ? `<p class="cichy">${esc(c.note)}</p>` : ''}`;
      return { front: pl ? pol : ang, back: (pl ? ang : pol) + more, say: c.say ?? c.en, sayEarly: !pl };
    }
    const span = (t, isEn) => `<span class="slowo" ${isEn ? 'lang="en"' : ''}>${esc(t)}</span>`;
    return { front: `<span class="cichy">${it.label}</span>${span(it.front, it.frontEn)}`, back: span(it.back, it.backEn) + (it.more ? `<p>${it.moreEn ? en(it.more) : esc(it.more)}</p>` : ''), say: it.backEn ? it.back : '' };
  }

  function show() {
    open = false; best = null;
    const it = queue[at];
    if (!it) return end();
    const m = mode(it), head = `<div><h1>${esc(title)}</h1><p class="cichy">Karta ${at + 1} z ${queue.length}</p></div>`;
    if (m === 'karta') {
      const f = faces(it);
      root.innerHTML = `<div class="ekran">${head}<div class="scena"><div class="fiszka"><div class="strona">${f.front}</div><div class="strona tyl" inert>${f.back}</div></div></div>
        <div class="pod-karta"><div data-akcje><button type="button" class="guzik glowny" data-odwroc style="width:100%" aria-keyshortcuts="Space">Pokaż odpowiedź</button></div><div class="rzad" style="justify-content:center" data-sluchaj>${f.sayEarly ? listen(f.say) : ''}</div></div></div>`;
      root.querySelector('[data-odwroc]').focus({ preventScroll: true });
      return;
    }
    const c = it.card, prompt = m === 'luka' ? `<p class="pytanie" lang="en">${esc(c.example.replace(c.gap, () => '_____'))}</p><p>${esc(c.pl)}</p>`
      : m === 'sluch' ? `<p class="pytanie">Zapisz, co słyszysz.</p><div class="rzad">${listen(c.say ?? c.en)}</div>` : `<p class="pytanie">${esc(c.pl)}</p>`;
    root.innerHTML = `<div class="ekran">${head}${prompt}<form class="formularz"><label>${c.forms && m !== 'luka' ? 'Trzy formy, po kolei' : 'Po angielsku'}<input class="pole" name="o" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false"><small role="alert" data-uwaga hidden>Najpierw wpisz odpowiedź.</small></label><div class="rzad"><button class="guzik glowny">Sprawdź</button><button type="button" class="guzik" data-niewiem>Nie pamiętam</button></div></form><div aria-live="polite" data-odzew></div></div>`;
    root.querySelector('input').focus({ preventScroll: true });
    if (m === 'sluch') speak(c.say ?? c.en);
  }

  function flip() {
    open = true;
    const it = queue[at], f = faces(it), [front, behind] = root.querySelectorAll('.strona');
    root.querySelector('.fiszka').classList.add('odwrocona'); front.inert = true; behind.inert = false;
    behind.setAttribute('tabindex', '-1');
    root.querySelector('[data-akcje]').innerHTML = grades(it.id);
    if (f.say) root.querySelector('[data-sluchaj]').innerHTML = listen(f.say);
    behind.focus({ preventScroll: true });
  }

  function answer(text) {
    if (open) return;
    const it = queue[at], c = it.card, m = mode(it), 
      // Trzy formy można rozdzielić spacją, przecinkiem, ukośnikiem albo myślnikiem.
      flat = t => c.forms ? t.split(/[\s,/–-]+/).filter(Boolean).join(' ') : t,
      r = checkCard(flat(text), m === 'luka' ? [c.gap, ...(c.gapAnswers ?? [])] : cardAnswers(c).map(flat));
    open = true; best = r.ok ? 'umiem' : r.close ? 'prawie' : 'nie';
    root.querySelectorAll('form input,form button').forEach(e => { e.disabled = true; });
    root.querySelector('[data-uwaga]').hidden = true;
    root.querySelector('[data-odzew]').innerHTML = `<div class="sekcja">${result(r.ok, r.ok ? 'Dobrze!' : r.article ? 'Prawie! Zwróć uwagę na a, the lub your.' : r.close ? 'Prawie! Sprawdź pisownię i końcówkę.' : 'Jeszcze nie.', `<p><strong lang="en">${esc(m === 'luka' ? c.gap : c.en)}</strong>: ${esc(c.pl)}</p>${c.example ? `<p class="zdanie-en">${en(c.example, c)}</p>` : ''}${c.note ? `<p>${esc(c.note)}</p>` : ''}`)}<p>Jak oceniasz to słówko?</p>${grades(it.id)}<div>${listen(c.say ?? c.en)}</div></div>`;
    root.querySelector('.oceny .glowny').focus();
  }

  function rate(g) {
    if (!open) return;
    grade(queue[at].id, g);
    if (g === 'umiem') known++;
    at++; show();
  }

  function end() {
    focus('');
    root.innerHTML = `<div class="ekran koniec">${bigFlower()}<h1>Zrobione!</h1><p>Umiesz: ${known} z ${queue.length}. ${known < queue.length ? 'Reszta wróci w powtórkach.' : 'Wszystko wróci jeszcze w powtórkach, żeby się utrwalić.'}</p><div class="rzad"><a class="guzik glowny" href="#/">Wróć na start</a><button type="button" class="guzik" data-jeszcze>Jeszcze jedna sesja</button></div></div>`;
    document.querySelector('#main').focus({ preventScroll: true }); scrollTo(0, 0);
  }

  on(root, 'click', '[data-odwroc]', flip);
  on(root, 'click', '.fiszka', (el, e) => { if (!open && !e.target.closest('.w')) flip(); });
  on(root, 'click', '[data-ocena]', b => rate(b.dataset.ocena));
  on(root, 'click', '[data-mow]', b => speak(b.dataset.mow));
  on(root, 'click', '[data-niewiem]', () => answer(''));
  on(root, 'click', '[data-jeszcze]', rerender);
  root.addEventListener('submit', e => { e.preventDefault(); const v = new FormData(e.target).get('o'); if (v?.trim()) return answer(v); if (!open) { root.querySelector('[data-uwaga]').hidden = false; root.querySelector('input').focus(); } });
  const keys = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest('input,textarea,.dymek,.belka,.w')) return;
    if (e.key === ' ' && !open && root.querySelector('[data-odwroc]')) { e.preventDefault(); flip(); }
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i >= 0 && open) { e.preventDefault(); rate(GRADES[i][0]); }
  };
  document.addEventListener('keydown', keys);
  show();
  return () => document.removeEventListener('keydown', keys);
}
