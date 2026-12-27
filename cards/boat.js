// Snake boat game. The pictures are small SVG drawings turned into sprites, the sounds are made in code: nothing to download.
const $ = s => document.querySelector(s), root = document.documentElement;
const { PI, sin, cos, min, max, abs, hypot, pow, floor, round, random } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), f = n => +n.toFixed(1);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

/* ---------- drawings ---------- */
const C = (x, y, r, c, e = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${e}/>`;
const turn = (x, y, a, cx, cy) => { a *= PI / 180; return `${f(cx + x * cos(a) - y * sin(a))} ${f(cy + x * sin(a) + y * cos(a))}`; };
const leaf = (x, y, l, w, a, c1, c2) => { const p = (u, v) => turn(u, v, a, x, y); return `<path d="M${p(0, 0)}C${p(-w, -l * .3)} ${p(-w * .7, -l * .75)} ${p(0, -l)}Z" fill="${c1}"/><path d="M${p(0, 0)}C${p(w, -l * .3)} ${p(w * .7, -l * .75)} ${p(0, -l)}Z" fill="${c2}"/>`; };
const flower = (x, y, r, c) => range(6, i => C(x + cos(i * 1.047) * r * .62, y + sin(i * 1.047) * r * .62, r * .48, c)).join('') + C(x, y, r * .34, '#ffd34d');
const PALM = range(9, i => leaf(7, 10, 50, 10, i * 40, '#0b2a1a', '#0b2a1a')).join('').replace(/^/, '<g opacity=".2">') + '</g>' + range(9, i => leaf(0, 0, 50, 10, i * 40, i % 2 ? '#1f8f4a' : '#2aa556', i % 2 ? '#177a3d' : '#1f8f4a') + `<path d="${range(5, k => { const d = (k + 1) * 8.6, w = 5 - k * .5; return `M${turn(-w, -d, i * 40, 0, 0)}L${turn(0, 4 - d, i * 40, 0, 0)}L${turn(w, -d, i * 40, 0, 0)}`; }).join('')}" stroke="#12692f" fill="none" opacity=".55"/>`).join('') + C(-4, 3, 5, '#c98a3a') + C(4, 2, 5, '#b87a2e') + C(0, -4, 4.6, '#d79a48');
const ROOF = '<path d="M-44-22H56V46H-44Z" fill="#0b2a1a" opacity=".2"/><path d="M-50-34L-22 0H22L50-34Z" fill="#c04d2b"/><path d="M-50 34L-22 0H22L50 34Z" fill="#e8744b"/><path d="M-50-34L-22 0L-50 34ZM50-34L22 0L50 34Z" fill="#a83f22"/><path d="M-22 0H22" stroke="#f3a27f" stroke-width="4" stroke-linecap="round"/><path d="M-38 24H38M-32 14H32" stroke="#c04d2b" stroke-width="2"/>';
const LOTUS = '<g transform="rotate(20)"><path d="M0 0L14.100-5A15 15 0 1 0 14.100 5Z" fill="#2f9e5b"/><path d="M0 0H-12M0 0L-7 9M0 0L-7-9" stroke="#7fd08f" stroke-width="1.500"/></g><g transform="translate(21 20) rotate(200)"><path d="M0 0L9.400-3.400A10 10 0 1 0 9.400 3.400Z" fill="#38ab66"/></g>' + range(8, i => leaf(-2, -2, 12, 4.500, i * 45 + 10, '#ff8fb8', '#f0679e')).join('') + C(-2, -2, 3.600, '#ffd34d');
const DUCK = '<path d="M-24 12q10 5 22 5t24-5" stroke="#fff" stroke-width="2.500" fill="none" opacity=".7"/><path d="M-22 0Q-26-10-16-8Q-4-14 6-8Q18-4 14 6Q6 13-8 12Q-20 11-22 0Z" fill="#a8713f"/><path d="M-14-2Q-4-8 6-1Q0 7-10 6Z" fill="#7d4f28"/><path d="M6-6Q8-22 17-22Q26-21 24-12Q21-4 13 1Z" fill="#c99058"/><path d="M24-17l11 3-11 4Z" fill="#ff9d1f"/><circle cx="19" cy="-16" r="2" fill="#1b1310"/>';
const JETTY = '<path d="M0 8H92V40H0Z" fill="#0a4a66" opacity=".25"/>' + range(8, i => `<rect x="${i * 11}" width="10" height="30" rx="1.500" fill="${i % 2 ? '#c48a52' : '#b57b45'}"/>`).join('');
const SKIN = ['#a5673f', '#8d5432', '#bf8453', '#9a5c37'];
function person({ k, skin, top, hair = '#1d120e', trim, wave, tash, specs, jas, gar, gold, cam, pot, book }) {
  const bun = k === 'bun';
  let h = wave ? `<path d="M14 8Q27 4 30-16" stroke="${top}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M29-10L31-19" stroke="${skin}" stroke-width="6.500" stroke-linecap="round"/>${C(31.500, -22, 5, skin)}` : '';
  if (bun) h += C(0, -31, 7, hair);
  if (k === 'long') h += `<path d="M-14-14Q-19 8-13 20H13Q19 8 14-14Z" fill="${hair}"/>`;
  h += `<path d="M-18 26V10Q-17 0-7-1H7Q17 0 18 10V26Q0 31-18 26Z" fill="${top}"/>`;
  if (trim) h += k === 'man' ? `<path d="M0 0V28" stroke="${trim}" stroke-width="2.500"/>` : `<path d="M9-1Q14 0 17 6L-6 29Q-13 29-18 26V21Z" fill="${trim}"/>`;
  h += `<path d="M-5-6H5V1Q0 6-5 1Z" fill="${skin}"/>${C(-13.500, -14, 3, skin)}${C(13.500, -14, 3, skin)}<path d="M-13-15Q-13-28 0-28T13-15Q13-1 0-1T-13-15Z" fill="${skin}"/>`;
  h += k === 'bald' ? `<path d="M-14-12Q-17-24-10-26Q-13-19-11.500-14ZM14-12Q17-24 10-26Q13-19 11.500-14Z" fill="${hair}"/>` : bun || k === 'long' ? `<path d="M-14.500-11Q-17-31 0-31T14.500-11Q12-20 0-26Q-12-20-14.500-11Z" fill="${hair}"/>` : `<path d="M-14.500-13Q-18-32 0-32Q18-32 14.500-13Q13-21 6-23Q-6-19-11-22Q-13-19-14.500-13Z" fill="${hair}"/>`;
  h += `<path d="M-8-13q3-3.600 6 0M2-13q3-3.600 6 0" stroke="#1d120e" stroke-width="2" fill="none" stroke-linecap="round"/>${C(-8.500, -8.500, 2.300, '#e0674a', 'opacity=".45"')}${C(8.500, -8.500, 2.300, '#e0674a', 'opacity=".45"')}<path d="M-5-7.500Q0-6 5-7.500Q4-2.500 0-2.500T-5-7.500Z" fill="#7c1f22"/>`;
  if (tash) h += `<path d="M-7-7.500Q-3.500-11.500 0-9.500Q3.500-11.500 7-7.500Q3-8 0-8.500Q-3-8-7-7.500Z" fill="${hair}"/>`;
  if (specs) h += '<g fill="none" stroke="#33404a" stroke-width="1.500"><circle cx="-5" cy="-13" r="4.800"/><circle cx="5" cy="-13" r="4.800"/></g>';
  if (jas) h += [-9, -4.500, 0, 4.500, 9].map(d => C(d, -28.500 + abs(d) * .42 - (bun ? 1 : -1), 2.700, '#fff')).join('');
  if (gar) h += range(11, i => C(cos(PI * i / 10) * 11, 2 + sin(PI * i / 10) * 17, 3.500, i % 3 ? '#e23b4e' : '#fff')).join('');
  if (gold) h += `<path d="M-7 1Q0 9 7 1" stroke="#ffc53d" stroke-width="2.600" fill="none"/>${C(-13.500, -9.500, 2, '#ffc53d')}${C(13.500, -9.500, 2, '#ffc53d')}`;
  if (cam) h += `<rect x="-9" y="8" width="18" height="13" rx="3" fill="#8a96a3"/><rect x="-4" y="5" width="8" height="4" fill="#8a96a3"/>${C(0, 14.500, 5, '#fff')}${C(0, 14.500, 3.500, '#2a6f9e')}`;
  if (pot) h += '<ellipse cy="13" rx="13" ry="4.500" fill="#fff6d6"/><path d="M-13 13Q-14 28 0 28T13 13Q0 20-13 13Z" fill="#d8a23a"/>';
  if (book) h += '<rect x="-9" y="8" width="19" height="16" rx="2" fill="#a3262e"/><path d="M-5 8V24M-1 13H7M-1 17H5" stroke="#ffd98a" stroke-width="1.500"/>';
  return h;
}
const FACES = {
  groom: { k: 'man', skin: SKIN[0], top: '#fff3d6', trim: '#d9a02c', tash: 1, gar: 1 },
  uncle: { k: 'bald', skin: SKIN[1], top: '#4c79d8', hair: '#b9b4ad', tash: 1 },
  kid: { k: 'man', skin: SKIN[2], top: '#ffb52e' },
  amma: { k: 'bun', skin: SKIN[2], top: '#c9366f', trim: '#ffb52e', jas: 1, gold: 1 },
  cook: { k: 'bald', skin: SKIN[0], top: '#2f9e8f', hair: '#2b1c15', pot: 1 },
  photo: { k: 'man', skin: SKIN[1], top: '#2d2f39', cam: 1 },
  granny: { k: 'bun', skin: SKIN[3], top: '#fff', trim: '#f3e2b8', hair: '#dcd9d3', specs: 1 },
  friend: { k: 'man', skin: SKIN[3], top: '#ff6b2c', specs: 1 },
  broker: { k: 'man', skin: SKIN[0], top: '#e9e4f7', hair: '#4b4540', tash: 1, book: 1 },
  bride: { k: 'long', skin: SKIN[2], top: '#d6284b', trim: '#ffc53d', jas: 1, gold: 1 },
  aunt: { k: 'bun', skin: SKIN[1], top: '#6a3fb5', trim: '#ff8fb8', jas: 1, gold: 1 },
  cousin: { k: 'man', skin: SKIN[3], top: '#4c79d8' },
};
const BOX = '-22 -40 60 70';
document.querySelectorAll('[data-face]').forEach(el => { el.innerHTML = `<svg viewBox="-22 -40 44 70" aria-hidden="true">${person(FACES[el.dataset.face])}</svg>`; });
let q = 4; const dice = () => (q = (q * 16807) % 2147483647) / 2147483647, PET = ['#ff8fb8', '#e23b4e', '#fff', '#ffb52e'];
const ARCH = '<path d="M-45-196H45V8H-45Z" fill="#c98f58"/><path d="M-31-196H31V8H-31Z" fill="#d6284b"/>' + range(35, i => [0, 1].map(() => flower(cos(PI * i / 34) * 92 + (dice() - .5) * 16, -100 - sin(PI * i / 34) * 92 + (dice() - .5) * 16, 6 + dice() * 4, PET[floor(dice() * 4)])).join('')).join('') + [-1, 1].map(s => range(11, i => flower(s * 92 + (dice() - .5) * 12, -96 + i * 9, 6 + dice() * 4, PET[floor(dice() * 4)])).join('')).join('');

/* ---------- sprites: each drawing becomes a bitmap at the size the screen needs ---------- */
const art = { palm: [PALM, '-54 -54 116 122'], roof: [ROOF, '-52 -36 110 84'], lotus: [LOTUS, '-20 -20 54 54'], duck: [DUCK, '-28 -26 66 48'], jetty: [JETTY, '0 0 92 40'], arch: [ARCH, '-108 -208 216 222'] };
for (const n in FACES) { art[n] = [person(FACES[n]), BOX]; art[n + 'Hi'] = [person({ ...FACES[n], wave: 1 }), BOX]; }
const pic = {};
const loaded = Promise.all(Object.entries(art).map(([n, [body, vb]]) => new Promise(done => {
  const [x, y, w, h] = vb.split(' ').map(Number), img = new Image();
  img.onload = () => { pic[n] = { img, x, y, w, h }; done(); };
  img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 4}" height="${h * 4}">${body}</svg>`);
})));
const bitmap = (w, h, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); draw(c.getContext('2d')); return c; };
function bake() {
  const k = scale * ratio;
  for (const n in pic) { const p = pic[n], z = k * (n === 'bride' ? 2.35 : n.endsWith('Hi') || n === 'groom' ? 1.3 : 1.1); p.c = bitmap(p.w * z, p.h * z, c => c.drawImage(p.img, 0, 0, p.w * z, p.h * z)); }
  const cw = max(1, round(16 * k)), ch = max(1, round(14 * k)), cell = bitmap(cw, ch, c => { c.scale(cw / 16, ch / 14); c.fillStyle = '#a9d14a'; c.fillRect(0, 0, 17, 15); c.strokeStyle = '#7fb02e'; c.lineWidth = 1.5; c.lineCap = 'round'; for (const [x, y] of [[3, 12], [11, 6], [11, 20], [3, -2]]) for (const d of [-2, 0, 2]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y - (d ? 6 : 8)); c.stroke(); } });
  paddy = bitmap(canvas.width, canvas.height + ch, c => { c.fillStyle = c.createPattern(cell, 'repeat'); c.fillRect(0, 0, canvas.width, canvas.height + ch); }); paddy.row = ch;
  waves = bitmap(290 * k, 600 * k, c => { c.scale(k, k); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; q = 11; for (let i = 0; i < 30; i++) { const x = 8 + dice() * 240, y = 8 + dice() * 584, w = 8 + dice() * 12; c.globalAlpha = .25 + dice() * .35; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.quadraticCurveTo(x + w * 1.5, y + 5, x + w * 2, y); c.stroke(); } });
}
const put = (n, x, y, s = 1, rot = 0, flip = 1) => { const p = pic[n]; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s * flip, s); g.drawImage(p.c, p.x, p.y, p.w, p.h); g.restore(); };

/* ---------- sounds ---------- */
export function sounds(ac, speaker) {
  const out = ac.createDynamicsCompressor(); out.threshold.value = -26; out.ratio.value = 6; out.attack.value = .002; out.release.value = .12; out.connect(speaker); // keeps busy moments from crackling
  const noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
  const env = (t, len, vol, attack = .004) => { const v = ac.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + attack); v.gain.exponentialRampToValueAtTime(.0008, t + len); v.connect(out); return v; };
  const tone = (t, type, from, to, len, vol, attack, via) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len); const v = env(t, len, vol, attack); via ? o.connect(via).connect(v) : o.connect(v); o.start(t); o.stop(t + len + .02); };
  const hiss = (t, from, to, len, vol, width = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = width; b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(b).connect(env(t, len, vol)); s.start(t, random() * .2, len + .02); };
  const pluck = (t, hz, vol = .16) => { tone(t, 'triangle', hz, hz, .5, vol); tone(t, 'sine', hz * 2, hz * 2, .25, vol * .35); };
  const me = {
    boom: (t, v = .5) => { tone(t, 'sine', 170, 75, .24, v); tone(t, 'triangle', 420, 190, .13, v * .7); hiss(t, 900, 300, .05, v * .8); },
    tak: (t, v = .3) => { tone(t, 'triangle', 460, 260, .07, v); hiss(t, 2600, 1700, .05, v * .9, 1.500); },
    splash: (t, v = .5) => hiss(t, 1500, 420, .22, v, .8),
    pluck,
    pick: t => { pluck(t, 659, .2); pluck(t + .09, 880, .22); pluck(t + .18, 1318, .18); },
    miss: t => { pluck(t, 440, .15); pluck(t + .14, 330, .15); },
    quack: (t, n = 3) => { for (let i = 0; i < n; i++) { const b = ac.createBiquadFilter(), u = t + i * .15 + random() * .03; b.type = 'bandpass'; b.frequency.value = 1150; b.Q.value = 2.2; tone(u, 'sawtooth', 390 + i * 25, 240, .12, .5, .01, b); } },
    finish: t => { for (let i = 0; i < 14; i++) me.tak(t + 1.1 * (1 - pow(1 - i / 14, 1.700)), .1 + i * .012); [523, 659, 784, 1047, 1318].forEach((h, i) => pluck(t + 1.15 + i * .1, h, .2)); for (const h of [523, 659, 784, 1047]) { tone(t + 1.7, 'triangle', h, h, 1.6, .1, .02); } me.boom(t + 1.15, .6); me.boom(t + 1.7, .7); },
  };
  return me;
}
// one bar of the rowing song: drum on the stroke, taps between, and a short tune in five notes
const TUNE = [523, 0, 587, 659, 784, 0, 659, 0, 880, 784, 659, 587, 659, 0, 0, 0, 784, 0, 880, 1047, 880, 784, 659, 0, 587, 659, 784, 659, 523, 0, 0, 0];
let ac, amp, snd, muted = false, step8 = 0;
function wake() {
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  if (!ac) { ac = new Ctx(); amp = ac.createGain(); amp.gain.value = muted ? 0 : .9; amp.connect(ac.destination); snd = sounds(ac, amp); }
  ac.resume();
}
const play = (n, ...a) => { if (snd && !muted && ac.state === 'running') snd[n](ac.currentTime + .01, ...a); };
function beat() { // called eight times for every two strokes, in step with the oars
  const i = step8++ % 32, hz = TUNE[i];
  if (i % 4 === 0) { play('boom', i % 8 ? .32 : .5); play('splash'); }
  else if (i % 2 === 0 || i % 8 === 7) play('tak', i % 8 === 7 ? .18 : .3);
  if (hz) play('pluck', hz, .17);
}
const mute = $('.sound');
mute.onclick = () => { muted = !muted; mute.setAttribute('aria-pressed', !muted); if (amp) amp.gain.value = muted ? 0 : .9; };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

/* ---------- the river ---------- */
const FAMILY = [
  ['uncle', 'Ammavan', 'I told you to leave at six.'], ['kid', 'Unni', 'Will there be ice cream?'], ['amma', 'Ammayi', 'Wait, my umbrella!'], ['cook', 'Cook', 'Slowly. The payasam!'],
  ['photo', 'Photographer', 'Nobody blink. Row and smile.'], ['granny', 'Ammachi', 'I rowed faster in 1962.'], ['friend', 'Best friend', 'I said “on the way”. I was in bed.'], ['broker', 'Marriage broker', 'I found her. Remember my fee.'],
];
const DUCKS = [['Ducks first.', 'This is Kuttanad, mone.'], ['Quack.', 'They were invited too.'], ['Ducks again.', 'They also do not signal.']];
const LONG = 5000, SEAT = 52, HALF = 134, SHORE = 42;
const mid = d => { const k = ease((LONG - 60 - d) / 500) * ease((d + 200) / 500); return k * (24 * sin(d / 210 + 1) + 9 * sin(d / 83)); };
const wide = d => HALF + 7 * sin(d / 140 + 2);
const scenery = []; q = 77;
for (let d = -700, i = 0; d < LONG + 40; d += 62 + dice() * 40, i++) for (const s of [-1, 1]) for (let far = 0; far < 5; far++) {
  if (far && dice() < .45) continue;
  const roof = dice() < .2; scenery.push({ n: roof ? 'roof' : 'palm', x: s * (HALF + (roof ? 82 : 60) + far * 118 + dice() * 26), d: d + dice() * 40 + far * 13, s: roof ? .72 : .9 + dice() * .25, r: roof ? 0 : dice() * 6 });
}
for (let d = 120; d < LONG - 300; d += 190 + dice() * 90) scenery.push({ n: 'lotus', x: (dice() < .5 ? -1 : 1) * (HALF - 36), d, s: .9 + dice() * .3, r: 0, flat: 1 });
scenery.sort((a, b) => b.d - a.d);

let G; // everything that changes during one race
const PATH = 4; // the boat follows the exact line its nose took, one point every 4 units
function reset() {
  G = { on: 'start', t: 0, d: 0, x: 0, aim: 0, v: 0, slow: 0, stroke: 0, len: 163, crew: ['groom'], trail: range(260, () => 0), done: 0, near: 0, bits: [], rings: [], flying: [], say: null, moved: false,
    wait: FAMILY.map(([n, who, line], i) => { const s = i % 2 ? 1 : -1, d = 560 + i * 545; return { n, who, line, s, d, x: mid(d) + s * (wide(d) - 34), state: 'wait' }; }),
    flocks: range(7, i => ({ d: 775 + i * 545, x: [34, -40, 52, -10, -52, 40, 0][i], sway: 14 + i * 4, birds: range(3 + (i % 2), k => ({ dx: (k % 2 ? 1 : -1) * (12 + k * 7), dd: (k - 1) * 19, s: .85 + (k % 3) * .08, face: k % 3 ? 1 : -1, fly: 0 })) })) };
}
const say = (who, line, x, d, life, from) => { G.say = { x, d, life, from }; $('.say b').textContent = who; $('.say span').textContent = line; bubbleW = 0; };
const at = back => { const i = back / PATH + (G.d / PATH) % 1, k = floor(i), a = G.trail[k] ?? G.trail.at(-1), b = G.trail[k + 1] ?? a; return a + (b - a) * (i - k); };
const seat = i => 58 + i * SEAT;

function update(dt) {
  G.t += dt; if (G.d > 500) hint(); if (G.on === 'start') { G.stroke = 0; return; }
  const n = G.crew.length - 1, left = LONG - G.d;
  // speed: steady, slower after a bump, gliding in at the end
  G.slow = max(0, G.slow - dt);
  const want = min(G.slow ? 52 : 142, max(0, left * 1.5));
  G.v += (want - G.v) * (1 - Math.exp(-dt * 3)); if (left < .6) G.v = 0;
  if (G.key) G.aim = clamp(G.aim + G.key * dt * 260, -HALF, HALF);
  if (window.boat.auto) steer();
  const target = left < 330 ? 0 : G.aim, edge = wide(G.d) - 32, limit = G.v * (1.15 - n * .045); // a longer boat turns more slowly
  G.x += clamp((target - G.x) * 6, -limit, limit) * dt;
  G.x = clamp(G.x, mid(G.d) - edge, mid(G.d) + edge);
  const before = floor(G.d / PATH); G.d += G.v * dt;
  for (let i = floor(G.d / PATH) - before; i > 0; i--) { G.trail.unshift(G.x); G.trail.length = 260; }
  G.trail[0] = G.x;
  G.len += (58 + n * SEAT + 105 - G.len) * (1 - Math.exp(-dt * 5));
  // oars, and the drum that goes with them
  const s0 = floor(G.stroke * 4); G.stroke += dt * clamp(G.v / 142) * 2; if (floor(G.stroke * 4) > s0 && G.on === 'play') beat();
  if (floor(G.stroke) > floor(G.stroke - dt * 2)) for (let i = 0; i <= n; i++) if (G.rings.length < 30) { const s = i % 2 ? 1 : -1; if (seat(i) > 58 || !n) G.rings.push({ x: at(seat(i)) + s * 54, d: G.d - seat(i) - 24, life: 1 }); }
  for (const w of G.wait) if (w.state === 'wait') {
    const dx = abs(w.x - G.x), dy = w.d - G.d;
    if (abs(dy) < 34 && dx < 112) { w.state = 'fly'; w.t = 0; G.done++; play('pick'); if (G.say?.from === w) G.say.life = min(G.say.life, 1.3); }
    else if (dy < -40) { w.state = 'missed'; play('miss'); say(w.who, 'Go. I will take the bus.', w.x, w.d, 1.6, w); }
    else if (dy < min(230, VW > 640 ? 230 : camY - 60 - 134 / scale) && !w.said) { w.said = 1; say(w.who, w.line, w.x, w.d, 3.4, w); }
  } else if (w.state === 'fly') { w.t += dt * 2; if (w.t >= 1) { w.state = 'in'; G.crew.push(w.n); } }
  for (const k of G.flocks) for (const b of k.birds) {
    const x = duckX(k, b);
    if (b.fly) { b.fly += dt; continue; }
    if (G.on === 'play' && abs(x - G.x) < 30 && abs(k.d + b.dd - G.d + 10) < 24) {
      for (const o of k.birds) { o.fly = .001; o.vx = (duckX(k, o) - G.x) * 3 + (random() - .5) * 90; for (let i = 0; i < 3; i++) G.bits.push({ x: duckX(k, o), d: k.d + o.dd, vx: (random() - .5) * 120, vd: random() * 90, c: '#d9a873', life: 1, feather: 1 }); }
      G.slow = 1.1; G.v *= .4; play('quack'); say(...DUCKS[(G.bumps = (G.bumps ?? -1) + 1) % 3], x, k.d + 10, 1.9);
    }
  }
  for (const b of G.bits) { b.life -= dt * (b.feather ? 1 : .28); b.x += b.vx * dt; b.d += b.vd * dt; b.vd -= (b.feather ? 60 : 150) * dt; if (!b.feather) { b.vd = max(b.vd, -70); b.vx *= .985; } }
  G.bits = G.bits.filter(b => b.life > 0); for (const r of G.rings) r.life -= dt * 1.7; G.rings = G.rings.filter(r => r.life > 0);
  if (G.say) { G.say.life -= dt; if (G.say.life <= 0) G.say = null; }
  if (G.on === 'play' && left < 6) arrive();
}
const duckX = (k, b) => mid(k.d) + k.x + b.dx + sin(G.t * .8 + k.d) * k.sway * .5 + (b.vx || 0) * b.fly;
function steer() { // plays the race by itself, for checks
  const w = G.wait.find(w => w.state === 'wait' && w.d > G.d - 10), k = G.flocks.find(k => k.d > G.d - 30 && !k.birds[0].fly);
  if (k && (!w || k.d < w.d)) { const c = mid(k.d) + k.x; G.aim = c > mid(k.d) ? c - 92 : c + 92; } else G.aim = w ? w.x - w.s * 62 : 0;
}
function arrive() {
  G.on = 'end'; const n = G.done, short = 8 - n;
  $('.score').textContent = `${n} of 8 on board. Arjun made it.` + (short ? ` The ${short === 1 ? 'last one is' : `other ${short} are`} coming by bus.` : '');
  $('[name="Boat race"]').value = `I rowed ${n} of 8 family members to the wedding`; $('.brag').hidden = false; $('.brag b').textContent = `${n} of 8`;
  say('Meera', 'You are late.', 58, LONG + SHORE - 6, 1e9); play('finish');
  if (!calm) for (let i = 0; i < 110; i++) G.bits.push({ x: (random() - .5) * min(VW, 620), d: LONG + 60 + random() * 260, vx: (random() - .5) * 60, vd: random() * 60, c: ['#ff6b2c', '#ffc53d', '#fff', '#e23b4e', '#ff8fb8'][i % 5], life: 1 + random() * .5, r: random() * 6 });
  root.dataset.view = 'end'; measure(); $('.arrive .who').focus({ preventScroll: true });
}

/* ---------- drawing ---------- */
const canvas = $('canvas'), g = canvas.getContext('2d', { alpha: false }), bubble = $('.say');
let W = 1, H = 1, VW = 390, VH = 844, scale = 1, ratio = min(devicePixelRatio || 1, 2), paddy, waves, bubbleW = 0, camX = 0, camY = 300, goalX = 0, goalY = 300, sea;
function measure() {
  W = innerWidth; H = innerHeight; scale = clamp(min(W / 390, H / 760), .5, 1.5); VW = W / scale; VH = H / scale;
  if (canvas.width !== round(W * ratio) || canvas.height !== round(H * ratio) || !waves) { canvas.width = round(W * ratio); canvas.height = round(H * ratio); if (pic.palm) bake(); }
  const view = root.dataset.view, el = $(view === 'end' ? '.arrive' : '.intro'), top = el.offsetTop, right = el.offsetLeft + el.offsetWidth, side = view !== 'play' && right <= W * .62; // layout position, so a panel still sliding in counts where it will land
  goalX = side ? (right + W) / 2 / scale : VW / 2;
  goalY = view === 'start' ? (side ? VH * .3 : (top + el.offsetHeight) / scale + 34) : view === 'end' ? (side ? VH * .62 : min(292, top / scale - 92)) : VH * .4;
}
const line = (pts, w, c, a = 1) => { g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); g.globalAlpha = 1; };
const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function hull() {
  const n = 46, L = G.len, pts = range(n + 1, i => { const b = i / n * L; return [at(b), b]; });
  const nrm = pts.map((_, i) => { const a = pts[max(0, i - 1)], b = pts[min(n, i + 1)], h = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / h, (b[0] - a[0]) / h]; });
  const w = b => min(1, pow(b / 46, .62)) * min(1, pow((L - b) / 80, .75)) + .07;
  const shape = (size, c, dx = 0, dy = 0, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); for (const s of [1, -1]) for (let j = 0; j <= n; j++) { const i = s > 0 ? j : n - j, k = size * w(pts[i][1]) * s; g.lineTo(pts[i][0] + nrm[i][0] * k + dx, pts[i][1] + nrm[i][1] * k + dy); } g.closePath(); g.fill(); g.globalAlpha = 1; };
  shape(32, '#fff', 0, 4, .32); shape(27, '#0a4a66', 6, 9, .35); shape(23, '#24130d'); shape(19.5, '#b0743f'); shape(16.5, '#4a2a1a');
  for (const [i, r] of [[0, 6], [n, 7], [n - 3, 4.5], [n - 6, 4.5]]) { dot(pts[i][0], pts[i][1], r, '#ffc53d'); dot(pts[i][0], pts[i][1], r * .5, '#c98a1a'); }
}
function crew() {
  const n = G.crew.length, a = G.stroke * PI * 2, sweep = 13 * sin(a);
  const oar = (x, y, s) => { const e = y + 18 + sweep; line([[x + s * 10, y + 10], [x + s * 46, e]], 4.5, '#d9a464'); g.fillStyle = '#ff6b2c'; g.beginPath(); g.moveTo(x + s * 42, e - 2); g.lineTo(x + s * 57, e - 1); g.quadraticCurveTo(x + s * 63, e + 5, x + s * 57, e + 10); g.lineTo(x + s * 43, e + 7); g.fill(); };
  for (let i = 0; i < n; i++) { const x = at(seat(i)), y = seat(i); if (n === 1) { oar(x, y, -1); oar(x, y, 1); } else if (i) oar(x, y, i % 2 ? 1 : -1); }
  for (let i = 0; i < n; i++) put(G.crew[i], at(seat(i)), seat(i) + (calm ? 0 : 1.6 * sin(a + .6)), i ? .98 : 1.12);
}
function draw() {
  const k = scale * ratio, Y = d => G.d - d; // Y: distance along the river to screen, measured from the boat's nose
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(paddy, 0, round((G.d + camY) * k) % paddy.row - paddy.row);
  g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round';
  const top = G.d + camY + 70, low = floor((G.d + camY - VH - 70) / 24) * 24;
  g.translate(camX, camY);
  // the river is cut into the field; the wedding bank closes it at the end
  const shore = Y(LONG + SHORE), end = min(top, LONG + SHORE), closed = top > LONG + SHORE, sides = [-1, 1].map(s => { const e = []; for (let d = low; d < end; d += 24) e.push([mid(d) + s * wide(d), Y(d)]); e.push([mid(end) + s * wide(end), Y(end)]); return e; });
  if (!sea) { sea = g.createLinearGradient(-140, 0, 140, 0); sea.addColorStop(0, '#2fb0dc'); sea.addColorStop(.5, '#55c9ea'); sea.addColorStop(1, '#2fb0dc'); }
  const w = wide(LONG) + 6, cap = closed ? range(13, i => { const u = i / 6 - 1; return [u * w, shore + 9 * (1 - u * u) - 4]; }) : [];
  g.fillStyle = sea; g.beginPath(); for (const p of [...sides[0], ...cap, ...sides[1].slice().reverse()]) g.lineTo(p[0], p[1]); g.fill();
  const flow = ((G.d + G.t * 9) % 600 + 600) % 600, roof = closed ? shore + 10 : -camY; for (let y = flow - 1200; y < VH; y += 600) { const a = max(0, roof - y), h = min(600, VH - camY - y) - a; if (h > 1) g.drawImage(waves, 0, a / 600 * waves.height, waves.width, h / 600 * waves.height, -145, y + a, 290, h); }
  for (const e of closed ? [...sides, cap] : sides) { line(e, 15, '#fff', .45); line(e, 10, '#b97f48'); line(e, 3.5, '#d6a268'); }
  for (const o of scenery) if (o.d < top && o.d > low && !(o.d > LONG - 30 && abs(o.x) < 210)) put(o.n, o.x + mid(o.d), Y(o.d), o.s, o.r + (calm || o.flat || o.n === 'roof' ? 0 : sin(G.t * .9 + o.d) * .03));
  for (const r of G.rings) { g.globalAlpha = r.life * .7; g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(r.x, Y(r.d), 5 + (1 - r.life) * 14, 3 + (1 - r.life) * 7, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
  for (const w of G.wait) if (w.d < top && w.d > low) { put('jetty', w.x + w.s * 44, Y(w.d) + 10, 1, 0, -w.s); if (w.state === 'wait' || w.state === 'missed') put(w.n + 'Hi', w.x, Y(w.d) - (calm ? 0 : abs(sin(G.t * 4 + w.d)) * 5), 1.15, 0, w.s); }
  if (shore > -camY - 60) { put('arch', 0, shore); const hop = i => calm ? 0 : abs(sin(G.t * 3.4 + i)) * 5 * (G.on === 'end'); put('auntHi', -139, shore - 44 - hop(1), 1.3, 0, -1); put('cousinHi', 139, shore - 44 - hop(2), 1.3); put('bride', 0, shore - 64 - hop(0) * .8, 2.35); }
  for (const k of G.flocks) if (k.d < top && k.d > low) for (const b of k.birds) { const up = b.fly; if (up > 1.4) continue; g.globalAlpha = clamp(3 - up * 2.2); put('duck', duckX(k, b), Y(k.d + b.dd) - up * 95 + (calm ? 0 : sin(G.t * 2 + b.dx) * 1.5), b.s * (1 + up * .5), up ? sin(up * 26) * .25 : 0, (b.vx || b.face) < 0 ? -1 : 1); g.globalAlpha = 1; }
  hull(); crew();
  for (const w of G.wait) if (w.state === 'fly') { const i = G.crew.length, u = ease(w.t), x = at(seat(i)), y = seat(i); put(w.n, w.x + (x - w.x) * u, Y(w.d) + (y - Y(w.d)) * u - sin(PI * w.t) * 60, 1.1); }
  for (const b of G.bits) { g.save(); g.translate(b.x, Y(b.d)); g.rotate((b.r || 0) + G.t * 3 + b.x); g.globalAlpha = clamp(b.life * 2); g.fillStyle = b.c; b.feather ? (g.beginPath(), g.ellipse(0, 0, 6, 2.2, 0, 0, 7), g.fill()) : g.fillRect(-4, -2.5, 8, 5); g.restore(); }
  // speech bubble: ordinary text on the page, kept inside the screen
  const s = G.say; bubble.hidden = !s;
  if (s) {
    if (!bubbleW) bubbleW = [bubble.offsetWidth, bubble.offsetHeight];
    const [bw, bh] = bubbleW, end = G.on === 'end', land = !end && VW > 640, px = (camX + s.x) * scale, py = (camY + Y(s.d)) * scale, m = mid(s.d), side = s.x < m ? -1 : 1, edge = (camX + m + side * (HALF + 14)) * scale;
    // beside them on the bank when there is room, otherwise above them, and never lower than the nose of the boat
    const x = end ? px : land ? (side < 0 ? edge - bw : edge) : clamp(px - bw / 2, 10, W - bw - 10), y = end ? py + 24 * scale : land ? max(76, py - bh / 2 - 8 * scale) : max(74, min(py - bh - 60 * scale, (camY - 20) * scale - bh - 12));
    bubble.style.transform = `translate(${round(min(x, W - bw - 10))}px,${round(y)}px)`; bubble.style.setProperty('--tip', `${clamp(px - x, 22, bw - 22)}px`); bubble.classList.toggle('plain', end || land);
  }
  if (G.on === 'play') { const p = clamp(G.d / LONG); if (round(p * 300) !== G.shown || G.done !== G.count) { G.shown = round(p * 300); G.count = G.done; $('.dist').textContent = `${300 - G.shown} m to the wedding`; $('.bar i').style.transform = `scaleX(${p})`; $('.aboard b').textContent = `${G.done}/8`; } }
}

let last = 0, late = 0;
function frame(ms) {
  requestAnimationFrame(frame); const view = root.dataset.view; if (view === 'invite' || !waves) { last = ms; return; }
  if (view !== 'play' && ms - last < 30) return; // half speed when nothing is being played, to save battery
  const gap = ms - last, dt = min(.05, gap / 1000); last = ms;
  if (view === 'play') { late = gap > 26 ? late + 1 : max(0, late - .5); if (late > 40 && ratio > 1) { ratio = max(1, ratio * .75); late = 0; measure(); } } // a slow phone gets fewer pixels
  update(dt); follow(dt); draw();
}
function follow(dt) { const k = calm || !dt ? 1 : 1 - Math.exp(-dt * 3); camX += (goalX - camX) * k; camY += (goalY - camY) * k; if (abs(goalX - camX) < .2) camX = goalX; }

/* ---------- controls ---------- */
function show(view) { root.dataset.view = view; $('.game').inert = view === 'invite'; $('main').inert = view !== 'invite'; scrollTo(0, 0); measure(); }
function start() { wake(); reset(); show('start'); G.on = 'play'; step8 = 0; show('play'); $('.steer').hidden = false; canvas.focus({ preventScroll: true }); }
$('.go').onclick = $('.again').onclick = $('.replay').onclick = start;
document.querySelectorAll('.read').forEach(b => { b.onclick = () => { show('invite'); $('h1').focus({ preventScroll: true }); }; });
const hint = () => { if (!G.moved) { G.moved = true; setTimeout(() => { $('.steer').hidden = true; }, 900); } };
let hold = null;
canvas.addEventListener('pointerdown', e => { hold = [e.clientX, G.aim]; canvas.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') G.aim = e.clientX / scale - camX; });
canvas.addEventListener('pointermove', e => { // a finger drags the boat from wherever it touches; a mouse leads it
  if (e.pointerType === 'mouse') G.aim = e.clientX / scale - camX; else if (hold) G.aim = clamp(hold[1] + (e.clientX - hold[0]) / scale * 1.35, -HALF - 20, HALF + 20); else return;
  if (hold || e.pointerType === 'mouse') hint();
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { hold = null; });
addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k && root.dataset.view === 'play') { G.key = k; hint(); e.preventDefault(); } });
addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) G.key = 0; });
addEventListener('resize', measure);

window.boat = { get G() { return G; }, run(s) { for (let i = 0; i < s * 60; i++) update(1 / 60); follow(0); draw(); }, info: () => ({ scale, ratio, VW, VH, camX, camY, goalY }), draw };
reset();
await Promise.all([loaded, document.fonts?.ready]);
waves = null; show(location.hash === '#open' ? 'invite' : 'start'); follow(0); root.classList.add('ready'); requestAnimationFrame(frame);
