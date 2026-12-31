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
// The song belongs to the car. Whatever started it (a phone coming back from a call, a slow connection catching up), outside a drive it is muted and stopped at once.
const inCar = () => !!songKey && !G.muted && !G.hold;
let priming = false;
function carOnly() { if (inCar()) return; if (!song.muted) song.muted = true; if (!song.paused && !priming) song.pause(); }
for (const e of ['play', 'playing', 'timeupdate']) song.addEventListener(e, carOnly);
// If a source fails, try the next one. With none left the radio just stays silent and the game carries on.
song.addEventListener('error', () => {
  const f = CONFIG.song.files[++songTry]; if (!f) { songOK = false; return; }
  song.src = f; if (songKey) { const k = songKey; songKey = null; radio(k); }
});
function unlock() {
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  if (ac && ac.state === 'suspended') ac.resume();
  if (inCar() && song.paused && songOK) { song.muted = false; song.play().catch(() => {}); }
}
// Phones only allow sound that a finished tap started, so wake the song up on the first one.
let primed = false;
function prime() {
  unlock(); if (G.hold || primed || songKey || !songOK) return; primed = true; song.muted = true;
  priming = true; const done = () => { priming = false; carOnly(); }; setTimeout(done, 4000); // silent either way: only radio() turns the sound up
  song.play().then(done, done);
}
addEventListener('click', prime); addEventListener('touchend', prime);
function mute() { G.muted = !G.muted; if (G.muted) song.pause(); else if (inCar() && songOK) { song.muted = false; song.play().catch(() => {}); } }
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
  if (key === songKey) return carOnly(); songKey = key; song.pause();
  if (!key || !songOK) return carOnly(); seekTo(key);
  if (inCar()) { song.muted = false; song.play().catch(() => {}); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) song.pause(); else if (inCar() && songOK) { song.muted = false; song.play().catch(() => {}); } else carOnly(); });

/* ---------- input ---------- */
const P = { down: false, x: 0, y: 0, sx: 0, sy: 0 };
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
cv.addEventListener('pointerdown', e => {
  unlock(); if (pending !== null) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const [x, y] = pos(e); Object.assign(P, { down: true, at: e.timeStamp, x, y, sx: x, sy: y, swiped: false });
  for (const b of [...G.buttons].reverse()) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { P.swiped = true; SFX.tap(); return b.cb(); }
  if (G.hold) return;
  G.scene.down && G.scene.down(x, y);
});
cv.addEventListener('pointermove', e => {
  if (!P.down || G.hold) return; const [x, y] = pos(e); const px = P.x, py = P.y, ms = clamp(e.timeStamp - (P.at || 0), 4, 60); P.x = x; P.y = y; P.at = e.timeStamp;
  G.scene.move && G.scene.move(x, y, x - px, y - py, ms);
  const dx = x - P.sx, dy = y - P.sy;
  if (!P.swiped && Math.hypot(dx, dy) > 28) { P.swiped = true; G.scene.swipe && G.scene.swipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); }
});
const lift = () => { if (P.down) { P.down = false; if (!G.hold) G.scene.up && G.scene.up(P.x, P.y); } };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
addEventListener('keydown', e => {
  const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; unlock();
  if (e.key === 'Escape' || e.key === 'p') return pause(!G.hold);
  if (G.hold && k) return;
  if (k) G.scene.swipe && G.scene.swipe(k); else if (e.key === ' ' || e.key === 'Enter') { const b = G.buttons.find(b => b.main); if (b) b.cb(); else if (!G.hold) G.scene.down && G.scene.down(200, H / 2); }
});
function button(label, x, y, w, h, cb, col = '#ff5a4e', main) {
  G.buttons.push({ x, y, w, h, cb, main }); box(x, y + 5, w, h, h / 2, INK, 4); box(x, y, w, h, h / 2, col, 4);
  c.save(); c.beginPath(); c.roundRect(x + 10, y + 5, w - 20, h * .28, h * .14); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
  txt(label, x + w / 2, y + h / 2 + 1, h * .44, { col: '#fff', edge: INK, edgeW: 5, max: w - 26 });
}

/* ---------- particles ---------- */
function spray(x, y, n, cols, sp = 220, o = {}) { for (let i = 0; i < (calm ? n / 3 : n); i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .4, l: rnd(.5, 1.1), r: rnd(3, 8), a: rnd(0, 6), col: pick(cols), g: o.g ?? 500 }); } }
function confetti() { if (Math.random() < (calm ? .08 : .4)) G.parts.push({ x: rnd(0, W), y: -10, vx: rnd(-30, 30), vy: rnd(90, 170), l: 6, r: rnd(4, 8), a: rnd(0, 6), col: pick(['#ff5a8a', '#ffd23f', '#4aa3df', '#56bd6c', '#b567c9']), g: 20 }); }
function parts(dt) {
  G.parts = G.parts.filter(p => (p.l -= dt) > 0 && p.y < H + 20);
  for (const p of G.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 5; at(p.x, p.y, 1, p.a, () => box(-p.r, -p.r * .6, p.r * 2, p.r * 1.2, 1.5, p.col, 1.5)); }
}

/* ---------- mini game frame ---------- */
// The funny fail plays out (a tap skips to the end of it), then the player picks: try again or carry on with the story.
const failTime = g => g.failTime || 2.4;
function failScreen(g, t, again, on) {
  const d = failTime(g), up = ease((t - d) * 3); g.fail(t);
  if (up > 0) { c.save(); c.beginPath(); c.rect(-20, -20, W + 40, H - 146); c.clip(); c.translate(0, -56 * up); g.fail(t); c.restore(); } // slide the scene up so the caption does not cover anyone's feet
  caption(g.failText, H - 106 - 66 * up);
  if (t < d) { if (t > .5) txt('Tap to skip ahead', 200, H - 14, 14, { body: 1, col: '#fff', edge: INK, edgeW: 5 }); return; }
  c.save(); c.translate(0, (1 - up) * 90); button('Retry', 24, H - 74, 170, 54, again, '#ff8a3c'); button('Continue', 206, H - 74, 170, 54, on, '#3fa35b', true); c.restore();
}
function mini(g) {
  let s, ph = 'intro', t = 0, won = false;
  const hud = () => {
    const f = clamp(g.bar ? g.bar(s) : s.left / g.time, 0, 1); box(56, 14, 286, 22, 11, '#fff', 4);
    c.save(); c.beginPath(); c.roundRect(58, 16, 282, 18, 9); c.clip(); rect(58, 16, 282 * f, 18, f < .25 ? '#ff5a4e' : '#56bd6c'); c.restore();
    dot(36, 25, 17, '#ffd23f', 4); line([[36, 25], [36, 15]], 3); line([[36, 25], [36 + Math.sin(f * TAU) * -8, 25 - Math.cos(f * TAU) * 8]], 3);
  };
  const end = w => { if (ph !== 'play') return; won = w; ph = 'end'; t = 0; s.over = w ? 'won' : 'lost'; G.results[g.id] = w; w ? SFX.win() : SFX.lose(); if (w) spray(200, H * .42, 40, ['#ff5a8a', '#ffd23f', '#4aa3df', '#56bd6c'], 420); };
  return {
    id: g.id, g, get s() { return s; }, get phase() { return ph; }, end,
    enter() { s = { t: 0, ramp: 0, left: g.time, end }; ph = 'intro'; t = 0; g.init(s); radio(g.song || null); },
    update(dt) {
      t += dt;
      if (ph === 'play') { s.t += dt; s.ramp = Math.min(1, s.t / g.time); s.left -= dt; g.update(s, dt); if (s.left <= 0 && ph === 'play') end(g.timeUp ? g.timeUp(s) : false); }
      if (ph === 'end') s.et = t;
      if (ph === 'end' && t > 1.7) { if (won || (g.lateFail && !G.solo)) next(); else { ph = 'fail'; t = 0; if (!g.song) radio(null); } }
    },
    draw() {
      if (ph === 'fail') {
return failScreen(g, t, () => jump(G.i), next);
      }
      g.draw(s, ph === 'play');
      if (ph === 'play') hud();
      if (ph === 'intro') {
        rect(-20, -20, W + 40, H + 40, 'rgba(42,26,58,.55)');
        const k = pop(t * 2.2), h = 356; at(200, H / 2 - 20, k, 0, () => {
          box(-172, -h / 2 + 7, 344, h, 26, INK, 0); box(-172, -h / 2, 344, h, 26, '#fff6df', 5);
          at(0, -h / 2 + 4, 1, -.03, () => { box(-150, -26, 300, 52, 14, g.col || '#ff5a4e', 5); txt(g.name, 0, 1, 31, { col: '#fff', edge: INK, edgeW: 7, max: 270 }); });
          g.icon(t); const L = wrap(g.how, 292, 19, 1); L.forEach((l, i) => txt(l, 0, 30 + i * 25 - L.length * 5, 19, { body: 1 }));
        });
        if (t > .35) button("Let's go", 110, H / 2 + 86, 180, 54, () => { if (ph === 'intro') { ph = 'play'; t = 0; } }, '#3fa35b', true);
      }
      if (ph === 'end') { const k = pop(t * 2.4); at(200, H * .42, k, -.06, () => { burst(0, 0, 150, won ? '#ffd23f' : '#c9bfd6', 14, t * .3); txt(won ? pick2(g.winText, 0) : 'Oh no!', 0, 0, 44, { col: '#fff', edge: INK, edgeW: 11, max: 230 }); }); }
    },
    down(x, y) { if (ph === 'play') g.down && g.down(s, x, y); else if (ph === 'fail' && t > .5) t = Math.max(t, failTime(g)); },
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
    id, sound: !o.quiet, get beat() { return b; }, get waits() { return !!beats[b].hold && !beats[b].skip; }, over() { beats[b].over && beats[b].over(t); },
    fwd, enter() { b = 0; t = 0; radio(o.song || null); beats[0].on && beats[0].on(); },
    update(dt) { t += dt; const q = beats[b]; if (!q.hold && t > (q.time || 4.5)) fwd(); },
    draw() { const q = beats[b]; q.draw(t); const say = typeof q.say === 'function' ? q.say() : q.say; if (say) caption(say); if (!q.hold && t > .6) txt('Tap to skip ahead', 200, H - 14, 14, { body: 1, col: '#fff', edge: INK, edgeW: 5 }); },
    down() { if (beats[b].hold && beats[b].skip) { if (t > .5) t = Math.max(t, beats[b].skip); return; } if (t > .5 && !beats[b].hold) { SFX.tap(); fwd(); } },
  };
}

/* ---------- pause ----------
   Keeps a picture of the frozen moment and stops stepping, so every timer, the action and the song carry on from the same spot. */
const canPause = () => !G.hold && pending === null && !G.scene.waits && !/^(title|score)$/.test(G.scene.id);
function pause(on) {
  if (on === !!G.hold || (on && !canPause())) return;
  P.down = false; G.scene.up && on && G.scene.up(P.x, P.y); // let go of anything being dragged
  if (on) { const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height; f.getContext('2d').drawImage(cv, 0, 0); G.hold = f; song.pause(); }
  else { G.hold = null; if (inCar() && songOK) { song.muted = false; song.play().catch(() => {}); } }
}
function pauseButton() {
  box(356, 8, 34, 34, 11, '#fff6df', 3.5); for (const x of [366, 375.5]) rect(x, 17, 5, 16, INK);
  G.buttons.push({ x: 344, y: 0, w: 56, h: 50, cb: () => pause(true) });
}
function drawPause() {
  G.buttons = []; c.setTransform(G.k, 0, 0, G.k, 0, 0); c.drawImage(G.hold, 0, 0, W, H); rect(-5, -5, W + 10, H + 10, 'rgba(42,26,58,.6)');
const y = H / 2 - 158; box(28, y + 7, 344, 322, 26, INK, 0); box(28, y, 344, 322, 26, '#fff6df', 5);
  at(200, y + 4, 1, -.03, () => { box(-110, -26, 220, 52, 14, '#4aa3df', 5); txt('Paused', 0, 1, 31, { col: '#fff', edge: INK, edgeW: 7 }); });
  txt('Take your time. Nothing moves until you do.', 200, y + 62, 18, { body: 1, max: 304 });
  button('Keep going', 90, y + 92, 220, 58, () => pause(false), '#3fa35b', true); button(G.muted ? 'Sound: off' : 'Sound: on', 110, y + 168, 180, 48, mute, '#b567c9');
  button('Main menu', 110, y + 240, 180, 48, () => { P.down = false; radio(null); G.hold = null; G.solo = false; jump(0); }, '#ff8a3c');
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
  const ps = canPause(); if (ps) pauseButton();
  if (G.scene.sound) { c.save(); if (ps) c.translate(-46, -4); box(352, 12, 36, 36, 12, '#fff6df', 3.5); poly([[360, 26], [366, 26], [373, 19], [373, 41], [366, 34], [360, 34]], INK, 1); if (G.muted) line([[377, 25], [384, 35]], 3); else { c.beginPath(); c.arc(374, 30, 7, -.9, .9); paint(null, 3); } c.restore(); G.buttons.push({ x: ps ? 298 : 344, y: ps ? 0 : 4, w: ps ? 46 : 52, h: 52, cb: mute }); }
  if (pending !== null) { G.buttons = []; const r = Math.hypot(W, H) * .6, q = r * (wipe < 1 ? 1 - ease(wipe) : ease(wipe - 1)); c.beginPath(); c.rect(-5, -5, W + 10, H + 10); c.arc(200, H * .45, Math.max(q, .01), 0, TAU, true); c.fillStyle = INK; c.fill(); }
}
let last = 0;
function frame(n) {
  requestAnimationFrame(frame); carOnly(); // first, so one bad frame can never freeze the game
  const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (G.paused) return; if (G.hold) drawPause(); else { step(dt); draw(dt); }
}
