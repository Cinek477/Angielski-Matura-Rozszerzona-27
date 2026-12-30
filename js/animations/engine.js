// Animacja krok po kroku: transform, build, timeline oraz rodziny słów.
// To samo id tokenu w kolejnych krokach oznacza to samo słowo, więc wiadomo, co przesunąć.
import { esc, calm, on } from '../ui.js';
import { en } from '../translate.js';

const LABELS = { subject: 'osoba', auxiliary: 'posiłkowy', verb: 'czasownik', trigger: 'sygnał', rest: 'reszta', prefix: 'przedrostek', stem: 'rdzeń', suffix: 'końcówka' };

export function animation(root, { steps, joined = false, glossary, onEnd }) {
  let at = 0;
  const axis = steps.some(s => s.timeline);
  root.innerHTML = `<section class="plansza" aria-label="Animacja krok po kroku" tabindex="-1">
    <div class="zdanie ${joined ? 'sklejone' : ''}"></div>
    ${axis ? '<div class="os" aria-hidden="true"><div class="teraz"><span>teraz</span></div></div>' : ''}
    <p class="objasnienie" aria-live="polite"></p>
    <div class="rzad"><button type="button" class="guzik" data-krok="-1">Wstecz</button><button type="button" class="guzik glowny" data-krok="1"></button><span class="kroki"></span></div></section>`;
  const line = root.querySelector('.zdanie'), os = root.querySelector('.os'), [prev, next] = root.querySelectorAll('[data-krok]');

  function show() {
    const s = steps[at], before = {};
    line.querySelectorAll('.klocek').forEach(e => { before[e.dataset.id] = e.getBoundingClientRect(); });
    line.innerHTML = s.tokens.map(t => `<span class="klocek r-${esc(t.role)} ${t.wrong ? 'blad' : ''}" data-id="${esc(t.id)}"><span lang="en">${joined ? esc(t.text) : en(t.text, { glossary })}</span><small>${t.wrong ? 'błąd' : LABELS[t.role] ?? ''}</small></span>`).join('');
    if (!calm() && Object.keys(before).length) line.querySelectorAll('.klocek').forEach(e => {
      const a = before[e.dataset.id], b = e.getBoundingClientRect();
      e.animate(a ? [{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3,.9,.3,1)' });
    });
    if (os) axisStep(s.timeline ?? {});
    root.querySelector('.objasnienie').textContent = s.caption;
    root.querySelector('.kroki').textContent = `${at + 1} z ${steps.length}`;
    prev.disabled = at === 0;
    next.textContent = at === steps.length - 1 ? 'Od początku' : 'Dalej';
    if (at === steps.length - 1) onEnd?.();
  }

  // Elementy osi zostają w DOM, więc zmiana kroku płynnie je przesuwa.
  function sync(cls, count) {
    const have = [...os.querySelectorAll('.' + cls)];
    while (have.length < count) { const e = document.createElement('div'); e.className = cls; os.append(e); have.push(e); }
    have.slice(count).forEach(e => e.remove());
    return have.slice(0, count);
  }
  function axisStep({ points = [], spans = [] }) {
    sync('odcinek', spans.length).forEach((e, i) => { e.style.left = spans[i].from + '%'; e.style.width = spans[i].to - spans[i].from + '%'; });
    sync('kropka', points.length).forEach((e, i) => { e.style.left = points[i].at + '%'; });
    sync('podpis', points.length).forEach((e, i) => { e.style.left = points[i].at + '%'; e.textContent = points[i].label; e.classList.toggle('nizej', i % 2 === 1); });
  }

  const move = d => { at = (at + d + steps.length) % steps.length; show(); };
  on(root, 'click', '[data-krok]', b => move(+b.dataset.krok));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && at < steps.length - 1) { e.preventDefault(); move(1); }
    if (e.key === 'ArrowLeft' && at > 0) { e.preventDefault(); move(-1); }
  });
  show();
}
