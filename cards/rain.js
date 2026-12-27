// The window: rain runs down the outside, breath mists the inside.
// Drops are painted as small slope maps on a 2D canvas and one WebGL pass bends the view through them.
// Without WebGL the page keeps its plain picture and a CSS mist behind the names.
const root = document.documentElement, $ = s => document.querySelector(s);
const hero = $('.hero'), glass = $('#glass'), couple = $('#couple'), names = $('.names'), wipe = $('.lock');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

// Where things are in the painting (2000 x 1500): the umbrella tip, the end of the reflection, the couple's middle.
const ART = { top: 846, bottom: 1486, x: 1333, w: 2000, h: 1500, tall: { src: '../cards/rain-tall.jpg', x: 853, w: 960 }, wide: { src: '../cards/rain-wide.jpg', x: 0, w: 2000 } };

const VERT = 'attribute vec2 p;uniform vec2 size;varying vec2 px;void main(){px=(p*vec2(.5,-.5)+.5)*size;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform sampler2D water,mask,scene,mist,grain,breath;uniform vec2 size;uniform vec4 view;uniform float t;varying vec2 px;
vec3 at(vec2 p){return texture2D(scene,clamp((p-view.xy)/view.zw,.002,.998)).rgb;}
float rain(vec2 p,float s,float v){p.x+=p.y*.08;vec2 g=vec2(p.x/s,(p.y-t*v)/(s*17.));float c=floor(g.x);g.y+=fract(sin(c*91.7)*437.5)*9.;
float r=fract(sin(dot(vec2(c,mod(floor(g.y),97.)),vec2(12.9,78.2)))*437.58),y=fract(g.y);return step(.62,r)*smoothstep(0.,.8,y)*smoothstep(1.,.93,y)*smoothstep(.5,0.,abs(fract(g.x)-.5));}
void main(){vec2 uv=px/size;vec4 w=texture2D(water,uv);
vec4 k=texture2D(breath,uv);float ink=k.a-k.r,q=texture2D(grain,px/220.).r,q2=texture2D(grain,px/71.).r,fog=max(texture2D(mask,uv).a*(1.-ink),k.r);
fog=clamp(fog+(q+q2-1.)*1.5*fog*(1.-fog),0.,1.);float a=smoothstep(.34,.52,w.a)*(1.-smoothstep(.1,.8,fog)*mix(.5,1.,smoothstep(0.,.5,k.r)));
vec2 n=(w.rg/max(w.a,.01)-.5)*2.;
vec3 c=at(px);float lum=dot(c,vec3(.3,.5,.2));
c+=(rain(px,2.2,760.)*.15+rain(px+31.,3.6,980.)*.11)*(lum*.8+.05);c*=1.-.5*ink;
float sh=smoothstep(.2,.7,texture2D(water,uv-vec2(0.,2.2)/size).a);c*=1.-.32*sh*(1.-a);
vec3 m=texture2D(mist,clamp((px-view.xy)/view.zw,.01,.99)).rgb;m=mix(m*1.5,vec3(.72,.795,.785),mix(.5,.7,k.r))*(.90+.13*q+.07*q2);
c=mix(c,m+fog*(1.-fog)*.2,fog);
float d=length(n);vec3 z=vec3(n*.92,sqrt(max(0.,1.-d*d*.84)));
vec3 r=at(px-n*(.35+.65*d)*vec2(170.,230.))*(.42+.95*smoothstep(1.,.35,d))+.03;
r+=pow(max(0.,dot(z,normalize(vec3(-.45,-.62,.64)))),42.)*vec3(.85,.92,.9)+pow(max(0.,dot(z,normalize(vec3(.4,.66,.62)))),9.)*.13*(.4+at(px+vec2(0.,60.)));
c=mix(c,r,a);
gl_FragColor=vec4(c+(fract(sin(dot(px,vec2(12.98,78.2)))*437.5)-.5)*.018,1.);}`;

let gl, W, H, K, tall, box, view, uni, tex = {}, art = {}, water, beads, mask, keep, grain, drop, run, drops = [], count = 0, dirty = true, live = false, seen = true, coarse = 1, time;

function program() {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'shader');
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
  uni = name => gl.getUniformLocation(p, name);
  ['water', 'mask', 'scene', 'mist', 'grain', 'breath'].forEach((name, i) => {
    tex[name] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(uni(name), i);
    const wrap = name === 'grain' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  });
  time = uni('t');
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
}
const send = (name, i, img) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); };

// One drop: red and green hold the slope, alpha falls away at the rim so that touching drops run together.
function slope(tail) {
  const n = 96, c = pad(n, n), x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1, wide = 1 - tail * clamp(.35 - v, 0, 1.35) * .55, r = Math.hypot(u / wide, v), o = (j * n + i) * 4;
    d.data[o] = clamp(u / wide * .5 + .5, 0, 1) * 255; d.data[o + 1] = clamp(v * .5 + .5, 0, 1) * 255; d.data[o + 2] = 0; d.data[o + 3] = clamp((1 - r) * 2.3, 0, 1) * 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}
function speckle() {
  const n = 256, c = pad(n, n), x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 5200; i++) {
    const r = rnd(.4, 1.5), a = rnd(0, n), b = rnd(0, n);
    x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.4)' : 'rgba(30,50,50,.3)';
    x.beginPath(); x.arc(a, b, r, 0, 7); x.fill();
  }
  return c;
}

function bead(ctx, x, y, r) { ctx.drawImage(drop, x - r, y - r * 1.05, r * 2, r * 2.1); }
function fill() {
  const b = beads.getContext('2d'), most = W * H / 95;
  for (; count < most; count++) { const r = Math.random() < .86 ? rnd(.9, 2.1) : rnd(2, 3.4); bead(b, rnd(0, W), rnd(0, H), r); }
}

// The mist that always stays: a soft breath round the names, with the names drawn in it by finger.
function breath() {
  keep = pad(W * K, H * K); const x = keep.getContext('2d', { willReadFrequently: true }); x.scale(K, K);
  const n = names.getBoundingClientRect(), o = hero.getBoundingClientRect(), top = n.top - o.top, left = n.left - o.left;
  // Only the blurred shadow lands on the glass (the shape itself is drawn off to the side), so the edge is soft all the way.
  x.fillStyle = x.shadowColor = '#fff'; x.shadowOffsetX = 2 * W * K; x.save(); x.translate(-2 * W, 0); x.beginPath();
  if (tall) {
    const end = top + n.height + 2; x.shadowBlur = 24 * K; x.moveTo(-90, -90); x.lineTo(W + 90, -90); x.lineTo(W + 90, end);
    for (let i = 8; i >= -1; i--) { const px = W * i / 8; x.quadraticCurveTo(px + W / 16, end + (i % 2 ? 9 : -5), px, end + (i % 3 ? 0 : 7)); }
    x.lineTo(-90, end);
  } else {
    const end = left + n.width + 14; x.shadowBlur = 60 * K; x.moveTo(-120, -120); x.lineTo(end, -120);
    for (let i = 0; i <= 8; i++) { const py = H * i / 8; x.quadraticCurveTo(end + (i % 2 ? 16 : -10), py - H / 16, end + (i % 3 ? 0 : 12), py); }
    x.lineTo(end, H + 120); x.lineTo(-120, H + 120);
  }
  x.fill(); x.restore(); x.shadowColor = 'transparent';
  x.lineCap = x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = '#000'; x.textBaseline = 'alphabetic';
  document.querySelectorAll('[data-finger]').forEach(el => {
    const s = getComputedStyle(el), size = parseFloat(s.fontSize), range = document.createRange(); range.selectNodeContents(el);
    const r = range.getBoundingClientRect(), probe = document.createElement('i'); probe.style.cssText = 'display:inline-block;width:0;height:0'; el.append(probe);
    const base = probe.getBoundingClientRect().bottom - o.top; probe.remove();
    x.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; x.lineWidth = size * +el.dataset.finger;
    x.fillText(el.textContent, r.left - o.left, base); x.strokeText(el.textContent, r.left - o.left, base);
    // water gathers under a stroke and runs a little way down
    for (let i = 0, seed = el.textContent.length; i < +el.dataset.drips; i++) {
      const dx = r.left - o.left + r.width * (.13 + ((seed * 37 + i * 61) % 74) / 100), len = size * (.12 + ((seed + i * 5) % 4) * .05);
      const strip = x.getImageData(dx * K, (base - size * .75) * K, 1, size * 1.1 * K).data; let y = -1;
      for (let j = strip.length / 4 - 1; j >= 0 && y < 0; j--) if (strip[j * 4 + 3] > 200 && strip[j * 4] < 90) y = base - size * .75 + j / K;
      if (y < 0) continue;
      const thin = Math.max(1, size * .016); x.beginPath(); x.moveTo(dx - thin * 1.8, y - 3); x.quadraticCurveTo(dx - thin * .7, y + len * .3, dx - thin * .7, y + len); x.arc(dx, y + len, thin * .8, Math.PI, 0, true); x.quadraticCurveTo(dx + thin * .7, y + len * .3, dx + thin * 1.8, y - 3); x.fill();
    }
  });
}

function layout() {
  const old = [W, H];
  W = hero.clientWidth; H = hero.clientHeight;
  if (old[0] === W && Math.abs(old[1] - H) < 2 && mask) return;
  K = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.25) * coarse;
  tall = getComputedStyle(hero).getPropertyValue('--tall').trim() === '1';
  const o = hero.getBoundingClientRect(), a = couple.getBoundingClientRect(); box = { x: a.left - o.left, y: a.top - o.top, w: a.width, h: a.height };
  const cx = box.x + box.w / 2, end = box.y + box.h, pic = tall ? ART.tall : ART.wide, left = ART.x - pic.x, right = pic.w - left;
  const s = Math.max(box.h / (ART.bottom - ART.top), cx / left, (W - cx) / right, end / ART.bottom, (H - end) / (ART.h - ART.bottom));
  view = [cx - left * s, end - ART.bottom * s, pic.w * s, ART.h * s];
  glass.width = W * K; glass.height = H * K; gl.viewport(0, 0, glass.width, glass.height);
  water = pad(W * K, H * K); beads = pad(W * K, H * K); beads.getContext('2d').scale(K, K); water.getContext('2d').scale(K, K);
  mask = pad(W * K, H * K); breath(); send('breath', 5, keep);
  if (!root.classList.contains('open')) { const m = mask.getContext('2d'); m.fillStyle = '#fff'; m.fillRect(0, 0, mask.width, mask.height); }
  count = 0; fill(); drops = []; for (let i = 0; i < W * H / 5200; i++) drops.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(3, 7.5), v: 0, last: 0 });
  gl.uniform2f(uni('size'), W, H); gl.uniform4f(uni('view'), ...view);
  picture(pic); dirty = true;
}
function picture(pic) {
  if (art.src === pic.src) return;
  art = { src: pic.src }; const img = new Image();
  img.onload = () => {
    if (art.src !== pic.src) return;
    send('scene', 2, img); let c = pad(48, 64); c.getContext('2d').drawImage(img, 0, 0, 48, 64);
    for (const [w, h] of [[14, 19], [48, 64]]) { const d = pad(w, h), x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); c = d; }
    send('mist', 3, c); if (!live) { live = true; root.classList.add('glass'); } if (still) frame(0);
  };
  img.src = pic.src;
}

// ---- the rain
let due = 0;
function step(dt) {
  const b = beads.getContext('2d');
  for (due += dt * W * H / 26000; due > 1; due--) if (drops.length < W * H / 2400) drops.push({ x: rnd(0, W), y: rnd(-10, H), r: rnd(2.6, 6.2), v: 0, last: 0 });
  for (const d of drops) {
    if (!d.v && (d.r > 8.6 || Math.random() < dt * .006 * d.r)) d.v = rnd(20, 60);
    if (!d.v) continue;
    d.v = clamp(d.v + rnd(-520, 640) * dt * (d.r / 7), 14, 90 + d.r * 24);
    const dy = d.v * dt; d.y += dy; d.x += Math.sin(d.y * .07 + d.r) * dy * .09; d.last += dy;
    b.globalCompositeOperation = 'destination-out'; b.fillStyle = '#000'; b.beginPath(); b.ellipse(d.x, d.y - dy / 2, d.r * .72, d.r * .8 + dy / 2, 0, 0, 7); b.fill(); b.globalCompositeOperation = 'source-over';
    count -= d.r * 1.45 * dy / 95;
    if (d.last > d.r * rnd(2.4, 5)) { d.last = 0; const r = d.r * rnd(.2, .42); if (r > 1.9) drops.push({ x: d.x + rnd(-1, 1), y: d.y - d.r * 1.7, r, v: 0, last: 0 }); else bead(b, d.x, d.y - d.r * 1.5, r); d.r *= .975; }
    if (d.r < 3.4) { d.v = 0; }
    for (const e of drops) if (e !== d && e.r && Math.abs(e.x - d.x) < (d.r + e.r) * .72 && e.y > d.y - d.r && e.y - d.y < (d.r + e.r) * .85) { d.r = Math.min(11.5, Math.hypot(d.r, e.r * .8)); e.r = 0; }
  }
  drops = drops.filter(d => d.r && d.y < H + 20); if (count < W * H / 95 - 12) fill();
}
function paint() {
  const x = water.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(beads, 0, 0, W, H);
  for (const d of drops) { const s = d.v ? 1 + Math.min(.55, d.v / 420) : 1.08; x.drawImage(d.v > 40 ? run : drop, d.x - d.r, d.y - d.r * (2 * s - 1), d.r * 2, d.r * 2 * s); }
  send('water', 0, water);
  if (dirty) { send('mask', 1, mask); dirty = false; }
}
let last = 0, slow = 0, frames = 0;
function frame(now) {
  if (live && seen && !document.hidden) {
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    // A phone that cannot keep up gets a coarser glass, once.
    if (!still && coarse === 1 && ++frames > 20 && frames < 100) { slow += now - last > 30; if (frames === 99 && slow > 45) { coarse = .67; W = 0; layout(); } }
    if (!still) step(dt);
    paint(); gl.uniform1f(time, now / 1000 % 400); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  last = now; if (!still) requestAnimationFrame(frame);
}

// ---- wiping
const open = () => { if (!root.classList.contains('open')) { root.classList.add('open'); listen(true); } };
function rub(x0, y0, x1, y1, r) {
  if (!mask) return;
  const m = mask.getContext('2d'), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * .22)));
  m.save(); m.scale(K, K); m.globalCompositeOperation = 'destination-out';
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, g = m.createRadialGradient(x, y, r * .62, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = g; m.beginPath(); m.arc(x, y, r, 0, 7); m.fill();
  }
  m.restore(); dirty = true;
}
function sweep() {
  if (wipe.dataset.on) return; wipe.dataset.on = 1; open(); if (!mask) return;
  const a = tall ? { l: -10, r: W + 10, t: box.y - 30, b: H + 20 } : { l: box.x - 60, r: W + 20, t: 0, b: H + 20 }, r = Math.max(58, (a.b - a.t) / 9), rows = Math.ceil((a.b - a.t) / (r * 1.05));
  const at = p => { const i = Math.min(rows - 1, p * rows | 0), f = p * rows - i, e = f * f * (3 - 2 * f); return [a.l + (a.r - a.l) * (i % 2 ? 1 - e : e), a.t + (a.b - a.t) * (i + e * .9) / rows]; };
  if (still || !live) { for (let i = 0, p = at(0); i <= 60; i++) { const q = at(i / 60); rub(...p, ...q, r); p = q; } finish(); if (live) frame(0); return; }
  const t0 = performance.now(), len = 1700; let p = at(0), was = 0;
  requestAnimationFrame(function go(now) {
    const k = clamp((now - t0) / len, 0, 1), from = p, n = Math.max(3, Math.ceil((k - was) * 90));
    for (let i = 1, q; i <= n; i++) { q = at(was + (k - was) * i / n); rub(...p, ...q, r); p = q; }
    was = k;
    if (Math.random() < .3) drops.push({ x: from[0], y: from[1] + r, r: rnd(4, 6.5), v: rnd(20, 50), last: 0 });
    k < 1 ? requestAnimationFrame(go) : finish();
  });
}
// Whatever thin mist the hand missed clears by itself.
function finish() {
  const m = mask && mask.getContext('2d'); if (!m) return; let n = still ? 1 : 26;
  (function go() { m.globalCompositeOperation = 'destination-out'; m.fillStyle = `rgba(0,0,0,${still ? 1 : .16})`; m.fillRect(0, 0, mask.width, mask.height); m.globalCompositeOperation = 'source-over'; dirty = true; if (--n > 0) requestAnimationFrame(go); })();
}

// ---- the sound of it: steady rain, a lower drumming on the roof, drops on the sill, thunder far off
export function weather(ac, out) {
  const noise = (sec, soft) => { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); for (let i = 0, v = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; v = v * soft + w * (1 - soft); d[i] = soft ? v * 3 : w; } for (let i = 0, n = ac.sampleRate * .2 | 0; i < n; i++) d[i] = d[i] * i / n + d[d.length - n + i] * (1 - i / n); return b; };
  const layer = (buf, type, freq, gain, cut = .2) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - cut; f.type = type; f.frequency.value = freq; f.Q.value = .4; g.gain.value = gain; s.connect(f).connect(g).connect(out); s.start(); return g; };
  layer(noise(5, 0), 'bandpass', 5200, .11); layer(noise(7, .86), 'bandpass', 900, .34); layer(noise(6, .985), 'lowpass', 260, .9);
  const plink = at => { const o = ac.createOscillator(), g = ac.createGain(), f0 = rnd(900, 2600); o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * rnd(1.15, 1.6), at + .03); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(rnd(.015, .06), at + .002); g.gain.exponentialRampToValueAtTime(.0004, at + rnd(.04, .11)); o.connect(g).connect(out); o.start(at); o.stop(at + .13); };
  const thunder = at => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(6, .99); f.type = 'lowpass'; f.frequency.setValueAtTime(190, at); f.frequency.linearRampToValueAtTime(60, at + 5); g.gain.setValueAtTime(0, at); for (const [t, v] of [[.35, 1.3], [.9, .5], [1.5, .95], [2.6, .4], [5.4, 0]]) g.gain.linearRampToValueAtTime(v, at + t); s.connect(f).connect(g).connect(out); s.start(at); };
  return { plink, thunder };
}
const button = $('.sound'); let ac, vol, sky, timer;
function listen(on) {
  if (on && !ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); vol = ac.createGain(); vol.gain.value = 0; vol.connect(ac.destination); sky = weather(ac, vol); sky.thunder(ac.currentTime + 2.6);
  }
  if (!ac) return;
  button.setAttribute('aria-pressed', on); clearInterval(timer);
  vol.gain.cancelScheduledValues(ac.currentTime); vol.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, on ? .9 : .12);
  if (on) { ac.resume(); timer = setInterval(() => { for (let i = 0; i < 4; i++) if (Math.random() < .8) sky.plink(ac.currentTime + rnd(.05, .55)); }, 500); } else setTimeout(() => button.getAttribute('aria-pressed') === 'false' && ac.suspend(), 700);
}
button.addEventListener('click', () => listen(button.getAttribute('aria-pressed') !== 'true'));
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : button.getAttribute('aria-pressed') === 'true' && ac.resume(); });

let hand = null, rubbed = 0;
hero.addEventListener('pointerdown', e => { if (e.target.closest('a,button') || !live) return; hand = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => {
  if (!hand || wipe.dataset.on && !e.buttons && e.pointerType === 'mouse') return;
  const o = hero.getBoundingClientRect(), p = [e.clientX, e.clientY], step = Math.hypot(p[0] - hand[0], p[1] - hand[1]);
  rub(hand[0] - o.left, hand[1] - o.top, p[0] - o.left, p[1] - o.top, W < 700 ? 40 : 58); hand = p;
  if ((rubbed += step) > Math.min(W, 620) * 1.1) sweep();
});
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { hand = null; });
wipe.addEventListener('click', sweep);

try {
  gl = glass.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) throw Error('no webgl');
  program(); drop = slope(0); run = slope(1); grain = speckle(); send('grain', 4, grain);
  await document.fonts.ready; await Promise.all([...document.querySelectorAll('[data-finger]')].map(el => { const s = getComputedStyle(el); return document.fonts.load(`${s.fontWeight} 40px ${s.fontFamily}`, el.textContent); }));
  layout(); let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(layout, 120); });
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(hero);
  glass.addEventListener('webglcontextlost', () => { live = false; root.classList.remove('glass'); });
  requestAnimationFrame(frame);
} catch (e) { console.info('Plain picture shown:', e.message); }
