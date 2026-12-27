import { readFileSync } from 'node:fs';
import { f } from './lib.mjs';
const mix = (h, k, to = k > 0 ? 255 : 0) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - Math.abs(k)) + to * Math.abs(k)).toString(16).padStart(2, '0')).join('');
const tiny = readFileSync(new URL('./rain/tiny.txt', import.meta.url), 'utf8'), ground = readFileSync(new URL('./rain/ground.txt', import.meta.url), 'utf8');

// An open umbrella from above: eight wet panels, lit from the upper left.
let seed = 5; const rnd = (a, b) => a + (seed = (seed * 16807) % 2147483647) / 2147483647 * (b - a);
function top(col, edge) {
  const P = (r, a) => `${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`; let s = '';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + .2, b = a + Math.PI / 4, m = (a + b) / 2, lit = Math.cos(m + 2.2), c = mix(col, lit * .26 - .06), d = mix(col, lit * .2 - .3);
    s += `<path d="M0 0L${P(46, a)}Q${P(38.5, m)} ${P(46, b)}Z" fill="${c}"/><path d="M${P(27, a)}L${P(46, a)}Q${P(38.5, m)} ${P(46, b)}L${P(27, b)}Q${P(24, m)} ${P(27, a)}Z" fill="${d}" opacity=".34"/>`;
    if (edge) s += `<path d="M${P(44, a)}Q${P(36.8, m)} ${P(44, b)}" stroke="${edge}" stroke-width="2.4" fill="none"/>`;
    s += `<path d="M0 0L${P(46, a)}" stroke="${mix(col, -.5)}" stroke-width=".9"/><circle cx="${P(46.4, a).split(' ')[0]}" cy="${P(46.4, a).split(' ')[1]}" r="1.5" fill="#e8eeec"/>`;
  }
  s += `<path d="M${P(33, 3.3)}Q${P(35, 3.75)} ${P(33, 4.2)}M${P(18, 3.4)}Q${P(19, 3.8)} ${P(18, 4.2)}" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/>`;
  for (let i = 0; i < 15; i++) { const [x, y] = P(rnd(7, 37), rnd(0, 6.28)).split(' '), r = rnd(.7, 1.7); s += `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="#fff" opacity=".55"/><circle cx="${f(+x + r * .3)}" cy="${f(+y + r * .35)}" r="${f(r * .6)}" fill="${mix(col, -.4)}" opacity=".5"/>`; }
  return `<svg class="u" viewBox="-50 -50 100 100" aria-hidden="true">${s}<circle r="3.4" fill="#dfe5e2"/><circle r="1.8" fill="#5b6668"/></svg>`;
}
const u1 = top('#1b2529'), u2 = top('#a3183a', '#e2ad45'), u3 = top('#d28a1d'), u4 = top('#1e6d74', '#cfe3df'), u5 = top('#e9e4d4', '#a3183a'), u6 = top('#2f6b3f');

// Finger drawings on misted glass.
const draw = (d, drips = '') => `<svg viewBox="0 0 96 84" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}" stroke-width="5.4"/><path d="${drips}" stroke-width="2.2"/></svg>`;
const dKuda = draw('M10 44C14 18 32 9 49 9S83 19 87 44C80 37 72 37 66 44C60 36 54 36 49 43C43 36 36 36 31 44C25 37 17 37 10 44M49 43V68C49 78 36 78 36 69M49 9V4', 'M10 46v11M87 46v7M66 46v5');
const dWalk = draw('M5 33L27 12H69L91 33ZM17 34V66M48 34V66M79 34V66M10 77h6M27 77h6M44 77h6M61 77h6M78 77h6', 'M6 35v11M90 35v7M48 12V5M38 9l-1-5M58 9l1-5');
const dKaapi = draw('M31 30L35 68Q48 73 61 68L65 30M31 30Q48 36 65 30M31 30Q48 24 65 30M22 74Q48 84 74 74M41 19C36 14 46 10 41 3M55 19C50 14 60 10 55 3', 'M33 42Q48 47 63 42');
const dTrain = draw('M25 58V22C25 10 71 10 71 22V58C71 63 25 63 25 58ZM33 24H63V38H33ZM35 50h.1M61 50h.1M34 64L24 78M62 64L72 78M29 71H67', 'M25 60v9');
export default { tiny, ground, u1, u2, u3, u4, u5, u6, dKuda, dWalk, dKaapi, dTrain };
