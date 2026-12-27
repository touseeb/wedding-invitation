// The draw machine: six wheels that always stop on 05 09 27, then the ticket comes out of the slot.
const root = document.documentElement, $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wheels = [...document.querySelectorAll('.w')], date = wheels.map(w => +w.style.getPropertyValue('--d')), push = $('.push'), say = $('.say');
const pos = date.map((d, i) => (d + 4 + i * 3) % 10);
const turn = i => wheels[i].style.setProperty('--d', pos[i] % 10);
wheels.forEach((_, i) => turn(i));
const LINES = [['സെപ്റ്റംബർ 5, ഞായർ', 'Sunday 5 September 2027'], ['പിന്നെയും അതുതന്നെ!', 'Same date again.'], ['ഇനി മാറില്ല!', 'The hall is booked. It will not change.']];
const speak = ([ml, en]) => { say.firstElementChild.textContent = ml; say.lastElementChild.textContent = en; };

// ---- sounds: wheel ticks, a chenda hit for every number, a roll and cymbals, the printer
export const stop = i => 1.25 + i * .36;
const ease = k => 1 + 1.5 * (k - 1) ** 3 + .5 * (k - 1) ** 2;
export function band(ac, out) {
  const hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const burst = (at, len, type, freq, q, gain) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(.0005, at + len); s.connect(f).connect(g).connect(out); s.start(at, Math.random() * .5, len + .02); };
  const tone = (at, len, f0, f1, gain, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len * .6); g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(.0005, at + len); o.connect(g).connect(out); o.start(at); o.stop(at + len + .02); };
  const chenda = (at, v = 1) => { burst(at, .05, 'bandpass', 2400, .8, .5 * v); tone(at, .16, 520, 330, .34 * v, 'triangle'); };
  const cymbals = (at, v = 1) => { for (const f of [412, 587, 883, 1319, 1973, 2791]) tone(at, 1.5, f * 1.004, f, .05 * v, 'square'); burst(at, .9, 'highpass', 5200, .4, .2 * v); };
  const tick = at => burst(at, .018, 'bandpass', 3300, 3, .32);
  const bell = at => { tone(at, 1.1, 1568, 1568, .16); tone(at, .7, 4180, 4180, .05); };
  return { chenda, cymbals, tick, bell, print: at => { for (let i = 0; i < 26; i++) burst(at + i * .0577, .04, 'bandpass', i % 2 ? 1500 : 1900, 2.4, .26); },
    draw(at, from, far) {
      far.forEach((n, i) => { let was = 0, last = -1; for (let k = 0; k <= 1; k += .002) { const p = Math.floor(from[i] + n * ease(k)), t = k * stop(i); if (p !== was) { if (t - last > .05) { tick(at + t); last = t; } was = p; } } chenda(at + stop(i), .7 + i * .08); });
      const end = at + stop(5); cymbals(end); for (let i = 0; i < 10; i++) chenda(end + .16 + i * .075, .35 + i * .05); cymbals(end + .95, .8);
    } };
}
let ac, music;
const listen = () => { const A = window.AudioContext || window.webkitAudioContext; if (!ac && A) { ac = new A(); const v = ac.createGain(); v.gain.value = .85; v.connect(ac.destination); music = band(ac, v); } ac?.resume(); };

// ---- the draw
let busy = false, turns = 0;
push.addEventListener('click', () => {
  if (busy) return; busy = true; listen();
  const from = pos.map(p => p % 10), far = from.map((p, i) => (date[i] - p + 10) % 10 + (still ? 0 : 20 + i * 10)), t0 = performance.now(), hit = new Set();
  if (!still) { root.classList.add('turning'); speak(['കറങ്ങുന്നു…', 'Turning']); music?.draw(ac.currentTime + .03, from, far); }
  requestAnimationFrame(function go(now) {
    from.forEach((p, i) => {
      const k = still ? 1 : Math.min(1, Math.max(0, now - t0) / 1000 / stop(i)); pos[i] = p + far[i] * ease(k); if (k === 1) pos[i] = date[i]; turn(i);
      if (k === 1 && !hit.has(i)) { hit.add(i); wheels[i].classList.add('hit'); setTimeout(() => wheels[i].classList.remove('hit'), 600); }
    });
    if (hit.size < 6) return requestAnimationFrame(go);
    root.classList.remove('turning'); speak(LINES[Math.min(turns, 2)]); push.textContent = 'Again';
    turns++ ? busy = false : print();
  });
});
if (location.hash === '#open') { date.forEach((d, i) => { pos[i] = d; turn(i); }); turns = 1; speak(LINES[0]); push.textContent = 'Again'; root.classList.add('open'); }
function print() {
  root.classList.add('open');
  if (still) { busy = false; return; }
  music?.print(ac.currentTime + .1);
  $('.ticket').animate([{ transform: 'translateY(103%)' }, { transform: 'none' }], { duration: 1500, delay: 100, fill: 'backwards', easing: 'steps(26)' }).onfinish = () => { music?.bell(ac.currentTime); music?.bell(ac.currentTime + .22); busy = false; bits(); };
}
function bits() { // torn paper in the air
  const stage = $('.stage'), H = stage.clientHeight + 40;
  for (let i = 0; i < 44; i++) {
    const b = document.createElement('i'), x = Math.random(); b.className = 'bit'; b.style.cssText = `left:${x * 100}%;background:${['#ff2e93', '#0a9b53', '#0a86d8', '#fff', '#7a2bd0', '#ff7a00'][i % 6]}`; stage.append(b);
    b.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - .5) * 160}px,${H}px) rotate(${(Math.random() - .5) * 1400}deg) rotateX(${Math.random() * 900}deg)` }], { duration: 1500 + Math.random() * 1500, delay: Math.random() * 500, fill: 'backwards', easing: 'cubic-bezier(.3,.2,.7,1)' }).onfinish = () => b.remove();
  }
}

// ---- the guest's own ticket
export const number = name => String([...name.trim().toLowerCase()].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % 1e6).padStart(6, '0');
const form = $('form'), hidden = form.elements.Ticket;
form.addEventListener('input', () => {
  const name = form.elements.Name.value.trim(), seats = form.elements.Seats.value, no = seats.startsWith('Sorry');
  hidden.disabled = !name || no; hidden.value = `GS ${number(name)}`;
  $('.no6').textContent = name && !no ? hidden.value : 'GS ••••••'; $('.who').textContent = name || 'Your name';
  $('.seats').textContent = no ? 'We will miss you' : seats ? `Admit ${seats}` : 'Kalyana Bumper 2027';
});
if ($('[data-countdown]').textContent === '1') { const l = $('.left'); l.innerHTML = '<span class="ml" lang="ml">നാളെയാണ്! നാളെയാണ്!</span> This time it really is tomorrow.'; }
