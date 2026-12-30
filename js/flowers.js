import { calm } from './ui.js';
// Kwiaty, ikony stanu i drzewko ze startu.
const petal = 'M0 0C-9-3-10-14-4-17Q0-13 4-17C10-14 9-3 0 0Z';
export function bloom(a = '#f2b3c3', b = '#f8cdd8', mid = '#a63a5b') {
  return [0, 72, 144, 216, 288].map((k, i) => `<g transform="rotate(${k})"><path class="rozkwit" style="--i:${i}" d="${petal}" fill="${i % 2 ? a : b}"/></g>`).join('')
    + [36, 108, 180, 252, 324].map(k => `<g transform="rotate(${k})" stroke="${mid}"><path d="M0-3V-8"/><circle cy="-8.5" r=".9" fill="${mid}"/></g>`).join('')
    + `<circle r="3" fill="${mid}"/>`;
}
const bud = '<path d="M0 8C-10 4-8-8-2-12Q0-9 2-12C8-8 10 4 0 8Z" fill="#f2b3c3"/><path d="M0 8C-4 2-3-6 0-10 3-6 4 2 0 8Z" fill="#f8cdd8"/><path d="M-7 4Q0 13 7 4L0 10Z" fill="#8fb39c" stroke="#8fb39c" stroke-width="2" stroke-linejoin="round"/>';
const green = '<path d="M0 6C-6 3-5-5 0-8 5-5 6 3 0 6Z" fill="#8fb39c"/>';
const flower = state => state === 2 ? bloom() : state === 1 ? bud : green;

export const stateIcon = state => `<svg viewBox="-19 -19 38 38" aria-hidden="true">${flower(state)}</svg>`;
export const bigFlower = () => '<svg class="duzy-kwiat rosnie" viewBox="-20 -20 40 40" aria-hidden="true">' + bloom() + '</svg>';

/* Drzewko rośnie płynnie. Wygląd zależy tylko od:
   g         0-1, cała wiedza: od kiełka do dorosłego drzewa,
   sections  14 liczb 0-1, po jednej na dział słownictwa: gałązka, pąk, kwiaty,
   grammar   0, 1 lub 2 dla działów gramatyki: trawa i kwiatki pod drzewkiem. */
const BASE = [200, 298];
const limbs = [
  { d: [[200, 298], [205, 256], [189, 230], [198, 178]], w: 13 },
  { d: [[197, 212], [172, 182], [132, 178], [100, 147]], w: 7, from: .04 },
  { d: [[198, 206], [228, 176], [266, 172], [298, 147]], w: 7, from: .08 },
  { d: [[198, 185], [195, 150], [205, 116], [201, 88]], w: 9, from: .02 }
];
// Czubek gałązki i miejsce, z którego wyrasta, w dorosłym drzewie. Kolejność działów 1.1-1.14.
const tips = [[150,122,152,181],[264,120,246,174],[200,36,201,90],[76,108,100,147],[332,112,298,147],[146,58,199,128],[240,62,202,108],[112,84,126,161],[292,88,280,160],[174,90,198,152],[230,104,198,152],[56,150,104,150],[346,158,298,147],[108,200,146,178]];
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const curve = (p, t) => [0, 1].map(k => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
const nearest = (p, x, y) => { let best = 0, far = 1e9; for (let i = 0; i <= 40; i++) { const [a, b] = curve(p, i / 40), d = Math.hypot(a - x, b - y); if (d < far) { far = d; best = i / 40; } } return best; };
const twigs = tips.map(([x, y, sx, sy], i) => {
  const limb = [1, 2, 3].map(l => { const u = nearest(limbs[l].d, sx, sy), [a, b] = curve(limbs[l].d, u); return { l, u, far: Math.hypot(a - sx, b - sy) }; }).sort((a, b) => a.far - b.far)[0];
  return { ...limb, dx: x - sx, dy: y - sy, from: .04 + (i * 5 % 14) * .02 };
});
const roots = limbs.map((l, i) => i ? nearest(limbs[0].d, ...l.d[0]) : 0);
const n1 = v => +v.toFixed(1), at = (x, y, k, r = 0) => `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${+k.toFixed(3)})"`;
const leafShape = 'M0 0C5-8 16-8 23 0 16 7 5 7 0 0Z', leafColours = ['#8fb39c', '#7da08a', '#9dbfa9'];
const flowerHead = bloom().replace(/ class="rozkwit" style="--i:\d"/g, '');

// Ile miejsca zajmuje rysunek: kiełek niskie pole, drzewo z konarami pełne.
const frame = ({ g, sections }) => {
  const size = lerp(.36, 1, smooth(0, 1, g) * .5 + g * .5), zoom = lerp(.5, 1, (size - .36) / .64), grown = Math.max(smooth(0, .12, g), Math.min(1, Math.max(0, ...sections) * 12));
  return { size, zoom, wide: 350 * zoom, high: lerp(84, 306 * zoom, grown) };
};
export function treeArt({ g, sections, grammar }) {
  const { size, wide: boxWide, high } = frame({ g, sections });
  const used = [0, 0, 0, 0]; twigs.forEach((t, i) => { if (sections[i] > 0) used[t.l] = Math.max(used[t.l], Math.min(1, sections[i] * 12)); });
  let wood = '', leaves = '', heads = '', grass = '';
  const leaf = (x, y, r, k, c) => { if (k > .03) leaves += `<path ${at(x, y, k, r)} d="${leafShape}" fill="${leafColours[c % 3]}"/>`; };
  const line = (p, w) => { wood += `<path d="M${p[0].map(n1)}C${p.slice(1).map(q => q.map(n1).join(' ')).join(' ')}" stroke-width="${n1(w)}"/>`; };

  const grown = limbs.map(l => l.d.map(([x, y]) => [BASE[0] + (x - BASE[0]) * size, BASE[1] + (y - BASE[1]) * size]));
  line(grown[0], 13 * lerp(.34, 1, g));
  const drawn = limbs.map((l, i) => {
    if (!i) return grown[0];
    const k = Math.max(smooth(l.from, .36, g), used[i] * .95), start = curve(grown[0], roots[i]), o = grown[i][0];
    const p = grown[i].map(q => [start[0] + (q[0] - o[0]) * k, start[1] + (q[1] - o[1]) * k]);
    if (k > .02) line(p, l.w * lerp(.4, 1, g) * Math.min(1, k * 2.5));
    return Object.assign(p, { k });
  });
  // Dwa listki kiełka ustępują miejsca konarom.
  const top = curve(grown[0], 1), sprout = 1.15 * (1 - smooth(.1, .34, g));
  leaf(...top, -148, sprout, 0); leaf(...top, -32, sprout, 1);

  twigs.forEach((t, i) => {
    const p = sections[i] ?? 0, open = Math.max(smooth(t.from, t.from + .3, g), Math.min(1, p * 12)), limb = drawn[t.l];
    if (open < .02 || limb.k < .05) return;
    const full = Math.hypot(t.dx, t.dy), k = Math.max(size * lerp(.45, 1, Math.max(g, p)), 26 / full) * open;
    const [sx, sy] = curve(limb, t.u), x = sx + t.dx * k, y = sy + t.dy * k;
    const mx = (x + sx) / 2 + (y - sy) * .12, my = (y + sy) / 2 - (x - sx) * .12, a = Math.atan2(y - sy, x - sx) * 180 / Math.PI;
    wood += `<path d="M${n1(sx)} ${n1(sy)}Q${n1(mx)} ${n1(my)} ${n1(x)} ${n1(y)}" stroke-width="${n1(3.5 * lerp(.62, 1, g) * open)}"/>`;
    const lush = open * lerp(.7, 1.05, Math.max(g, p));
    leaf(mx, my, a - 48, lush, i); leaf(mx, my, a + 48, lush, i + 1);
    const extra = Math.max(smooth(.2, .6, g), smooth(.2, .7, p)) * .85, ex = lerp(mx, x, .55), ey = lerp(my, y, .55);
    leaf(ex, ey, a - 62, extra, i + 2); leaf(ex, ey, a + 62, extra, i);
    const put = (dx, dy, s, what) => { if (s > .04) heads += `<g ${at(x + dx, y + dy, s)}>${what}</g>`; };
    [[-22, 8, .7, .55], [20, 12, .62, .72], [3, -23, .66, .88]].forEach(([dx, dy, s, when]) => put(dx, dy, s * smooth(when - .12, when + .12, p), flowerHead));
    const bloomed = smooth(.28, .42, p);
    if (p <= 0) put(0, 0, lerp(.8, 1.1, g) * open, green);
    else { put(0, 0, lerp(.95, 1.3, Math.min(1, p * 3)) * (1 - bloomed), bud); put(0, 0, lerp(1, 1.3, p) * bloomed, flowerHead); }
  });

  // Gramatyka: źdźbło przy zaczętym dziale, kwiatek przy opanowanym.
  const wide = lerp(.52, 1, (size - .36) / .64);
  grammar.forEach((s, i) => {
    if (!s) return;
    const side = i % 2 ? 1 : -1, x = 200 + side * (18 + (i * 7 % 23) * 3.4) * wide, y = 298 - (1 - Math.abs(x - 200) / 110) * 5 + 4, h = (9 + i * 5 % 8) * Math.min(1, s), lean = side * 3;
    grass += `<path d="M${n1(x)} ${n1(y)}q0 ${n1(-h * .6)} ${lean} ${n1(-h)}" stroke="#8fb39c" stroke-width="2" fill="none" stroke-linecap="round"/><g ${at(x + lean, y - h, lerp(.24, .42, Math.max(0, s - 1)))}>${s > 1.4 ? flowerHead : bud}</g>`;
  });
  return `<svg class="drzewko" viewBox="${n1(200 - boxWide / 2)} ${n1(306 - high)} ${n1(boxWide)} ${n1(high)}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M${n1(200 - 88 * wide)} 301Q200 291 ${n1(200 + 88 * wide)} 301" stroke="#7da08a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g stroke="#b9a2a8" fill="none" stroke-linecap="round">${wood}</g>${grass}${leaves}${heads}</svg>`;
}

export const SEED = { g: 0, sections: Array(14).fill(0), grammar: Array(23).fill(0) };
export const stage = g => g < .1 ? 'Kiełek' : g < .3 ? 'Sadzonka' : g < .6 ? 'Młode drzewko' : g < .95 ? 'Rozłożyste drzewko' : 'Dorosłe drzewo';

// Płynne przejście między dwoma stanami. Nowe wywołanie zaczyna od tego, co widać.
export function growingTree(box, start) {
  let now = start, request = 0;
  // Pole od razu ma wysokość docelową, żeby strona nie skakała, gdy drzewko rośnie.
  const room = look => { const f = frame(look); box.className = 'drzewko-pole'; box.style.aspectRatio = `${n1(f.wide)} / ${n1(f.high)}`; };
  const draw = () => { box.innerHTML = treeArt(now); };
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i] ?? 0, t));
  room(start); draw();
  return (to, ms = 1800) => {
    cancelAnimationFrame(request); room(to);
    if (calm() || document.hidden) { now = to; draw(); return; }
    const from = { ...now, sections: SEED.sections.map((_, i) => now.sections[i] ?? 0), grammar: to.grammar.map((_, i) => now.grammar[i] ?? 0) };
    let t0;
    const tick = time => {
      if (!box.isConnected) return;
      t0 ??= time;
      const t = Math.min(1, (time - t0) / ms), e = t * t * (3 - 2 * t);
      now = t === 1 ? to : { g: lerp(from.g, to.g, e), sections: mix(from.sections, to.sections, e), grammar: mix(from.grammar, to.grammar, e) };
      draw();
      if (t < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
  };
}
