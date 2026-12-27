// An Aranmula metal mirror, made while the page loads: poured, cooled, jewelled, polished, engraved, rubbed with kumkum.
const root = document.documentElement, $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const card = $('.card'), canvas = $('canvas'), mirror = $('.mirror'), edge = $('.edge'), paths = [...document.querySelectorAll('.mirror path')];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), span = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const inOut = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, out = k => 1 - (1 - k) ** 3;
export const END = 7.2, NAMES = 4.7; // seconds

// ---- the guest: /luxury?to=Dr and Mrs Rajan Menon&seats=2
const ask = new URLSearchParams(location.search), to = (ask.get('to') || '').trim().slice(0, 70), seats = clamp(parseInt(ask.get('seats')) || 2, 1, 12), guest = $('.guest'), form = $('form');
if (to) guest.textContent = to;
if (seats !== 2) $('.seats').textContent = `You are ${['one', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][seats - 1]} of them.`;
if (seats === 1) { form.querySelectorAll('button').forEach(b => { b.textContent = b.textContent.replace('We', 'I'); b.value = b.value.replace('We', 'I'); }); }
form.elements.Name.value = guest.textContent; form.elements.Seats.value = seats;
form.addEventListener('click', e => { if (e.target.value) form.elements.Reply.value = e.target.value; });
const fit = () => { // one line if it can be, two if the name is long; everything below makes room
  guest.style.fontSize = ''; root.classList.remove('long'); const room = guest.parentElement.clientWidth, w = guest.offsetWidth;
  if (w * .72 > room) root.classList.add('long'); else if (w > room) guest.style.fontSize = `${parseFloat(getComputedStyle(guest).fontSize) * room / w}px`;
  root.style.setProperty('--head', `${guest.parentElement.offsetHeight}px`);
};

// ---- light
const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0, 1); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 c, L, tipA, tipB; uniform float R, z, px, t, pour, heat, stamp, shine, cut, rub, turn, lamp;
uniform sampler2D env, ink; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float fbm(vec2 p, int k) { float a = .5, s = 0.; for (int i = 0; i < k; i++) { s += a * n(p); p = mat2(1.62, 1.22, -1.22, 1.62) * p + 7.1; a *= .5; } return s; }
vec3 sky(vec2 d, float lod) { return textureLod(env, .5 + d + L, lod).rgb; }
void main() {
  vec2 s = (gl_FragCoord.xy - c) / (R * z); float ct = cos(turn), th = .0115 * sin(turn), aa = 1.2 / (R * z);
  // the room: matt kumkum, lit from above, and by the metal while it is hot
  float far = length(s), fall = exp(-dot(s - vec2(0, .9), s - vec2(0, .9)) * .09);
  vec3 col = mix(vec3(.17, .012, .03), vec3(.47, .042, .078), fall) * mix(.10, 1., lamp);
  // metal outline: a wandering drop that closes into a true circle, then a disc seen at any angle
  float q0 = atan(s.y, s.x), wob = (1. - pour) * (.075 * sin(2. * q0 + t * 1.1) + .05 * sin(3. * q0 - t * 1.7 + 1.) + .022 * sin(5. * q0 + t * 2.3)), rad = pour * (1. + wob);
  float side = sqrt(max(0., 1. - s.x * s.x)), front = turn > 0. ? (abs(s.y - th) - ct * side) : far - rad, whole = turn > 0. ? max(abs(s.y) - ct * side - th, abs(s.x) - 1.) : front;
  float drop = max(0., turn > 0. ? max(abs(s.y + .09) - ct * side - th, abs(s.x) - 1.) : length(s + vec2(0, .07)) - rad);
  col *= 1. - .62 * exp(-drop * drop * 40.) * (1. - heat) * (1. - .85 * sin(turn));
  col += (vec3(.95, .20, .03) * exp(-max(front, 0.) * 2.6) * .55 + vec3(1., .5, .16) * exp(-max(front, 0.) * 11.) * .5) * heat;
  col *= .93 + .14 * h(floor(gl_FragCoord.xy / max(1., px * .5)));
  float inside = smoothstep(aa, -aa, whole);
  if (inside > 0.) {
    vec2 p = turn > 0. ? vec2(s.x, (s.y - th) / max(ct, .02)) : s; float r = length(p); vec3 m;
    float grain = shine < 1.4 && heat < .5 ? fbm(p * 9., 4) : .5, liquid = smoothstep(.25, .8, heat);
    vec2 N = p * .20;
    N += normalize(p + 1e-5) * smoothstep(-.34 * rad, 0., r - rad) * .5 * (1. - smoothstep(.9, 1., pour) * (1. - liquid));
    // as cast: dark and grainy
    vec3 dull = mix(vec3(.10, .072, .062), vec3(.30, .235, .20), grain) + sky(N * .8, 7.) * .13 + (n(p * 140.) - .5) * .07;
    m = dull;
    // jewelled: small polishing circles stamped outwards in a spiral
    if (stamp > 0. && shine < 1.4) {
      float g = .165, best = -1.; vec2 v = vec2(0); float born = 0.; vec2 id = floor(vec2(p.x / g, p.y / (g * .86)));
      for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) {
        vec2 k = id + vec2(i, j), q = vec2((k.x + .5 * mod(k.y, 2.)) * g, k.y * g * .86); float w = length(q) + atan(q.y, q.x) * .026, b = stamp - w;
        if (b > 0. && length(p - q) < g * .74 && w > best) { best = w; v = p - q; born = b; }
      }
      if (best >= -.5 && born > 0.) {
        float a = atan(v.y, v.x) - .9 - L.x * 5. - L.y * 3., fan = pow(.5 + .5 * cos(2. * a), 5.), rings = .82 + .18 * sin(length(v) * 900. / g * .16);
        vec3 pearl = mix(vec3(.20, .15, .125), vec3(1., .93, .83), fan * .95 + .06) * rings * (.72 + .28 * smoothstep(g * .74, g * .66, length(v)));
        m = mix(m, pearl + vec3(1., .78, .5) * .7 * exp(-born * 16.), smoothstep(0., .03, born));
      }
    }
    // polished: the true mirror, opening from the middle
    mat2 rot = mat2(cos(r * 4.), sin(r * 4.), -sin(r * 4.), cos(r * 4.)); float swirl = n(rot * normalize(p + 1e-5) * 1.6 + 5.), open = smoothstep(0., .22, shine - r * .95 - swirl * .22);
    if (open > 0.) {
      vec2 M = p * (.205 + .10 * r * r * r * r); float ray = atan(p.y, p.x) + L.x * 3. - L.y * 2., sheen = pow(.5 + .5 * cos(2. * ray - 1.5), 3.); vec3 glass = sky(M, mix(5.5, 1.3, open)) * vec3(1., .955, .885) * (.80 + .30 * sheen); float bow = open * (1. - open) * 4.;
      m = mix(m, glass, open) + vec3(1., .86, .66) * bow * .24;
      vec2 u = p * .4808 + .5; vec4 K = texture(ink, u); float tau = 1. - K.g, on = smoothstep(cut + .003, cut - .003, tau) * step(.004, K.g), line = K.r * on;
      if (cut > 0.) {
        float e = .0042; vec2 G = vec2(textureLod(ink, u + vec2(e, 0), 1.).r - textureLod(ink, u - vec2(e, 0), 1.).r, textureLod(ink, u + vec2(0, e), 1.).r - textureLod(ink, u - vec2(0, e), 1.).r) * on;
        float rake = dot(G, normalize(vec2(-.5, .8) + L * 2.)); m *= 1. - .35 * max(rake, 0.); m += .5 * max(-rake, 0.) * vec3(1., .96, .88);
        vec3 raw = vec3(.24, .19, .16) + .5 * max(rake, 0.), red = vec3(.40, .008, .035) * (.8 + .4 * n(p * 260.)) - .10 * max(rake, 0.);
        m = mix(m, mix(raw, red, smoothstep(tau * .5, tau * .5 + .5, rub * 1.02)), line);
        float busy = step(cut, .999); m += vec3(1., .72, .42) * busy * (exp(-dot(p - tipA, p - tipA) * 1400.) + exp(-dot(p - tipB, p - tipB) * 1400.)) * 1.3;
      }
      // turned gold edge
      float ring = smoothstep(.940, .946, r); vec2 T = normalize(p) * (r - .972) / .028; vec3 gold = pow(sky(T * .34, 4.2), vec3(1.7)) * vec3(1.30, .90, .46) + vec3(.10, .055, .02);
      m = mix(m, gold, ring * open); m *= 1. - .62 * smoothstep(.011, .0, abs(r - .938)) * open;
    }
    // heat, darkest where the skin forms first
    if (heat > 0.) {
    vec2 flow = p * 2.6 + vec2(fbm(p * 2.2 + t * .22, 2), fbm(p * 2.2 - t * .19 + 4., 2)) * 1.5; float vein = fbm(flow, 4), skin = smoothstep(.36, .60, vein + (heat - .62) * .95);
    float T = heat * mix(.27, .80, skin) + .40 * liquid * pow(1. - abs(vein * 2. - .98), 7.) + .15 * liquid * exp(-r * r / (rad * rad + .001) * 2.2) - .20 * smoothstep(rad * .72, rad, r) * liquid;
    vec3 hot = vec3(smoothstep(.0, .66, T) * 1.03 + .03, pow(smoothstep(.20, 1.16, T), 1.3) * .95, pow(smoothstep(.62, 1.30, T), 1.5) * .80);
    m = mix(m, hot, smoothstep(.02, .5, heat)); }
    if (turn > 0.) { m *= mix(.35, 1., ct); float lip = smoothstep(-aa, aa, front); m = mix(m, vec3(.93, .76, .50) * (.55 + .6 * exp(-pow(s.x + L.x * 2.2, 2.) * 5.)), lip); }
    col = mix(col, m, inside);
  }
  o = vec4(col, 1);
}`;

let gl, U, H = 0, dpr = 1, ease = 1, pace = .016, base = .016, lens = null;
const size = canvas => { const c = document.createElement('canvas'); c.width = c.height = canvas; return [c, c.getContext('2d')]; };
// What the mirror sees: morning light through a tall window, coconut fronds outside, a red room around it.
function room() {
  const [c, x] = size(1024); x.translate(512, 512); x.rotate(-.30); x.translate(-512, -512); const g = x.createLinearGradient(0, -120, 0, 1144);
  for (const [k, v] of [[0, '#2a1410'], [.17, '#4b332a'], [.265, '#8b7264'], [.292, '#b9a493'], [.300, '#fffaf0'], [.40, '#f5ecdd'], [.52, '#e6d8c5'], [.60, '#d6c4b0'], [.655, '#f6e9d6'], [.668, '#fff6e6'], [.676, '#a4826f'], [.74, '#7c4a40'], [.84, '#551519'], [1, '#22070a']]) g.addColorStop(k, v); x.fillStyle = g; x.fillRect(-400, -400, 1824, 1824);
  // fronds outside the window: tapered leaves that droop from a bent rib
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const frond = (X, Y, a, len, bend, tone) => { x.fillStyle = x.strokeStyle = tone; let px = X, py = Y; for (let i = 1; i <= 64; i++) { const k = i / 64, th = a + bend * k * k; const nx = px + Math.cos(th) * len / 64, ny = py + Math.sin(th) * len / 64; x.lineWidth = 7 * (1 - k) + 1; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny;
    const l = len * .40 * Math.sin(Math.PI * (.10 + k * .86)) ** .8 * (.8 + rnd() * .3), w = len * .011; for (const s of [1, -1]) { const q = th + s * (1.02 - k * .5) + (rnd() - .5) * .1, dx = Math.cos(q), dy = Math.sin(q), ex = px + dx * l, ey = py + dy * l + l * .34; x.beginPath(); x.moveTo(px - dy * w, py + dx * w); x.quadraticCurveTo(px + dx * l * .6 - dy * w, py + dy * l * .6 + dx * w, ex, ey); x.quadraticCurveTo(px + dx * l * .55 + dy * w, py + dy * l * .55 - dx * w, px + dy * w, py - dx * w); x.fill(); } } };
  frond(930, 130, 2.62, 440, -.9, 'rgba(120,96,80,.34)'); frond(1010, 230, 2.8, 380, -.9, 'rgba(110,84,70,.30)');
  return c;
}
// Red: the engraved line. Green: when the tool reaches it (early = bright), so the shader can cut it stroke by stroke.
function lettering(px) {
  const [c, x] = size(px); x.fillRect(0, 0, px, px); x.setTransform(px / 1040, 0, 0, px / 1040, px / 2, px / 2); x.lineCap = x.lineJoin = 'round'; x.globalCompositeOperation = 'lighten';
  const rows = [paths.filter(p => p.dataset.row === '0'), paths.filter(p => p.dataset.row === '1')];
  lens = rows.map(row => { const all = row.map(p => p.getTotalLength()), sum = all.reduce((a, b) => a + b); let at = 0; return row.map((p, i) => { const r = { p, len: all[i], from: at / sum, to: (at += all[i]) / sum }; return r; }); });
  for (const s of lens.flat()) { const N = Math.ceil(s.len / 5); let a = s.p.getPointAtLength(0); for (let i = 1; i <= N; i++) { const b = s.p.getPointAtLength(s.len * i / N); x.strokeStyle = `rgb(0,${Math.round(255 - 250 * mix(s.from, s.to, i / N))},0)`; x.lineWidth = 15; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); a = b; } }
  x.strokeStyle = '#f00'; x.lineWidth = 6.4; for (const p of paths) x.stroke(new Path2D(p.getAttribute('d')));
  return c;
}
const tip = (row, k) => { const s = lens[row].find(s => k <= s.to) || lens[row].at(-1), q = s.p.getPointAtLength(s.len * span(k, s.from, s.to)); return [q.x / 500, -q.y / 500]; };
function start() {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
  const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); return q; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); const f = sh(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(P, f); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(f)); gl = null; return false; }
  gl.useProgram(P); U = new Proxy({}, { get: (m, k) => m[k] ??= gl.getUniformLocation(P, k) });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  [room(), lettering(mirror.clientWidth * Math.min(devicePixelRatio, 2) > 900 ? 2048 : 1024)].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = i ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); });
  gl.uniform1i(U.env, 0); gl.uniform1i(U.ink, 1); return true;
}
function measure() { fit(); if (!gl) return; dpr = Math.max(Math.min(devicePixelRatio, 2) * ease, .75); H = card.clientHeight; const w = Math.round(card.clientWidth * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); draw(); } } // resizing clears the canvas, so redraw in the same frame

// ---- one moment of the making. T is seconds since the metal was ready to pour, side is 0 (names) to 1 (turned on its edge).
let T = 0, side = 0, goal = 0, clock = 0, lx = 0, ly = 0, tx = 0, ty = 0;
export function draw(at = T, flip = side) {
  const box = card.getBoundingClientRect(), a = mirror.getBoundingClientRect(), b = edge.getBoundingClientRect(), k = inOut(flip), pour = at < .5 ? .055 + .006 * Math.sin(clock * 5) : mix(.055, 1, inOut(span(at, .5, 1.75)));
  const cut = out(span(at, NAMES - .3, 6.3)) * .4 + span(at, NAMES - .3, 6.3) * .6, sweep = 1 - out(span(at, 3.1, 5.4));
  gl.uniform2f(U.c, (mix(a.left + a.width / 2, b.left + b.width / 2, k) - box.left) * dpr, (H - (mix(a.top + a.height / 2, b.top + b.height / 2, k) - box.top)) * dpr);
  gl.uniform2f(U.L, lx * .09 + sweep * .42 + Math.sin(clock * .31) * .012, ly * .07 - sweep * .12 + Math.sin(clock * .23) * .01 + k * .2);
  gl.uniform2f(U.tipA, ...tip(0, cut)); gl.uniform2f(U.tipB, ...tip(1, cut));
  for (const [n, v] of Object.entries({ R: mix(a.width, b.width, k) / 2 * dpr, z: mix(2.7, 1, inOut(span(at, 2.9, 4.6))), px: dpr, t: clock, pour, heat: 1 - inOut(span(at, 1.35, 2.45)), stamp: span(at, 1.95, 3.5) * 1.35, shine: span(at, 3.15, 4.5) * 1.5, cut, rub: span(at, 6.1, 7.1), turn: k * Math.PI / 2, lamp: mix(.0, 1, inOut(span(at, 2.2, 4.4))) })) gl.uniform1f(U[n], v);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const finish = () => { root.classList.add('ready'); };
let last = 0, skipFrame = false, seen = true, held = true;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; requestAnimationFrame(frame);
  if (!seen || document.hidden) return; clock += dt;
  pace += (dt - pace) * .12;
  // the first drop costs almost nothing, so its pace is the screen's own (30 a second in low-power mode); only slower than that means a weak phone
  if (T < .5) base = Math.min(pace, .034); else if (T < END && pace > Math.max(.026, base * 1.3) && ease > .5) { ease *= .72; pace = base; measure(); } else if (T === END && ease < 1 && side === goal) { ease = 1; measure(); }
  if (held) T = Math.min(T, .45); T = Math.min(END, T + dt); if (T >= NAMES) finish();
  if (side !== goal) side = goal > side ? Math.min(1, side + dt / 1.25) : Math.max(0, side - dt / 1.25);
  lx += (tx - lx) * Math.min(1, dt * 4); ly += (ty - ly) * Math.min(1, dt * 4);
  // shortcut: the finished mirror only drifts, so half the frames are enough; draw all of them if the light ever moves fast
  const calm = T === END && side === goal && Math.abs(tx - lx) + Math.abs(ty - ly) < .02; skipFrame = calm && !skipFrame; if (!skipFrame) draw();
}

// ---- turning it over
const turn = open => { goal = open ? 1 : 0; if (still) side = goal; root.classList.toggle('turned', open); $(open ? '.reverse' : '.front').inert = false; $(open ? '.front' : '.reverse').inert = true; ($(open ? '.again' : '.turn')).focus({ preventScroll: true }); if (gl && still) draw(); scrollTo({ top: 0, behavior: 'instant' }); };
$('.reverse').inert = true; $('.turn').addEventListener('click', () => turn(true)); $('.again').addEventListener('click', () => turn(false)); mirror.addEventListener('click', () => root.classList.contains('ready') && turn(true));
addEventListener('keydown', e => { if (e.key === 'Escape' && goal) turn(false); });
addEventListener('pointerdown', () => { if (T > .5 && T < NAMES) T = NAMES - .3; }); // a tap moves on to the names
addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });
addEventListener('deviceorientation', e => { if (e.gamma !== null) { tx = clamp(e.gamma / 28, -1, 1); ty = clamp((e.beta - 45) / 32, -1, 1); } });

if (start()) {
  root.classList.add('gl'); measure(); new ResizeObserver(() => { measure(); draw(); }).observe(card);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => { gl = null; seen = false; root.classList.remove('gl'); finish(); });
  if (still || location.hash === '#open') { T = END; clock = 2; finish(); draw(); }
  if (!still) requestAnimationFrame(frame);
} else finish();
const go = () => { held = false; measure(); if (gl) draw(); };
const type = [['30px "Pinyon Script"', guest.textContent], ['90 60px Ysabeau', 'ILA'], ['330 19px Ysabeau', 'a'], ['15px Manjari', 'സ്നേ']].map(([f, s]) => document.fonts.load(f, s));
Promise.race([Promise.allSettled(type), new Promise(r => setTimeout(r, 3500))]).then(go); document.fonts.ready.then(measure);
