// Loop, input, sound and the frame every mini game runs in.
const G = { i: 0, scene: null, results: {}, buttons: [], paused: false, shake: 0, parts: [] };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scale = 1;
function resize() {
  const w = innerWidth, h = innerHeight; H = clamp(Math.round(W * h / w), 600, 880);
  scale = Math.min(w / W, h / H); const d = Math.min(devicePixelRatio || 1, 2.5);
  cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px';
  cv.width = Math.round(W * scale * d); cv.height = Math.round(H * scale * d); G.k = cv.width / W;
  const e = document.getElementById('credit'); e.style.width = W * scale + 'px'; e.style.fontSize = 13 * scale + 'px'; e.style.top = (h - H * scale) / 2 + (H - 146) * scale + 'px';
}
addEventListener('resize', resize); resize();

/* ---------- sound ---------- */
let ac; const song = new Audio(); song.preload = 'none'; song.src = CONFIG.song.files[0];
let songKey = null, songOK = true, songTry = 0;
// If a source fails, try the next one. With none left the radio just stays silent and the game carries on.
song.addEventListener('error', () => {
  const f = CONFIG.song.files[++songTry]; if (!f) { songOK = false; return; }
  song.src = f; if (songKey) { const k = songKey; songKey = null; radio(k); }
});
function unlock() {
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (ac && ac.state === 'suspended') ac.resume();
  if (songKey && song.paused && songOK && !G.muted) song.play().catch(() => {});
}
// Phones only allow sound that a finished tap started, so wake the song up on the first one.
let primed = false;
function prime() {
  unlock(); if (primed || songKey || !songOK) return; primed = true; song.muted = true;
  const done = () => { if (!songKey) song.pause(); song.muted = false; };
  song.play().then(done, done);
}
addEventListener('click', prime); addEventListener('touchend', prime);
function mute() { G.muted = !G.muted; if (G.muted) song.pause(); else if (songKey && songOK) song.play().catch(() => {}); }
function tone(f, d = .12, type = 'square', v = .06, to) {
  if (!ac || G.muted) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
  g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d);
}
const SFX = {
  tap: () => tone(520, .06, 'triangle', .1), good: () => { tone(660, .09); setTimeout(() => tone(990, .14), 80); }, bad: () => tone(190, .25, 'sawtooth', .07, 90),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .18), i * 100)), lose: () => [392, 370, 349, 262].forEach((f, i) => setTimeout(() => tone(f, .26, 'triangle', .12), i * 170)),
  boom: () => tone(150, .3, 'sawtooth', .09, 40), chop: () => tone(300, .05, 'square', .07, 140),
};
// Moves the untouched recording to a trip's own starting point.
function seekTo(key) {
  const s = CONFIG.song.starts[key], go = () => { if ((songKey || key) === key && Math.abs(song.currentTime - s) > .5) try { song.currentTime = s; } catch (e) {} };
  if (song.readyState) go(); else { song.addEventListener('loadedmetadata', go, { once: true }); if (song.networkState !== 2) song.load(); }
}
function cue(key) { if (key && songOK && !songKey) { song.preload = 'auto'; seekTo(key); } }
function radio(key) {
  if (key === songKey) return; songKey = key; song.pause();
  if (!key || !songOK) return; song.muted = false; seekTo(key);
  if (!G.muted) song.play().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (document.hidden) song.pause(); else if (songKey && !G.muted && songOK) song.play().catch(() => {}); });

/* ---------- input ---------- */
const P = { down: false, x: 0, y: 0, sx: 0, sy: 0 };
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
cv.addEventListener('pointerdown', e => {
  unlock(); if (pending !== null) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const [x, y] = pos(e); Object.assign(P, { down: true, at: e.timeStamp, x, y, sx: x, sy: y, swiped: false });
  for (const b of [...G.buttons].reverse()) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { P.swiped = true; SFX.tap(); return b.cb(); }
  G.scene.down && G.scene.down(x, y);
});
cv.addEventListener('pointermove', e => {
  if (!P.down) return; const [x, y] = pos(e); const px = P.x, py = P.y, ms = clamp(e.timeStamp - (P.at || 0), 4, 60); P.x = x; P.y = y; P.at = e.timeStamp;
  G.scene.move && G.scene.move(x, y, x - px, y - py, ms);
  const dx = x - P.sx, dy = y - P.sy;
  if (!P.swiped && Math.hypot(dx, dy) > 28) { P.swiped = true; G.scene.swipe && G.scene.swipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); }
});
const lift = () => { if (P.down) { P.down = false; G.scene.up && G.scene.up(P.x, P.y); } };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
addEventListener('keydown', e => {
  const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; unlock();
  if (k) G.scene.swipe && G.scene.swipe(k); else if (e.key === ' ' || e.key === 'Enter') { const b = G.buttons.find(b => b.main); if (b) b.cb(); else G.scene.down && G.scene.down(200, H / 2); }
});
function button(label, x, y, w, h, cb, col = '#ff5a4e', main) {
  G.buttons.push({ x, y, w, h, cb, main }); box(x, y + 5, w, h, h / 2, INK, 4); box(x, y, w, h, h / 2, col, 4);
  c.save(); c.beginPath(); c.roundRect(x + 10, y + 5, w - 20, h * .28, h * .14); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
  txt(label, x + w / 2, y + h / 2 + 1, h * .44, { col: '#fff', edge: INK, edgeW: 5, max: w - 26 });
}

/* ---------- tilt ----------
   Phones only. iPhones want a secure page, a finished tap and a yes in their own prompt. Anything short of that falls back to swiping. */
const Tilt = {
  can: 'ontouchstart' in window && 'DeviceOrientationEvent' in window && isSecureContext && self === top, on: false, busy: false, failed: false, deg: 0, raw: null, zero: 0, want: null,
  read(e) { if (e.gamma == null || e.beta == null) return; const R = Math.PI / 180; Tilt.raw = Math.asin(clamp(Math.cos(e.beta * R) * Math.sin(e.gamma * R), -1, 1)) / R; Tilt.deg = clamp(Tilt.raw - Tilt.zero, -35, 35); }, // sideways lean, right side down is positive
  level() { Tilt.zero = clamp(Tilt.raw || 0, -20, 20); Tilt.deg = 0; }, // however it is held now counts as level
  async ask() {
    Tilt.busy = true; let ok = false;
    try {
      const D = DeviceOrientationEvent; if (!D.requestPermission || await D.requestPermission() !== 'denied') {
        addEventListener('deviceorientation', Tilt.read); for (let i = 0; i < 12 && Tilt.raw === null; i++) await new Promise(r => setTimeout(r, 100)); ok = Tilt.raw !== null; // silence means there is no sensor
      }
    } catch (e) {}
    if (!ok) removeEventListener('deviceorientation', Tilt.read); Tilt.on = ok; Tilt.failed = !ok; Tilt.busy = false; return ok;
  },
};
addEventListener('click', () => { const w = Tilt.want; Tilt.want = null; if (w) Tilt.ask().then(w); });

/* ---------- particles ---------- */
function spray(x, y, n, cols, sp = 220, o = {}) { for (let i = 0; i < (calm ? n / 3 : n); i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .4, l: rnd(.5, 1.1), r: rnd(3, 8), a: rnd(0, 6), col: pick(cols), g: o.g ?? 500 }); } }
function confetti() { if (Math.random() < (calm ? .08 : .4)) G.parts.push({ x: rnd(0, W), y: -10, vx: rnd(-30, 30), vy: rnd(90, 170), l: 6, r: rnd(4, 8), a: rnd(0, 6), col: pick(['#ff5a8a', '#ffd23f', '#4aa3df', '#56bd6c', '#b567c9']), g: 20 }); }
function parts(dt) {
  G.parts = G.parts.filter(p => (p.l -= dt) > 0 && p.y < H + 20);
  for (const p of G.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 5; at(p.x, p.y, 1, p.a, () => box(-p.r, -p.r * .6, p.r * 2, p.r * 1.2, 1.5, p.col, 1.5)); }
}

/* ---------- mini game frame ---------- */
function mini(g) {
  let s, ph = 'intro', t = 0, won = false;
  const hud = () => {
    const f = clamp(g.bar ? g.bar(s) : s.left / g.time, 0, 1); box(56, 14, 328, 22, 11, '#fff', 4);
    c.save(); c.beginPath(); c.roundRect(58, 16, 324, 18, 9); c.clip(); rect(58, 16, 324 * f, 18, f < .25 ? '#ff5a4e' : '#56bd6c'); c.restore();
    dot(36, 25, 17, '#ffd23f', 4); line([[36, 25], [36, 15]], 3); line([[36, 25], [36 + Math.sin(f * TAU) * -8, 25 - Math.cos(f * TAU) * 8]], 3);
  };
  const end = w => { if (ph !== 'play') return; won = w; ph = 'end'; t = 0; s.over = w ? 'won' : 'lost'; G.results[g.id] = w; w ? SFX.win() : SFX.lose(); if (w) spray(200, H * .42, 40, ['#ff5a8a', '#ffd23f', '#4aa3df', '#56bd6c'], 420); };
  return {
    id: g.id, g, get s() { return s; }, get phase() { return ph; }, end,
    enter() { s = { t: 0, left: g.time, end }; ph = 'intro'; t = 0; g.init(s); radio(g.song || null); },
    update(dt) {
      t += dt;
      if (ph === 'play') { s.t += dt; s.left -= dt; g.update(s, dt); if (s.left <= 0 && ph === 'play') end(g.timeUp ? g.timeUp(s) : false); }
      if (ph === 'end') s.et = t;
      if (ph === 'end' && t > 1.7) { if (won || (g.lateFail && !G.solo)) next(); else { ph = 'fail'; t = 0; if (!g.song) radio(null); } }
      if (ph === 'fail' && t > 6.5) next();
    },
    draw() {
      if (ph === 'fail') {
        g.fail(t); caption(g.failText); if (t > .3) txt('Tap to carry on', 200, H - 16, 15, { body: 1, col: '#fff', edge: INK, edgeW: 5 }); return;
      }
      g.draw(s, ph === 'play');
      if (ph === 'play') hud();
      if (ph === 'intro') {
        rect(-20, -20, W + 40, H + 40, 'rgba(42,26,58,.55)');
        const k = pop(t * 2.2), h = 356; at(200, H / 2 - 20, k, 0, () => {
          box(-172, -h / 2 + 7, 344, h, 26, INK, 0); box(-172, -h / 2, 344, h, 26, '#fff6df', 5);
          at(0, -h / 2 + 4, 1, -.03, () => { box(-150, -26, 300, 52, 14, g.col || '#ff5a4e', 5); txt(g.name, 0, 1, 31, { col: '#fff', edge: INK, edgeW: 7, max: 270 }); });
          g.icon(t); const L = wrap(Tilt.failed && g.tilt ? 'No tilt on this phone right now, so swipe instead. ' + g.howSwipe : g.tilt && Tilt.can ? g.howTilt : g.how, 292, 19, 1); L.forEach((l, i) => txt(l, 0, 30 + i * 25 - L.length * 5, 19, { body: 1 }));
        });
        const start = tilt => { if (ph !== 'intro') return; s.tilt = tilt; if (tilt) Tilt.level(); ph = 'play'; t = 0; }, scene = s;
        if (t > .35 && g.tilt && Tilt.can && !Tilt.failed) {
          if (Tilt.busy) txt('Waiting for your phone...', 200, H / 2 + 112, 19, { body: 1 });
          else { button('Tilt', 46, H / 2 + 86, 148, 54, () => { Tilt.want = ok => { if (ok && s === scene) start(true); }; }, '#3fa35b', true); button('Swipe', 206, H / 2 + 86, 148, 54, () => start(false), '#4aa3df'); }
        } else if (t > .35) button("Let's go", 110, H / 2 + 86, 180, 54, () => start(false), '#3fa35b', true);
      }
      if (ph === 'end') { const k = pop(t * 2.4); at(200, H * .42, k, -.06, () => { burst(0, 0, 150, won ? '#ffd23f' : '#c9bfd6', 14, t * .3); txt(won ? pick2(g.winText, 0) : 'Oh no!', 0, 0, 44, { col: '#fff', edge: INK, edgeW: 11, max: 230 }); }); }
    },
    down(x, y) { if (ph === 'play') g.down && g.down(s, x, y); else if (ph === 'fail' && t > .5) next(); },
    move(x, y, dx, dy, ms) { if (ph === 'play') g.move && g.move(s, x, y, dx, dy, ms); },
    up(x, y) { if (ph === 'play') g.up && g.up(s, x, y); },
    swipe(d) { if (ph === 'play') g.swipe && g.swipe(s, d); },
  };
}
const pick2 = (a, i) => Array.isArray(a) ? a[i] : a || 'Nailed it!';

/* ---------- story scene: list of beats, tap to move on ---------- */
function story(id, beats, o = {}) {
  let b = 0, t = 0;
  const fwd = () => { if (b === beats.length - 1) return next(); t = 0; b++; beats[b].on && beats[b].on(); }; // the last beat stays up while the scene wipes away
  return {
    id, sound: !o.quiet, get beat() { return b; }, over() { beats[b].over && beats[b].over(t); },
    enter() { b = 0; t = 0; radio(o.song || null); beats[0].on && beats[0].on(); },
    update(dt) { t += dt; const q = beats[b]; if (!q.hold && t > (q.time || 4.5)) fwd(); },
    draw() { const q = beats[b]; q.draw(t); const say = typeof q.say === 'function' ? q.say() : q.say; if (say) caption(say); if (!q.hold && t > .6) txt('Tap to skip ahead', 200, H - 14, 14, { body: 1, col: '#fff', edge: INK, edgeW: 5 }); },
    down() { if (t > .5 && !beats[b].hold) { SFX.tap(); fwd(); } },
  };
}

/* ---------- loop ---------- */
const credit = document.getElementById('credit');
let SCENES = [], wipe = 0, pending = null;
function go(i) { G.i = i; credit.hidden = SCENES[i].id !== 'score'; G.parts = []; G.buttons = []; G.scene = SCENES[i]; G.scene.enter && G.scene.enter(); cue(CONFIG.song.cue[G.scene.id]); }
function jump(i) { if (pending === null) { pending = i; wipe = 0; } }
function next() { if (pending !== null) return; const solo = G.solo; G.solo = false; jump(solo ? 0 : (G.i + 1) % SCENES.length); } // a game picked from the dev list returns to the menu
function step(dt) {
  if (pending !== null) { const a = wipe; wipe += dt * 2.6; if (a < 1 && wipe >= 1) go(pending); if (wipe >= 2) { pending = null; wipe = 0; } }
  if (pending === null || wipe >= 1) G.scene.update && G.scene.update(dt);
  G.shake = Math.max(0, G.shake - dt * 30);
}
function draw(dt) {
  G.buttons = []; c.setTransform(G.k, 0, 0, G.k, 0, 0); c.clearRect(0, 0, W, H); c.save();
  if (G.shake && !calm) c.translate(rnd(-1, 1) * G.shake, rnd(-1, 1) * G.shake);
  G.scene.draw(); parts(dt); G.scene.over && G.scene.over(); c.restore();
  if (G.scene.sound) { box(352, 12, 36, 36, 12, '#fff6df', 3.5); poly([[360, 26], [366, 26], [373, 19], [373, 41], [366, 34], [360, 34]], INK, 1); if (G.muted) line([[377, 25], [384, 35]], 3); else { c.beginPath(); c.arc(374, 30, 7, -.9, .9); paint(null, 3); } G.buttons.push({ x: 344, y: 4, w: 52, h: 52, cb: mute }); }
  if (pending !== null) { G.buttons = []; const r = Math.hypot(W, H) * .6, q = r * (wipe < 1 ? 1 - ease(wipe) : ease(wipe - 1)); c.beginPath(); c.rect(-5, -5, W + 10, H + 10); c.arc(200, H * .45, Math.max(q, .01), 0, TAU, true); c.fillStyle = INK; c.fill(); }
}
let last = 0;
function frame(n) {
  requestAnimationFrame(frame); // first, so one bad frame can never freeze the game
  const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (!G.paused) { step(dt); draw(dt); }
}
