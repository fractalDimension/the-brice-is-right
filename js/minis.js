// The eight mini games. Each one: init, update, draw, input, and its funny fail.
const M = {};

/* ===== driving (from inside the car) ===== */
function driving(o) {
  const hy = () => H * .33, dy = () => H * .66;
  const pt = (l, z, s) => { const k = 1 / (1 + z * 9), q = (k - .1) / .9; return [200 + (l - s.cam) * 215 * q, hy() + (dy() + 40 - hy()) * q, q]; };
  const wants = ['radio', 'coffee', 'sing'];
  const slot = i => [54 + i * 72 + 74, H - 52];
  return {
    init(s) { Object.assign(s, { lane: 0, cam: 0, obs: [], wave: .4, scroll: 0, bore: 22, want: null, wt: 1.2, hits: 0, got: 0, bump: 0, note: 0, sing: 0, mood: null, mt: 9, swiped: -9 }); s.score = 0; },
    update(s, dt) {
      const sp = lerp(.42, .66, s.ramp); s.scroll += dt * sp * 1.6; s.cam = lerp(s.cam, s.lane, 1 - Math.exp(-dt * 11)); s.bump = Math.max(0, s.bump - dt); s.note = Math.max(0, s.note - dt); s.sing = Math.max(0, s.sing - dt); s.mt += dt;
      if ((s.wave -= dt) <= 0) {
        s.wave = lerp(1.5, 1.02, s.ramp); const free = [-1, 0, 1].sort(() => Math.random() - .5);
        const n = Math.random() < (o.coast ? .15 : .5) ? 2 : 1;
        for (let i = 0; i < n; i++) s.obs.push({ l: free[i], z: 1, bad: 1, kind: o.coast ? pick(['cone', 'gull']) : pick(['car', 'car', 'van']), col: pick(['#4aa3df', '#ffd23f', '#b567c9', '#56bd6c', '#fff']) });
        if (o.coast) s.obs.push({ l: free[2], z: 1, bad: 0, kind: pick(['note', 'snack', 'taco']) });
      }
      for (const b of s.obs) {
        b.z -= dt * sp; if (b.z < .035 && !b.done) {
          b.done = 1; if (Math.abs(b.l - s.cam) < .55) {
            if (b.bad) { s.hits++; s.bump = .5; feel(s, 'bump'); G.shake = 12; SFX.boom(); s.bore = Math.max(0, s.bore - 4); if (s.hits >= 3) return s.end(false); }
            else { s.got++; feel(s, b.kind === 'note' ? 'radio' : 'yum'); SFX.good(); spray(200, dy() - 30, 8, ['#ffd23f', '#ff5a8a'], 200); if (s.got >= o.goal) return s.end(true); }
          } else if (b.bad && s.t - s.swiped < .7 && s.mt > .5) feel(s, 'phew');
        }
      }
      s.obs = s.obs.filter(b => b.z > -.04);
      if (!o.coast) {
        s.bore += dt * 5.4; if (!s.want && (s.wt -= dt) <= 0) s.want = pick(wants.filter(w => w !== s.prev)); if (s.bore >= 100) s.end(false);
      }
    },
    timeUp: s => o.coast ? s.got >= o.goal : true,
    draw(s, play) {
      const y0 = hy(), y1 = dy();
      if (o.coast) { sky('#59c4ea', '#ffe9b8', y0); sun(100, y0 - 56, 24); c.save(); c.translate(W, 0); c.scale(-1, 1); /* heading south, so the Pacific is on the right */ poly([[210, y0 + 2], [270, y0 - 34], [330, y0 - 20], [430, y0 - 50], [430, y0 + 2]], '#c98d5b', 3); rect(-20, y0, W + 40, H, '#e9c88b'); poly([[-20, y0], [150, y0], [-20, y1 + 30]], '#3fa9d6', 0); c.restore(); }
      else { sky('#ff9a76', '#ffe3a3', y0); sun(86, y0 - 50, 26); for (const [a, b, w] of [[150, 44, 24], [176, 78, 22], [200, 96, 26], [229, 66, 24], [256, 84, 20], [280, 40, 30]]) { rect(a, y0 - b, w, b, '#b8639a'); rect(a + w * .6, y0 - b, w * .4, b, '#a05189'); } rect(-20, y0, W + 40, H, '#8a9a5b'); }
      cloud(330 - s.t * 2, y0 - 128, .8); cloud(60 + s.t * 1.5, y0 - 108, .6);
      const L = pt(-1.6, 1, s), R = pt(1.6, 1, s), L0 = pt(-1.6, 0, s), R0 = pt(1.6, 0, s); poly([[L[0], L[1]], [R[0], R[1]], [R0[0], R0[1]], [L0[0], L0[1]]], '#5d5470', 3.5);
      for (const l of [-.5, .5]) for (let i = 0; i < 9; i++) { const z = ((i / 9 - s.scroll) % 1 + 1) % 1, a = pt(l, z, s), b = pt(l, Math.min(1, z + .05), s); c.lineCap = 'butt'; line([[a[0], a[1]], [b[0], b[1]]], 1 + a[2] * 9, '#fff6df'); }
      for (let i = 5; i >= 0; i--) { const z = ((i / 6 - s.scroll * .9) % 1 + 1) % 1; for (const d of [-1, 1]) { if (o.coast && d > 0) continue; const a = pt(d * 2.35, z, s); if (a[2] > .02) palm(a[0], a[1], a[2] * 1.7, s.t); } }
      if (!o.coast) { const z = 1 - (s.t * .1 % 1), a = pt(0, z, s), k = a[2] * 1.5; if (k > .06 && z > .12) { const yy = a[1] - 190 * k; line([[a[0] - 230 * k, a[1]], [a[0] - 230 * k, yy]], 8 * k); line([[a[0] + 230 * k, a[1]], [a[0] + 230 * k, yy]], 8 * k); box(a[0] - 235 * k, yy - 60 * k, 470 * k, 74 * k, 6 * k, '#2f8f5b', 4 * k + 1); txt('LOS ANGELES', a[0], yy - 23 * k, 44 * k, { col: '#fff' }); } }
      for (const b of [...s.obs].sort((a, b) => b.z - a.z)) { const [x, y, q] = pt(b.l, b.z, s); at(x, y, q * 1.75, 0, () => thing(b, s.t)); }
      // windscreen frame and dashboard
      poly([[-20, -20], [34, -20], [-6, y1], [-20, y1]], '#4b3a66', 4); poly([[W + 20, -20], [W - 34, -20], [W + 6, y1], [W + 20, y1]], '#4b3a66', 4);
      c.beginPath(); c.moveTo(-20, y1 + 14); c.quadraticCurveTo(200, y1 - 26, W + 20, y1 + 14); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); paint('#5b4580', 4);
      c.beginPath(); c.moveTo(-20, y1 + 46); c.quadraticCurveTo(200, y1 + 14, W + 20, y1 + 46); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); paint('#46356a', 0);
      // mirror with Brice's face
      mirror(s, o.coast);
      // wheel
      const wx = 92, wy = y1 + 74; at(wx, wy, 1, (s.lane - s.cam) * .9, () => { dot(0, 0, 58, null, 17); c.beginPath(); c.arc(0, 0, 58, 0, TAU); paint(null, 10, '#8c79a8'); line([[-52, 8], [0, 8], [52, 8]], 15); line([[-50, 8], [50, 8]], 8, '#8c79a8'); dot(0, 6, 18, '#ffd23f', 4); limb(-58, 60, -55, -14, 14, BRICE.skin); limb(58, 60, 55, -14, 14, BRICE.skin); dot(-55, -16, 13, BRICE.skin); dot(55, -16, 13, BRICE.skin); });
      radioFace(174, y1 + 26, 208, s.t);
      if (o.coast) {
        box(174, y1 + 98, 208, 50, 14, '#fff6df', 4); txt(`${s.got} of ${o.goal} goodies`, 278, y1 + 124, 21); for (let i = 0; i < 3; i++) heart(304 + i * 30, H - 34, i < 3 - s.hits);
      } else {
        txt('Boredom', 176, y1 + 105, 15, { align: 'left', col: '#fff' }); box(240, y1 + 96, 142, 19, 9, '#fff', 3.5); c.save(); c.beginPath(); c.roundRect(242, y1 + 98, 138, 15, 7); c.clip(); rect(242, y1 + 98, 138 * clamp(s.bore / 100, 0, 1), 15, s.bore > 70 ? '#ff5a4e' : '#ff9d1e'); c.restore();
        wants.forEach((w, i) => { const x = 122 + i * 86, y = H - 46, on = s.want === w; if (play) G.buttons.push({ x: x - 40, y: y - 40, w: 80, h: 82, cb: () => use(s, w) }); const k = on ? 1 + Math.sin(s.t * 9) * .06 : 1; at(x, y, k, 0, () => { box(-36, -33, 72, 70, 16, on ? '#ffd23f' : '#8c79a8', 4); at(0, -4, 1.05, 0, ICON[w]); txt({ radio: 'Radio', coffee: 'Coffee', sing: 'Sing' }[w], 0, 26, 13, { col: on ? INK : '#fff' }); }); });
        for (let i = 0; i < 3; i++) heart(22 + i * 24, H - 18, i < 3 - s.hits, .8);
        if (s.want && s.bore > 30) bubble({ radio: 'I need tunes!', coffee: 'So... sleepy...', sing: 'Let me sing!' }[s.want], 292, 146, 146, 238, 122, { size: 15 });
        if (s.note) bubble(s.noteText, 262, y1 - 62, 250, 270, y1 + 22, { size: 15 });
      }
      if (s.sing) for (let i = 0; i < 4; i++) txt('♪', [84, 108, 294, 318][i], 134 - ((s.t * 60 + i * 23) % 60), 26, { col: '#ffd23f', edge: INK, edgeW: 5 });
      if (s.bump) txt('BUMP!', 200, y1 - 80, 50, { col: '#ff5a4e', edge: '#fff', edgeW: 10 });
    },
    swipe(s, d) { s.swiped = s.t; if (d === 'left') s.lane = Math.max(-1, s.lane - 1); if (d === 'right') s.lane = Math.min(1, s.lane + 1); },
  };
  function use(s, w) {
    if (w === s.want) {
      s.bore = Math.max(0, s.bore - 30); s.prev = w; s.want = null; s.wt = rnd(1, 2); SFX.good(); feel(s, w); if (w === 'sing') s.sing = 2;
      if (w === 'radio') { s.st = (s.st || 1) + 1; s.noteText = `Station ${s.st}: also Crumbling Castle!`; s.note = 2.2; }
    } else { s.bore += 5; feel(s, 'wrong'); SFX.bad(); }
  }
}
const feel = (s, m) => { s.mood = m; s.mt = 0; };
// Brice's face in the rear-view mirror: reacts to what just happened, then to the road ahead, then to how bored he is.
function mirror(s, coast) {
  const T = s.t + (s.et || 0), last = { bump: 1.1, radio: 2, coffee: 1.7, sing: 2, wrong: 1, phew: .9, yum: 1 }[s.mood] || 0, q = s.mt, m = s.over === 'won' ? 'won' : q < last ? s.mood : null;
  const danger = !m && s.obs.some(b => b.bad && !b.done && b.z < .42 && Math.abs(b.l - s.cam) < .6), dull = coast ? 0 : s.bore;
  let face = 'happy', x = 0, y = 0, r = 0, over = null; const L = { ...BRICE, gaze: [Math.sin(T * 1.3) > .5 ? 3 : Math.sin(T * 1.3) < -.6 ? -3 : 0, 0] };
  if (m === 'bump') { face = 'shock'; const k = Math.max(0, 1 - q / .8); x = Math.sin(q * 48) * 9 * k; r = Math.sin(q * 40) * .22 * k; L.gaze = [Math.sin(q * 20) * 2, Math.cos(q * 20) * 2]; over = () => { for (let i = 0; i < 4; i++) { const a = T * 6 + i * TAU / 4; burst(Math.cos(a) * 44, -28 + Math.sin(a) * 9, 7, '#ffd23f', 5, a); } }; }
  else if (m === 'sing') { L.mouth = .35 + Math.abs(Math.sin(T * 9)) * .65; L.lid = -1; x = Math.sin(T * 4.5) * 8; r = Math.sin(T * 4.5) * .2; over = () => { limb(30, 58, 17, 32, 9, '#8b8590'); dot(15, 28, 8, '#3a3148'); dot(30, 52, 9, BRICE.skin); }; }
  else if (m === 'radio') { L.lid = -1; y = Math.abs(Math.sin(T * 8)) * 8 - 2; r = Math.sin(T * 8) * .1; }
  else if (m === 'coffee') { if (q < .85) { L.lid = .5; r = -.14 * Math.min(1, q * 5); over = () => at(0, 27 - Math.sin(Math.min(1, q * 4) * 1.57) * 6, 1.05, 0, ICON.coffee); } else { face = 'shock'; L.mouth = .15; x = Math.sin(q * 60) * 1.6; } } // sip, then wide awake
  else if (m === 'wrong') { face = 'angry'; L.mouth = .1; x = Math.sin(q * 15) * 7; L.gaze = [0, 0]; }
  else if (m === 'yum') { L.lid = -1; L.mouth = .15 + Math.abs(Math.sin(T * 16)) * .3; }
  else if (m === 'phew') { face = 'worried'; L.mouth = .3; L.gaze = [0, -3]; over = () => sweat(29, -14 + q * 22); }
  else if (m === 'won') { L.lid = -1; y = -Math.abs(Math.sin(T * 9)) * 6; }
  else if (danger) { face = 'worried'; L.gaze = [0, 3]; x = Math.sin(T * 38) * 1.2; over = () => sweat(29, -16 + T * 20 % 14); }
  else if (dull > 78) { const n = T * .7 % 1; face = 'sad'; L.lid = n < .85 ? .93 : .25; y = n < .85 ? n * 15 : 0; r = n < .85 ? n * .24 : 0; over = () => { for (let i = 0; i < 3; i++) { const k = (T * .6 + i / 3) % 1; txt('z', 36 + k * 22, 2 - k * 34, 12 + k * 12, { col: '#fff', edge: INK, edgeW: 4 }); } }; } // nods off, jerks awake
  else if (dull > 55) { L.lid = .55; face = 'sad'; const w = T * .45 % 1; if (w < .45) { L.mouth = Math.sin(w / .45 * Math.PI); L.lid = .55 + L.mouth * .4; y = -L.mouth * 4; } } // yawns
  else if (dull > 36) { L.lid = .4; face = 'sad'; }
  r += clamp((s.lane - s.cam) * .3, -.3, .3); x += clamp((s.lane - s.cam) * 14, -14, 14); // leans into a lane change
  line([[200, 34], [200, 54]], 6); box(122, 46, 156, 78, 28, '#cdeeff', 4); c.save(); c.beginPath(); c.roundRect(124, 48, 152, 74, 26); c.clip(); box(108, 104, 46, 40, 14, '#8c79a8', 3); box(246, 104, 46, 40, 14, '#8c79a8', 3);
  at(200 + x, 88 + y, .98, r, () => { box(-40, 28, 80, 50, 14, BRICE.shirt); head(0, 0, L, face, T); over && over(); }); c.restore();
}
function sweat(x, y) { c.beginPath(); c.moveTo(x, y - 9); c.quadraticCurveTo(x + 7, y + 2, x, y + 5); c.quadraticCurveTo(x - 7, y + 2, x, y - 9); paint('#7fd0f5', 2.5); }
function heart(x, y, on, k = 1) { at(x, y, k, 0, () => { c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-18, -4, -9, -15, 0, -6); c.bezierCurveTo(9, -15, 18, -4, 0, 9); paint(on ? '#ff5a4e' : '#6d5a8a', 3); }); }
function radioFace(x, y, w, t) {
  box(x, y, w, 62, 12, '#2f2447', 4); box(x + 10, y + 8, w - 20, 32, 6, '#a8f0c0', 3); c.save(); c.beginPath(); c.rect(x + 12, y + 10, w - 24, 28); c.clip();
  const s = 'King Gizzard & the Lizard Wizard  ♪  Crumbling Castle  ♪  '; c.font = `17px ${TITLE}`; const q = c.measureText(s).width, o = (t * 42) % q; txt(s, x + 14 - o, y + 25, 17, { align: 'left', col: '#1f5a3c' }); txt(s, x + 14 - o + q, y + 25, 17, { align: 'left', col: '#1f5a3c' }); c.restore();
  for (let i = 0; i < 9; i++) rect(x + 14 + i * 9, y + 56 - (3 + Math.abs(Math.sin(t * 6 + i * 1.7)) * 9), 6, 3 + Math.abs(Math.sin(t * 6 + i * 1.7)) * 9, '#ff5a8a'); dot(x + w - 20, y + 51, 5.5, '#ffd23f', 2.5); dot(x + w - 40, y + 51, 5.5, '#ffd23f', 2.5);
}
// Back shell, fillings peeking over the fold, then the toasted front shell.
function taco() {
  const half = (r, dx, dy) => { c.beginPath(); c.moveTo(-r + dx, 16 + dy); c.bezierCurveTo(-r + dx, -r * .95 + dy, r + dx, -r * .95 + dy, r + dx, 16 + dy); c.quadraticCurveTo(r + dx, 20 + dy, r - 5 + dx, 20 + dy); c.lineTo(-r + 5 + dx, 20 + dy); c.quadraticCurveTo(-r + dx, 20 + dy, -r + dx, 16 + dy); c.closePath(); };
  half(30, 3, -7); paint('#e39a2d', 3);
  c.beginPath(); c.moveTo(-31, 8); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8), m = Math.PI * (1 - (i - .5) / 8); c.quadraticCurveTo(Math.cos(m) * 39, 6 - Math.sin(m) * 33, Math.cos(a) * 31, 6 - Math.sin(a) * 24); } c.closePath(); paint('#6fcf5f', 2.5); // frilly lettuce
  for (const [x, q, k] of [[-19, -9, '#8a4b2c'], [-7, -17, '#8a4b2c'], [7, -17, '#8a4b2c'], [20, -9, '#8a4b2c']]) dot(x, q, 6.5, k, 2);
  for (const [x, q] of [[-13, -15], [14, -14]]) box(x - 5, q - 6, 10, 10, 2.5, '#ff5a4e', 2); for (const [x, q, a] of [[-24, -4, -.9], [-1, -20, .15], [6, -13, -.5], [25, -3, .9]]) at(x, q, 1, a, () => box(-2.5, -7, 5, 14, 1.5, '#ffe14d', 1.6)); // tomato and cheese
  half(29, -1, 2); paint('#ffc53d', 3); for (const [x, q, k] of [[-15, 9, 2.2], [-5, -4, 1.7], [4, 11, 2], [12, 1, 2.3], [19, 13, 1.6], [-8, 15, 1.5]]) dot(x, q, k, '#d98a22', 0);
  c.beginPath(); c.moveTo(-22, 8); c.quadraticCurveTo(-17, -8, -4, -11); paint(null, 3, 'rgba(255,255,255,.65)');
}
function thing(b, t) {
  dot(0, 0, 40, 'rgba(42,26,58,.25)', 0, 7);
  if (b.kind === 'car' || b.kind === 'van') { const h = b.kind === 'van' ? 74 : 42; box(-40, -14, 18, 16, 4, '#3a3148', 3); box(22, -14, 18, 16, 4, '#3a3148', 3); box(-32, -34 - h, 64, h + 10, [14, 14, 2, 2], b.col, 3.5); box(-25, -28 - h, 50, 24, 7, '#cdeeff', 3); box(-44, -38, 88, 30, 9, b.col, 3.5); rect(-42, -18, 84, 8, 'rgba(42,26,58,.18)'); box(-39, -32, 14, 9, 3, '#ff5a4e', 2.5); box(25, -32, 14, 9, 3, '#ff5a4e', 2.5); box(-13, -28, 26, 12, 2, '#fff', 2.5); }
  if (b.kind === 'cone') { poly([[-20, -2], [-6, -52], [6, -52], [20, -2]], '#ff8a3c', 3.5); poly([[-14, -20], [-10, -34], [10, -34], [14, -20]], '#fff', 2.5); box(-28, -6, 56, 9, 3, '#ff8a3c', 3.5); }
  if (b.kind === 'gull') { const f = Math.sin(t * 14) * 14; poly([[-10, -34], [-46, -44 - f], [-4, -22]], '#fff', 3); poly([[10, -34], [46, -44 - f], [4, -22]], '#fff', 3); dot(0, -26, 16, '#fff', 3.5, 18); dot(-5, -34, 2.5, INK, 0); dot(5, -34, 2.5, INK, 0); poly([[-6, -28], [6, -28], [0, -18]], '#ff9d1e', 2.5); }
  if (!b.bad) { const y = -40 + Math.sin(t * 5) * 5; burst(0, y, 38, '#fff6b0', 9, t); if (b.kind === 'note') txt('♪', 0, y, 46, { col: '#b567c9', edge: INK, edgeW: 6 }); if (b.kind === 'snack') { box(-15, y - 20, 30, 40, 4, '#ff5a4e', 3); txt('CHIPS', 0, y, 11, { col: '#fff' }); } if (b.kind === 'taco') at(0, y + 2, 1.12, -.1, taco); }
}
function towTruck(t, go) {
  at(-134, -14, .95, -.2, () => carSide(0, 0, 1, CAR, go ? t : 0)); // his car, empty, on the hook
  for (let i = 0; i < 3; i++) dot(-104 - i * 9 - (go ? t * 20 % 12 : 0), -62 - i * 15 - (t * 14 % 12), 7 + i * 3, 'rgba(255,255,255,.75)', 0);
  limb(-40, -34, -84, -78, 9, '#ff9d1e'); line([[-84, -78], [-84, -44]], 3.5); dot(-84, -40, 5, '#8b8590', 3);
  box(-66, -42, 78, 30, 6, '#ffd23f', 4); txt('TOW', -28, -26, 20);
  box(0, -98, 104, 86, [18, 26, 8, 8], '#ffd23f', 4); box(94, -48, 32, 36, [4, 12, 6, 6], '#ffd23f', 4); dot(119, -34, 5, '#fff', 3);
  box(10, -90, 86, 48, 10, '#cdeeff', 3.5); c.save(); c.beginPath(); c.roundRect(12, -88, 82, 44, 9); c.clip();
  at(32, -58, .62, 0, () => { box(-26, 28, 52, 40, 12, BRICE.shirt); head(0, 0, BRICE, go ? 'worried' : 'happy', t); }); at(75, -58, .62, 0, () => { box(-26, 28, 52, 40, 12, TOW_DRIVER.shirt); head(0, 0, TOW_DRIVER, 'smug', t + 1); }); c.restore();
  box(38, -108, 26, 11, 5, (t * 5 | 0) % 2 ? '#ff5a4e' : '#ff9d1e', 3.5);
  if (!go) limb(12, -48, -8, -84 + Math.sin(t * 9) * 7, 10, BRICE.shirt), dot(-8, -90 + Math.sin(t * 9) * 7, 8, BRICE.skin); // waving out of the window
  for (const q of [-42, 26, 98]) { dot(q, -8, 15, '#3a3148'); dot(q, -8, 6, '#d9d3dd', 2.5); }
}
function roadside(t) {
  const y = H * .62; sky('#ff9a76', '#ffe3a3', y); sun(86, y - 120, 30); cloud(300 - t * 3, 120, 1); cloud(90 + t * 2, 190, .7);
  for (const [a, b, w] of [[196, 78, 30], [228, 132, 34], [264, 168, 38], [304, 112, 34], [340, 146, 30], [372, 70, 40]]) { rect(a, y - b, w, b, '#b8639a'); rect(a + w * .6, y - b, w * .4, b, '#a05189'); }
  rect(-20, y, W + 40, H, '#8a9a5b'); line([[-20, y], [W + 20, y]], 4); palm(52, y + 34, 1.5, t); palm(352, y + 26, 1.2, t + 1); rect(-20, H - 176, W + 40, H, '#5d5470'); line([[-20, H - 176], [W + 20, H - 176]], 4); for (let i = 0; i < 5; i++) rect(i * 96 - 10, H - 96, 48, 7, '#fff6df');
}
M.rush = mini({
  id: 'rush', name: 'Rush Hour', time: 34, song: 'la', col: '#ff8a3c', winText: 'Smooth driving!', ...driving({}),
  how: 'Swipe left or right to dodge traffic. Tap the glowing button before boredom fills up. Three bumps and you are done.',
  icon(t) { at(-52, -30, .95, 0, () => carSide(0, 0, 1, CAR, t, BRICE)); at(70, -62, 1.4, Math.sin(t * 5) * .12, ICON.coffee); },
  failTime: 2.9, failText: 'Brice will be arriving by tow truck.',
  fail(t) { roadside(t); const go = t < 2.6; at(lerp(-230, 236, ease(t / 2.6)), H - 142 + (go ? Math.sin(t * 30) * 1.2 : 0), 1, 0, () => towTruck(t, go)); },
});
M.trip = mini({
  id: 'trip', name: 'Road Trip South', time: 26, song: 'sd', col: '#2f8fc4', winText: 'Snacked up!', ...driving({ coast: 1, goal: 16 }),
  how: 'Swipe left or right to grab 16 snacks and songs. Watch out for cones and seagulls!',
  icon(t) { at(-56, -34, 1.1, 0, () => thing({ kind: 'taco' }, t)); at(56, -34, 1, 0, () => thing({ kind: 'gull', bad: 1 }, t)); },
  failTime: 2,
  failText: 'The seagulls would like to thank Brice for the snacks.',
  fail(t) { sky('#59c4ea', '#ffe9b8', H * .6); rect(0, H * .5, W, 80, '#2f8fc4'); rect(0, H * .5 + 60, W, H, '#e9c88b'); carSide(200, H * .5 + 190, 1.9, CAR, t, BRICE); for (let i = 0; i < 6; i++) at(70 + i * 54, H * .5 + 62 + (i % 2) * -46 + Math.sin(t * 6 + i) * 5, 1, 0, () => thing({ kind: 'gull', bad: 1 }, t + i)); at(120, H * .5 + 10, .8, .2, () => thing({ kind: 'snack' }, t)); },
});

/* ===== office backdrop ===== */
function office(col = '#ffd9a0') {
  rect(-20, -20, W + 40, H + 40, col); rect(-20, H * .72, W + 40, H, '#b5764c'); line([[-20, H * .72], [W + 20, H * .72]], 4);
  box(26, 62, 132, 120, 6, '#9be0ff', 4); rect(28, 134, 128, 46, '#ffb3a0'); for (const [a, b, w] of [[40, 40, 20], [66, 62, 22], [94, 46, 18], [118, 70, 24]]) rect(a, 180 - b, w, b, '#b8639a'); line([[92, 62], [92, 182]], 4);
  box(262, 72, 106, 74, 4, '#fff', 4); txt('DEFINITELY', 315, 88, 14, { col: '#ff5a4e' }); txt('LEVEL', 315, 107, 23, {}); txt('PROPERTIES INC.', 315, 125, 12, { col: '#ff5a4e', max: 96 }); at(315, 138, 1, .06, () => line([[-34, 0], [34, 0]], 3));
}
const deskTop = (y, h = 400) => { box(-20, y, W + 40, h, 0, '#8a5236', 4); rect(-20, y + 4, W + 40, 8, '#b5764c'); };

M.budget = mini({
  id: 'budget', name: 'Budget Balance', time: 30, col: '#b567c9', winText: 'Balanced!',
  how: 'Tower leaning? Swipe the way it leans to push it back. Slow swipes nudge, fast flicks whip. Watch for surprise bills!',
  icon(t) { at(0, 0, 1, Math.sin(t * 3) * .12, () => { ['#ff8a3c', '#4aa3df', '#ffd23f'].forEach((k, i) => box(-34 + i * 4, -28 - i * 26, 68 - i * 8, 25, 5, k)); }); },
  start: ['New roof', 'Elevator fix', 'Paint job'],
  // Name on the block, then the joke shown as it lands. Dealt like a deck of cards: nothing repeats until all have come up.
  bills: [
    ['Goose removal', 'They live in the lobby now.'], ['More geese', 'The first geese called for backup.'], ['Pigeon lawyer', 'The pigeons are suing over the roof.'], ['Pigeon appeal', 'We won. They want a rematch.'],
    ['Lobby fern', 'It has its own agent.'], ['Elevator jazz', 'One song. Billed per floor.'], ['Fancy soap', 'It smells like a yacht.'], ['Leak fund', 'It is already leaking.'],
    ['Gold doorbell', 'Same ding. More gold.'], ['Mystery fee', 'Please do not ask about it.'], ['Carpet cake', 'We asked for carpet tape.'], ['Ghost permit', 'He was here before the building.'],
    ['Level rental', 'To check if we are level.'], ['Spare stairs', 'In case the first ones run out.'], ['Door for door', 'The door needed a door.'], ['Roof hat', 'Keeps the new roof dry.'],
    ['Window tax', 'Charged per nice view.'], ['Fee fee', 'A fee for paying the fees.'], ['Plant therapy', 'The fern has been through a lot.'], ['Llama parking', 'Two spaces. He is a big llama.'],
  ],
  init(s) { Object.assign(s, { a: .025, v: 0, x: 200, dash: 0, sp: 0, whoosh: 0, stack: [], next: 1, fly: null }); s.bag = mix(this.bills); s.last = null; this.start.forEach((n, i) => s.stack.push({ n, col: ['#ff8a3c', '#4aa3df', '#ffd23f', '#56bd6c'][i] })); },
  update(s, dt) {
    // The finger already moved the tower in push(). Here it only falls, gets hit by bills, and Brice shuffles back to the middle.
    const k = lerp(1.6, 3.8, s.ramp); s.v += (k * s.a - (s.x - 200) / 150 * 1.1 - s.v * 1.6) * dt; s.a += s.v * dt;
    s.x = lerp(s.x, 200, 1 - Math.exp(-dt * 1.8)); s.dash = lerp(s.dash, 0, 1 - Math.exp(-dt * 9)); s.whoosh = Math.abs(s.whoosh) > dt ? s.whoosh - Math.sign(s.whoosh) * dt : 0;
    if (!s.fly && (s.next -= dt) <= 0) { const d = Math.random() < .5 ? -1 : 1; s.fly = { d, q: 0, ...this.deal(s), col: pick(['#ff8a3c', '#4aa3df', '#ffd23f', '#56bd6c', '#ff5a8a', '#b567c9']) }; tone(700, .1, 'sine', .08); }
    if (s.fly && (s.fly.q += dt / 1.15) >= 1) { s.v += s.fly.d * -lerp(.45, .8, s.ramp) * rnd(.8, 1.15); s.stack.push(s.fly); s.fly = null; s.next = lerp(2.4, 1.3, s.ramp); SFX.chop(); G.shake = 5; }
    if (Math.abs(s.a) > .62) s.end(false);
  },
  timeUp: () => true,
  draw(s) {
    // Every bill stays on the tower to the end. Blocks ease shorter as it grows, so the whole stack always fits under the bill card.
    office('#ffe2b8'); deskTop(H - 62); const fl = H + 4, by = fl - 138, n = s.stack.length, want = Math.min(32, (by - 20 - 122) / n); s.bh = s.bh ? lerp(s.bh, want, .12) : want; const bh = s.bh, fs = Math.min(16, bh * .64);
    at(s.x, fl, 1, s.dash, () => { person(0, 0, 1, { ...BRICE, noLegs: 1 }, Math.abs(s.a) > .35 ? 'shock' : Math.abs(s.a) > .18 ? 'worried' : 'happy', 'cheer', 0); });
    at(s.x, by - 14, 1, s.a * .7, () => { box(-60, -6, 120, 12, 5, '#d9d3dd', 4); });
    let x = s.x, y = by - 20; s.stack.forEach((b, i) => { const r = s.a * (.7 + i / n * .7); at(x, y, 1, r, () => { box(-62 + (i % 3) * 3, -bh, 124 - (i % 3) * 6, bh, Math.min(6, bh * .25), b.col, bh < 24 ? 3 : 4); txt(b.n, 0, -bh / 2 + 1, fs, { col: '#fff', edge: INK, edgeW: 4, max: 108 }); }); x += Math.sin(r) * bh; y -= Math.cos(r) * bh; });
    if (s.fly) { const q = s.fly.q, sx = s.fly.d < 0 ? -80 : W + 80; const X = lerp(sx, x, ease(q)), Y = y - 20 - Math.sin(q * Math.PI) * 60; at(X, Y, 1, s.fly.d * (1 - q) * .5, () => { box(-62, -bh, 124, bh, 6, s.fly.col, 4); txt(s.fly.n, 0, -bh / 2 + 1, fs, { col: '#fff', edge: INK, edgeW: 4, max: 108 }); }); }
    if (s.last) { const k = pop((s.t - s.last.t) * 3.5); at(200, 80, k, 0, () => { box(-180, -30, 360, 64, 16, '#fff6df', 4); txt('Surprise bill: ' + s.last.n, 0, -11, 20, { col: '#c23b5e', max: 336 }); txt(s.last.why, 0, 15, 18, { body: 1, max: 336 }); }); }
    if (s.whoosh) for (let i = 0; i < 4; i++) { const q = -Math.sign(s.whoosh), x = s.x + q * 74, y = by - 40 - i * 34; line([[x, y], [x + q * (34 + (i % 2) * 18), y]], 5, '#fff'); }
    if (Math.abs(s.a) > .36) txt('Whoa!', 200, 210, 34, { col: '#ff5a4e', edge: '#fff', edgeW: 9 });
  },
  deal(s) { if (!s.bag.length) s.bag = mix(this.bills); const [n, why] = s.bag.pop(); s.last = { n, why, t: s.t }; return { n }; },
  // Straight from the finger, in the same frame. How far it moves AND how fast both count: a slow drag eases the tower
  // over, a flick whips it and leaves it swinging, so a careless one overshoots.
  push(s, d, ms = 16) {
    const speed = Math.abs(d) / ms * 1000; s.sp = s.sp ? lerp(s.sp, speed, .5) : speed; const f = clamp(Math.pow(s.sp / 520, .85), .4, 2.1);
    s.x = clamp(s.x + d * (.8 + f * .45), 46, 354); s.a -= d * .0052 * f; s.v -= d * .0032 * Math.pow(f, 1.6); s.dash = clamp(s.dash + d * .02 * f, -.42, .42); if (f > 1.7) s.whoosh = Math.sign(d) * .22;
  },
  down(s) { s.sp = 0; },
  move(s, x, y, dx, dy, ms) { this.push(s, dx, ms); }, swipe(s, d) { if (!P.down) { s.sp = 0; this.push(s, d === 'left' ? -9 : d === 'right' ? 9 : 0); } },
  failTime: 2.6,
  failText: 'The budget is now on the desk. All of it.',
  fail(t) { office('#ffe2b8'); deskTop(H * .74); const q = ease(t * 1.4); for (let i = 0; i < 46; i++) { const r = i / 46, x = 200 + Math.sin(i * 7.3) * (170 - r * 120), y = H * .74 + 26 - r * 180; bill(x, lerp(-60 - i * 9, y, q), 1.5, Math.sin(i * 3.1) * .8, pick2(['#fff', '#fff6df', '#ffe0ea', '#e3f4ff'], i % 4)); } if (t > .8) { limb(200, H * .74 - 150, 214 + Math.sin(t * 8) * 9, H * .74 - 214, 12, BRICE.shirt); dot(214 + Math.sin(t * 8) * 9, H * .74 - 222, 11, BRICE.skin); poly([[146, H * .74 - 122], [150, H * .74 - 152], [162, H * .74 - 136], [172, H * .74 - 156], [178, H * .74 - 122]], BRICE.hair); } },
});

/* ===== Deal or Dud ===== */
// Every property is the same kind of sketch. Each has one harmless extra, and a dud also has one small giveaway.
const NAMES = ['Sunny Court', 'Maple House', 'The Hamilton', 'Harbor Flats', 'Station Lofts', 'Garden Row', 'Corner Place', 'Palm Terrace', 'The Belvedere', 'Orchard View', 'Mission House', 'Pine Studios'];
const ADS = ['Great bones. Quiet street.', 'Freshly painted.', 'Close to everything.', 'One careful owner.', 'Lovely light. Must see.', 'Priced to move.', 'Full of character.', 'Solid as a rock.', 'Tenants love it.', 'Move-in ready.'];
const WALLS = ['#ffb3a0', '#ffd23f', '#8fd3a0', '#9fb7e8', '#e8a7d0', '#d9a86a', '#f2ead8'];
const FLAWS = { boards: 'Boarded-up window!', prop: 'Held up by a stick!', crack: 'Cracked wall!', rat: 'Rat in the window!', leak: 'Leaky roof!', fire: 'Slightly on fire!', lean: 'It leans!', nodoor: 'No front door!' };
const EXTRAS = ['cat', 'flowers', 'bird', 'bike', 'curtains', 'dish'];
const mix = a => [...a].sort(() => Math.random() - .5);
function dealDeck() {
  const duds = pick([4, 4, 5]), fl = [...mix(['boards', 'prop', 'crack']).slice(0, 2), ...mix(['rat', 'leak', 'fire', 'lean', 'nodoor'])].slice(0, duds), slots = mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, duds).sort((a, b) => a - b);
  const n = mix(NAMES), a = mix(ADS), ex = mix([...EXTRAS, ...EXTRAS]);
  return Array.from({ length: 8 }, (_, i) => ({ n: n[i], d: a[i], ex: ex[i], flaw: fl[slots.indexOf(i)], w: pick([150, 168, 184]), rows: pick([2, 3, 3]), roof: pick(['flat', 'gable', 'flat']), col: pick(WALLS), win: rnd(0, 1), win2: rnd(0, 1), side: pick([-1, 1]) }));
}
// Draws the property with its base centre at 0,60 and returns where the giveaway is.
function estate(d, t) {
  const { w, rows, col, flaw } = d, h = rows === 3 ? 126 : 96, cols = 4, gx = w / cols, gy = (h - 34) / rows, cell = (q, r) => [-w / 2 + gx * (q + .5), -h + 20 + gy * (r + .5) - 6], n = cols * rows; let spot = [0, -h / 2];
  const wi = Math.min(n - 1, d.win * n | 0); let ei = Math.min(n - 1, d.win2 * n | 0); if (ei === wi) ei = (wi + 1) % n; const at2 = k => cell(k % cols, k / cols | 0);
  at(0, 60, 1, flaw === 'lean' ? .062 * d.side : 0, () => {
    if (flaw === 'prop') { spot = [d.side * (w / 2 + 14), -30]; limb(d.side * (w / 2 + 28), 0, d.side * (w / 2 - 1), -58, 6, '#a4693f'); }
    if (d.ex === 'dish' && d.roof === 'flat') { line([[-w / 4, -h], [-w / 4, -h - 12]], 4); dot(-w / 4 + 2, -h - 17, 9, '#fff', 3, 6); }
    box(-w / 2, -h, w, h, 3, col, 4); c.save(); c.beginPath(); c.rect(w * .3, -h + 2, w * .2 - 2, h - 4); c.clip(); rect(0, -h, w, h, 'rgba(42,26,58,.1)'); c.restore();
    if (d.roof === 'gable') poly([[-w / 2 - 10, -h + 3], [-w / 2 + 22, -h - 30], [w / 2 - 22, -h - 30], [w / 2 + 10, -h + 3]], '#d9694f', 4); else box(-w / 2 - 6, -h - 7, w + 12, 14, 4, '#8c79a8', 4);
    for (let k = 0; k < n; k++) {
      const [x, y] = at2(k), ww = gx * .66, wh = Math.min(26, gy * .74); box(x - ww / 2, y - wh / 2, ww, wh, 2, (k * 5 + (d.win * 9 | 0)) % 4 ? '#cdeeff' : '#ffe27a', 2.5);
      if (k === ei) {
        if (d.ex === 'cat') at(x, y + wh / 2 - 1, .5, 0, () => { dot(0, -12, 14, '#ff9d1e', 4, 13); poly([[-13, -18], [-11, -32], [-3, -23]], '#ff9d1e', 3.5); poly([[13, -18], [11, -32], [3, -23]], '#ff9d1e', 3.5); dot(-5, -13, 2.4, INK, 0); dot(5, -13, 2.4, INK, 0); });
        if (d.ex === 'flowers') { box(x - ww / 2 - 1, y + wh / 2 - 3, ww + 2, 7, 2, '#a4693f', 2.5); for (const q of [-8, 0, 8]) dot(x + q, y + wh / 2 - 5, 3.6, '#ff5a8a', 1.5); }
        if (d.ex === 'curtains') for (const q of [-1, 1]) poly([[x + q * (ww / 2 - 1), y - wh / 2 + 1], [x + q * 3, y - wh / 2 + 1], [x + q * (ww / 2 - 1), y + wh / 2 - 1]], '#ff8a3c', 1.5);
      }
      if (k === wi && flaw) {
        if (flaw === 'boards') { spot = [x, y]; at(x, y, 1, .3, () => box(-ww / 2 - 3, -3.5, ww + 6, 7, 1, '#a4693f', 2.2)); at(x, y, 1, -.3, () => box(-ww / 2 - 3, -3.5, ww + 6, 7, 1, '#c98d5b', 2.2)); }
        if (flaw === 'rat') { spot = [x, y]; at(x, y + wh / 2 - 1, .5, 0, () => { dot(-11, -22, 7.5, '#a9a3ae', 3.5); dot(11, -22, 7.5, '#a9a3ae', 3.5); dot(0, -11, 13, '#a9a3ae', 3.5, 11); dot(-5, -13, 2.4, INK, 0); dot(5, -13, 2.4, INK, 0); dot(0, -6, 3.4, '#ff5a8a', 0); }); }
        if (flaw === 'fire') { spot = [x, y]; const f = Math.sin(t * 13) * 2; c.beginPath(); c.moveTo(x - 7, y + wh / 2 - 1); c.quadraticCurveTo(x - 9, y - 1, x - 2 + f, y - 10); c.quadraticCurveTo(x + 1, y - 2, x + 5, y - 5 - f); c.quadraticCurveTo(x + 10, y + 5, x + 7, y + wh / 2 - 1); c.closePath(); paint('#ff8a3c', 2.2); }
      }
    }
    if (flaw !== 'nodoor') { box(-12, -29, 24, 29, 2, '#5b3f77', 3); dot(6, -14, 2, '#ffd23f', 0); } else spot = [0, -15];
    if (flaw === 'crack') { const x = d.side * w * .25, y = -h + 21 + gy - 4; spot = [x + 2, y + 6]; line([[x - 4, y - 9], [x + 3, y - 1], [x - 3, y + 6], [x + 5, y + 13], [x + 1, y + 22]], 3.2); line([[x + 3, y - 1], [x + 11, y - 5]], 2.6); }
    if (flaw === 'leak') { const x = d.side * w * .25, q = t * 1.1 % 1; spot = [x, -h + 14]; poly([[x - 9, -h + 7], [x + 9, -h + 7], [x + 5, -h + 17], [x, -h + 22], [x - 5, -h + 16]], '#4aa3df', 2.2); dot(x, -h + 25 + q * 34, 3.4, '#4aa3df', 1.8, 4.6); }
    if (flaw === 'lean') spot = [0, -h / 2];
    if (d.ex === 'bird') at(w / 4, d.roof === 'gable' ? -h - 32 : -h - 9, .55, 0, () => { dot(0, -9, 13, '#4aa3df', 4, 11); dot(10, -19, 8, '#4aa3df', 4); poly([[17, -21], [26, -18], [17, -15]], '#ffc531', 3); dot(12, -20, 2, INK, 0); });
  });
  if (d.ex === 'bike') at(-d.side * (w / 2 + 2), 60, .5, 0, () => { for (const q of [-19, 19]) dot(q, -14, 13, null, 4); c.beginPath(); c.arc(-19, -14, 13, 0, TAU); paint(null, 4); c.beginPath(); c.arc(19, -14, 13, 0, TAU); paint(null, 4); line([[-19, -14], [-4, -34], [14, -34], [19, -14], [0, -14], [-4, -34]], 4, '#ff5a4e'); line([[14, -34], [12, -42], [20, -43]], 4); });
  return [spot[0], spot[1] + 60, flaw === 'lean' ? w * .62 : 30];
}
function house(x, y, col, s = 1) { at(x, y, s, 0, () => { box(-38, -56, 76, 56, 3, col, 4); poly([[-48, -54], [0, -94], [48, -54]], '#d9694f', 4); box(-9, -30, 20, 30, 2, '#5b3f77', 3); box(-30, -42, 16, 16, 2, '#cdeeff', 3); box(16, -42, 16, 16, 2, '#cdeeff', 3); }); }
function cat(x, y) { at(x, y, 1, 0, () => { dot(0, -12, 13, '#ff9d1e', 3, 14); dot(0, -32, 11, '#ff9d1e', 3); poly([[-10, -38], [-8, -48], [-2, -42]], '#ff9d1e', 2.5); poly([[10, -38], [8, -48], [2, -42]], '#ff9d1e', 2.5); dot(-4, -33, 1.8, INK, 0); dot(4, -33, 1.8, INK, 0); }); }
M.deal = mini({
  id: 'deal', name: 'Deal or Dud', time: 90, col: '#3fa35b', winText: 'Great eye!',
  how: 'Look closely! Swipe right to buy, or left if something is wrong with it. Get 7 of 8. The clock gets faster!',
  sample: { w: 168, rows: 3, roof: 'gable', col: '#ffd23f', win: .3, win2: .5, side: 1, ex: 'flowers' },
  icon(t) { at(Math.sin(t * 2.4) * 40, -44, .52, Math.sin(t * 2.4) * .16, () => { box(-70, -92, 140, 130, 14, '#fff', 5); at(0, -22, .62, 0, () => estate(this.sample, t)); }); },
  init(s) { Object.assign(s, { deck: dealDeck(), n: 0, right: 0, wrong: 0, dx: 0, out: null, inT: 0, log: [] }); },
  limit: n => lerp(4.6, 2.1, n / 7), // seconds to decide, shrinking card by card
  bar(s) { return s.out ? s.out.f : 1 - Math.max(0, s.inT - .3) / this.limit(s.n); },
  update(s, dt) {
    if (!s.out) { s.inT += dt; if (!P.down) s.dx = lerp(s.dx, 0, 1 - Math.exp(-dt * 12)); if (s.inT - .3 >= this.limit(s.n)) this.choose(s, null); }
    else if ((s.out.t += dt) > s.out.hold + .55) { s.out = null; s.dx = 0; s.inT = 0; s.n++; if (s.wrong >= 2) return s.end(false); if (s.n >= 8) s.end(true); }
  },
  timeUp: s => s.right >= 7,
  draw(s) {
    office('#bfe8d0'); deskTop(H * .8); const d = s.deck[s.n], cy = H * .47, o = s.out;
    if (s.n < 7) box(56, cy - 168, 288, 344, 24, '#efe6d2', 4);
    if (d) { const fly = o ? Math.max(0, o.t - o.hold) : 0, x = o ? (o.buy === null ? 0 : (o.buy ? 1 : -1) * fly * fly * 1900) + s.dx * (o.hold ? Math.max(0, 1 - o.t * 6) : 1) : s.dx, k = Math.min(1, .8 + s.inT * 1.6), hurry = !o && this.bar(s) < .3 ? Math.sin(s.t * 45) * 1.6 : 0;
      at(200 + x + hurry, cy + (o && o.buy === null ? fly * fly * 1900 : 0), k, x * .0011, () => {
        box(-150, -176, 300, 352, 26, '#fff', 5); c.save(); c.beginPath(); c.roundRect(-136, -162, 272, 206, 16); c.clip(); rect(-136, -162, 272, 206, '#bfe8ff'); cloud(-84, -128, .55); cloud(92, -112, .45); rect(-136, 24, 272, 30, '#8fd38a');
        at(0, -41, 1.12, 0, () => { const p = estate(d, s.t); if (o && d.flaw && (o.hold || o.t > .02)) { const z = pop(o.t * 4); c.beginPath(); c.arc(p[0], p[1], p[2] * z, 0, TAU); paint(null, 9, '#fff'); c.beginPath(); c.arc(p[0], p[1], p[2] * z, 0, TAU); paint(null, 5, '#ff2d2d'); } });
        c.restore(); box(-136, -162, 272, 206, 16, null, 4);
        if (!o) txt(d.n, 0, 76, 32, { max: 260 }); if (!o) txt('"' + d.d + '"', 0, 112, 18, { body: 1, max: 264 });
        if (!o && Math.abs(x) > 26) at(x > 0 ? -70 : 70, -120, 1, x > 0 ? -.2 : .2, () => { box(-58, -24, 116, 48, 10, x > 0 ? '#56bd6c' : '#ff5a4e', 4); txt(x > 0 ? 'BUY' : 'PASS', 0, 1, 30, { col: '#fff', edge: INK, edgeW: 6 }); });
      });
      if (o) at(200, cy + 118, pop(o.t * 4), -.05, () => { txt(o.ok ? 'Yes!' : o.buy === null ? 'Too slow!' : d.flaw ? 'That was a dud!' : 'That was a deal!', 0, -18, o.ok ? 44 : 36, { col: o.ok ? '#56bd6c' : '#ff5a4e', edge: '#fff', edgeW: 11 }); txt(d.flaw ? FLAWS[d.flaw] : o.ok ? 'Nothing wrong with it.' : 'Nothing was wrong with it.', 0, 20, 23, { col: '#fff', edge: INK, edgeW: 8, max: 350 }); }); }
    txt('◀ Pass', 66, H * .8 + 34, 23, { col: '#fff', edge: INK, edgeW: 6 }); txt('Buy ▶', 336, H * .8 + 34, 23, { col: '#fff', edge: INK, edgeW: 6 });
    for (let i = 0; i < 8; i++) dot(102 + i * 28, H * .8 + 76, 10, s.log[i] === undefined ? '#6d4530' : s.log[i] ? '#56bd6c' : '#ff5a4e', 3.5);
  },
  move(s, x, y, dx) { if (!s.out) s.dx += dx; },
  up(s) { if (!s.out && Math.abs(s.dx) > 60) this.choose(s, s.dx > 0); },
  swipe(s, d) { if (!P.down && (d === 'left' || d === 'right')) this.choose(s, d === 'right'); },
  // buy: true, false, or null when the clock ran out. A miss holds the card still so he can see what was wrong.
  choose(s, buy) { if (s.out || !s.deck[s.n]) return; const ok = buy !== null && buy === !s.deck[s.n].flaw; s.out = { t: 0, buy, ok, f: this.bar(s), hold: ok ? .45 : 1.15 }; s.log.push(ok); ok ? (s.right++, SFX.good()) : (s.wrong++, SFX.bad()); },
  failTime: 3.3,
  failText: 'Brice proudly presents his newest building.',
  fail(t) { sky('#59c4ea', '#d8f4ff', H * .7); cloud(80, 120, 1); cloud(300, 180, .8); rect(0, H * .66, W, H, '#8fd38a'); line([[0, H * .66], [W, H * .66]], 4); const f = clamp((t - 2.2) * 1.5, 0, 1), a = f * f * 1.45; c.save(); c.translate(210, H * .72); c.scale(1, Math.cos(a)); at(0, 0, 1.7, 0, () => { poly([[-66, 0], [-66, -140], [46, -156], [46, 0]], '#d9a86a', 4); for (let i = 0; i < 6; i++) box(-52 + (i % 2) * 48, -126 + (i / 2 | 0) * 38, 28, 24, 1, '#cdeeff', 2.5); txt('THIS SIDE UP', -10, -10, 13, { col: '#a4693f' }); }); c.restore(); if (f > .95) for (let i = 0; i < 6; i++) dot(70 + i * 56, H * .72 + (i % 2) * 8, 24 + Math.sin(t * 3 + i) * 3, 'rgba(255,255,255,.75)', 0); person(110, H * .8, 1.2, BRICE, f > .9 ? 'shock' : 'happy', f > .9 ? 'shrug' : 'hips', t); },
});

/* ===== Rent negotiation ===== */
const TENANTS = [
  { say: 'I pay in exposure. And soup.', o: { skin: '#dba379', hair: '#b567c9', style: 'long', shirt: '#56bd6c', pants: '#34406b' } },
  { say: 'My llama counts as half a tenant.', o: { skin: '#e8b48a', hair: '#ff9d1e', style: 'curly', shirt: '#4aa3df', pants: '#34406b', glasses: 1 } },
  { say: 'The ghost should pay his share.', o: { skin: '#c98d63', hair: '#2f2447', style: 'bun', shirt: '#ff5a8a', pants: '#34406b' } },
  { say: 'I counted the stairs. One is missing.', o: { skin: '#f0c7a0', hair: '#8b8590', style: 'bald', shirt: '#ffd23f', pants: '#34406b', beard: '#8b8590' } },
  { say: 'Final offer: a coupon.', o: { skin: '#a8734c', hair: '#3b2720', style: 'short', shirt: '#b567c9', pants: '#34406b', tie: '#ffd23f' } },
];
M.rent = mini({
  id: 'rent', name: 'Rent Negotiation', time: 30, col: '#4aa3df', winText: 'Signed!',
  how: 'The arrow has a mind of its own. Tap the moment it settles in the green! Win 3 out of 5.',
  icon(t) { box(-110, -48, 220, 32, 16, '#ff5a4e', 4); rect(-30, -46, 60, 28, '#56bd6c'); at(Math.sin(t * 2.6) * 92, -58, 1, 0, () => poly([[-13, -16], [13, -16], [0, 6]], '#ffd23f', 4)); },
  // The arrow hops from place to place and never keeps a rhythm. Each tenant argues in their own style, the last one uses them all.
  // To stay fair it always settles in the green for a moment within a few hops, long enough to react to.
  STYLES: ['swing', 'leap', 'ghost', 'stairs', 'all'],
  init(s) { Object.assign(s, { n: 0, won: 0, lost: 0, wait: 0, res: null, p: .1 }); this.round(s); },
  round(s) { s.w = .28 - s.n * .022; s.home = s.g = rnd(s.w / 2 + .09, .91 - s.w / 2); s.res = null; s.dry = 0; s.rt = 0; s.trail = []; this.hop(s); },
  hop(s) {
    const all = this.STYLES[s.n], kind = all === 'all' ? pick(this.STYLES.slice(0, 4)) : all, green = s.rt > .5 && (s.dry >= 3 || (s.dry && Math.random() < .3)); s.dry = green ? 0 : s.dry + 1;
    let to; if (green) to = s.g + rnd(-.22, .22) * s.w;
    else if (Math.random() < .3) to = clamp(s.g + pick([-1, 1]) * (s.w / 2 + .065), .02, .98); // teases the edge
    else for (let i = 0; i < 20; i++) { to = rnd(.02, .98); if (Math.abs(to - s.g) > s.w / 2 + .05 && Math.abs(to - s.p) > .22) break; }
    const fake = !green && Math.random() < .3 ? clamp(s.p + (s.p > to ? 1 : -1) * rnd(.12, .3), .02, .98) : null; // starts off the wrong way
    s.h = { kind, from: s.p, to, fake, green, t: 0, dur: { swing: rnd(.4, .95), leap: rnd(.3, .42), ghost: .5, stairs: rnd(.55, .8) }[kind] * lerp(1, .85, s.n / 4), hold: green ? lerp(.8, .62, s.n / 4) : rnd(.05, .32) };
  },
  update(s, dt) {
    if (s.res !== null) { if ((s.wait -= dt) <= 0) { if (s.won >= 3) return s.end(true); if (s.lost >= 3) return s.end(false); s.n++; this.round(s); } return; }
    s.rt += dt; const h = s.h, old = s.g; if (s.n >= 3) s.g = clamp(s.home + Math.sin(s.rt * 1.1) * .07, s.w / 2 + .02, .98 - s.w / 2); // later on the green drifts too
    if (h.green) h.to += s.g - old;
    h.t += dt; let q = clamp(h.t / h.dur, 0, 1), a = h.from; s.lift = 0; s.fade = 1;
    if (h.fake !== null) { if (q < .4) { s.p = lerp(h.from, h.fake, ease(q / .4)); q = -1; } else { a = h.fake; q = (q - .4) / .6; } }
    if (q >= 0) {
      if (h.kind === 'leap') s.lift = Math.sin(q * Math.PI) * 46;
      if (h.kind === 'ghost') { s.fade = Math.max(.08, Math.abs(q * 2 - 1)); q = q < .5 ? 0 : 1; }
      if (h.kind === 'stairs') q = Math.floor(q * 5) / 5 + (q >= 1 ? 0 : ease(clamp((q * 5 % 1) * 3, 0, 1)) / 5);
      s.p = lerp(a, h.to, h.kind === 'swing' ? ease(q) : q);
    }
    if (h.t > h.dur) s.p = h.to + Math.sin(s.rt * 34) * .006; // trembles while it rests
    s.trail.unshift(s.p); s.trail.length = Math.min(s.trail.length, 7); if (h.t > h.dur + h.hold) this.hop(s);
  },
  p: s => s.p,
  timeUp: s => s.won >= 3,
  draw(s) {
    office('#c9e6ff'); const n = TENANTS[Math.min(s.n, 4)]; person(104, H * .73, 1.35, BRICE, s.res === null ? 'smug' : s.res ? 'happy' : 'sad', s.res ? 'cheer' : 'stand', s.t); person(300, H * .73, 1.35, n.o, s.res === null ? 'smug' : s.res ? 'worried' : 'happy', s.res === false ? 'cheer' : 'hips', s.t + 1);
    bubble(s.res === null ? n.say : s.res ? 'Ugh. Fine. Where do I sign?' : 'Ha! And I am keeping this pen.', 250, H * .285, 240, 296, H * .73 - 210); deskTop(H * .69);
    const y = H * .79, x = 30, w = 340; box(x, y, w, 44, 22, '#ff5a4e', 5); c.save(); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, 40, 20); c.clip(); rect(x + (s.g - s.w / 2) * w - 16, y, s.w * w + 32, 44, '#ffd23f'); rect(x + (s.g - s.w / 2) * w, y, s.w * w, 44, '#56bd6c'); c.restore(); box(x, y, w, 44, 22, null, 5); txt('DEAL', x + s.g * w, y + 23, 17, { col: '#fff', edge: INK, edgeW: 4, max: s.w * w - 4 });
    const q = x + this.p(s) * w, ly = y - (s.lift || 0), arrow = (X, Y, col, lw) => poly([[X - 17, Y - 26], [X + 17, Y - 26], [X, Y + 4]], col, lw);
    s.trail.forEach((p, i) => { if (i % 2 && Math.abs(p - s.p) > .03) { c.globalAlpha = .4 - i * .05; arrow(x + p * w, ly, '#fff', 0); } }); c.globalAlpha = s.res === null ? s.fade ?? 1 : 1; arrow(q, ly, '#fff', 4.5); c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { at(120 + i * 80, H * .91, 1, 0, () => { box(-22, -26, 44, 52, 4, i < s.won ? '#fff' : '#6d4530', 4); if (i < s.won) { for (let j = 0; j < 3; j++) line([[-13, -14 + j * 9], [13, -14 + j * 9]], 2.5, '#c9bfd6'); txt('✓', 0, 8, 30, { col: '#3fa35b' }); } }); }
  },
  down(s) { if (s.res !== null) return; s.res = Math.abs(this.p(s) - s.g) < s.w / 2 + .012; s.wait = 1.15; if (s.res) { s.won++; SFX.good(); spray(200, H * .8, 14, ['#ffd23f', '#56bd6c']); } else { s.lost++; SFX.bad(); G.shake = 6; } },
  failTime: 4.4,
  failText: 'The tenant leaves with the deal. And the stapler.',
  fail(t) { office('#c9e6ff'); person(96, H * .78, 1.35, BRICE, 'shock', 'point', t); const x = 250 + ease((t - 1) / 4.5) * 220; person(x, H * .78 - Math.abs(Math.sin(t * 7)) * 8, 1.35, { ...TENANTS[4].o }, 'smug', 'wave', t * .5); at(x + 58, H * .78 - 172 - Math.abs(Math.sin(t * 7)) * 8, 1.2, -.3, () => { box(-24, 2, 48, 9, 3, '#8b8590', 3.5); box(-24, -12, 46, 12, [8, 3, 3, 3], '#ff5a4e', 3.5); }); },
});

/* ===== Site inspection ===== */
function shed(t, lean = 0) {
  at(200, H * .74, 1, lean, () => {
    box(-138, -216, 276, 216, 3, '#c98d5b', 5); for (let i = 1; i < 7; i++) line([[-138 + i * 39.4, -214], [-138 + i * 39.4, -2]], 2.5, '#96613a');
    poly([[-164, -208], [-116, -300], [128, -290], [164, -206]], '#8c79a8', 5); for (let i = 0; i < 3; i++) line([[-150 + i * 9, -230 - i * 22], [150 - i * 9, -228 - i * 21]], 2.5, '#6d5a8a');
    box(-44, -140, 88, 140, 3, '#5b7f8f', 4.5); dot(28, -66, 6, '#ffd23f', 3); box(-122, -166, 58, 54, 3, '#cdeeff', 4); line([[-93, -166], [-93, -112]], 3); box(66, -166, 54, 54, 3, '#cdeeff', 4); line([[66, -139], [120, -139]], 3);
    at(0, -176, 1, -.05, () => { box(-78, -19, 156, 38, 5, '#ffd23f', 4); txt('LUXURY LODGE', 0, 1, 19); });
  });
}
function woods(t = 0) { sky('#8fd0c8', '#fff0cf', H * .75); for (const [x, s] of [[30, 1.05], [110, .85], [206, 1.1], [296, .9], [376, 1.1]]) redwood(x, H * .68, s, 1); rect(-20, H * .68, W + 40, H, '#7fae62'); rect(-20, H * .74, W + 40, H, '#a5834f'); redwood(-8, H * .84, 1.75); redwood(412, H * .82, 1.65); for (const x of [58, 338]) for (let i = -2; i < 3; i++) line([[x, H * .79], [x + i * 13, H * .79 - 26 + Math.abs(i) * 6]], 5, '#3a9162'); }
// Every building Definitely Level owns up here. The shed is always first, then four of the others in any order.
// spots: x, y from the middle of its base, and what can go wrong there (c crack, l leak, a ants, m mouse, b bat, r raccoon).
const sign = (s, x, y, w, r = -.04) => at(x, y, 1, r, () => { box(-w / 2, -17, w, 34, 5, '#ffd23f', 4); txt(s, 0, 1, 18, { max: w - 12 }); });
const win = (x, y, w = 50, h = 46) => { box(x - w / 2, y - h / 2, w, h, 3, '#cdeeff', 4); line([[x, y - h / 2], [x, y + h / 2]], 3); };
const SITES = {
  shed: { draw() { at(-200, -H * .74, 1, 0, () => shed(0)); }, spots: [[-112, -84, 'ca'], [92, -72, 'ca'], [-100, -246, 'cr'], [110, -196, 'l'], [58, -26, 'cm'], [-93, -140, 'bm'], [93, -140, 'bm'], [60, -262, 'r'], [-120, -20, 'ma'], [0, -92, 'ac']] },
  barn: { cols: ['#d9584a', '#5b8fc4', '#8a6fb0'], draw(col) {
    poly([[-140, 0], [-140, -170], [-96, -262], [0, -312], [96, -262], [140, -170], [140, 0]], col, 5); poly([[-152, -164], [-104, -270], [0, -326], [104, -270], [152, -164], [138, -164], [94, -258], [0, -308], [-94, -258], [-138, -164]], '#fff6df', 4);
    box(-52, -124, 104, 124, 2, '#fff6df', 4.5); line([[-50, -122], [50, -2]], 5, col); line([[50, -122], [-50, -2]], 5, col); win(0, -224, 54, 50); win(-98, -96, 44, 42); win(98, -96, 44, 42); sign('OPEN PLAN', 0, -160, 130);
  }, spots: [[-104, -36, 'cma'], [104, -34, 'cma'], [-98, -92, 'bm'], [98, -92, 'bm'], [0, -218, 'b'], [-92, -170, 'cl'], [92, -172, 'cl'], [0, -56, 'ac'], [52, -300, 'r'], [-60, -272, 'lr']] },
  lighthouse: { cols: ['#ff5a4e', '#4aa3df', '#3a9162'], draw(col) {
    poly([[-88, 0], [-56, -240], [56, -240], [88, 0]], '#fff', 5); for (const [a, b] of [[-60, -105], [-150, -195]]) { const q = y => 88 + y * 32 / 240; poly([[-q(a), a], [-q(b), b], [q(b), b], [q(a), a]], col, 4); }
    box(-72, -254, 144, 18, 4, '#8c79a8', 4.5); box(-38, -304, 76, 50, 3, '#fff0b0', 4.5); line([[0, -304], [0, -254]], 3); poly([[-50, -302], [0, -346], [50, -302]], col, 5); box(-22, -54, 44, 54, [20, 20, 2, 2], '#5b3f77', 4.5); dot(0, -174, 17, '#cdeeff', 4); box(86, -72, 74, 72, 3, '#fff6df', 4.5); poly([[78, -70], [123, -108], [168, -70]], '#8c79a8', 4.5); win(123, -38, 34, 32); sign('SEA VIEWS', 0, -84, 122);
  }, spots: [[-60, -26, 'cma'], [54, -20, 'cma'], [0, -174, 'bm'], [-42, -128, 'cl'], [44, -130, 'cl'], [-24, -216, 'c'], [36, -214, 'cl'], [20, -276, 'b'], [123, -36, 'mb'], [140, -92, 'rl'], [-54, -262, 'r']] },
  lookout: { cols: ['#c98d5b', '#8fb08a', '#d9a0a0'], draw(col) {
    for (const q of [-1, 1]) line([[q * 104, 0], [q * 70, -176]], 17); for (const q of [-1, 1]) line([[q * 104, 0], [q * 70, -176]], 10, '#a4693f'); for (const [a, b, l] of [[-98, 78, 0], [98, -78, 0]]) { line([[a, -14], [b, -150]], 12); line([[a, -14], [b, -150]], 6, '#a4693f'); }
    for (let k = 0; k < 7; k++) line([[-12, -12 - k * 24], [12, -12 - k * 24]], 5, INK); line([[-13, 0], [-13, -176]], 6); line([[13, 0], [13, -176]], 6);
    box(-118, -190, 236, 18, 3, '#a4693f', 4.5); box(-96, -278, 192, 90, 3, col, 5); win(-52, -238, 62, 46); win(52, -238, 62, 46); poly([[-126, -274], [0, -336], [126, -274]], '#8c79a8', 5); sign('PENTHOUSE', 0, -186, 134, .03);
  }, spots: [[-94, -46, 'ca'], [92, -50, 'ca'], [0, -108, 'cam'], [-52, -234, 'bm'], [54, -234, 'bm'], [-100, -204, 'lm'], [100, -206, 'lm'], [-44, -300, 'r'], [52, -296, 'cr'], [2, -250, 'cl'], [2, -30, 'ma']] },
  yurt: { cols: ['#f2ead8', '#a8d0c0', '#e8b8a0'], draw(col) {
    box(-146, -128, 292, 128, 10, col, 5); poly([[-164, -122], [-28, -244], [28, -244], [164, -122]], '#d9694f', 5); for (const q of [-86, -30, 30, 86]) line([[q * .22, -242], [q, -124]], 3); box(-32, -262, 64, 22, 8, '#8c79a8', 4.5);
    box(-36, -104, 72, 104, [34, 34, 2, 2], '#5b7f8f', 4.5); dot(22, -48, 5, '#ffd23f', 3); win(94, -66, 56, 46); sign('NO CORNERS', 0, -146, 146, .03);
  }, spots: [[-104, -86, 'c'], [-82, -28, 'cma'], [94, -62, 'bm'], [58, -18, 'ma'], [-130, -132, 'l'], [120, -134, 'l'], [-64, -192, 'cr'], [66, -190, 'cr'], [0, -62, 'ac'], [0, -272, 'r'], [134, -22, 'ca']] },
  trailer: { cols: ['#8fd3e8', '#ffb3a0', '#c5b3e6'], draw(col) {
    limb(-150, -40, -176, -30, 9, '#8b8590'); box(-150, -196, 300, 160, [58, 40, 16, 16], '#fff', 5); c.save(); c.beginPath(); c.roundRect(-148, -194, 296, 156, [56, 38, 14, 14]); c.clip(); rect(-150, -112, 300, 80, col); line([[-150, -112], [150, -112]], 4); c.restore();
    for (const q of [-62, 74]) { dot(q, -26, 27, '#3a3148', 5); dot(q, -26, 11, '#d9d3dd', 3); } win(-88, -146, 74, 46); win(98, -146, 60, 46); box(-14, -168, 54, 130, 6, '#fff6df', 4.5); win(13, -140, 32, 32); dot(30, -96, 4, '#ffd23f', 3); poly([[-48, -200], [-40, -218], [16, -218], [24, -200]], '#8b8590', 4.5); for (const q of [-1, 1]) box(q * 128 - 9, -40, 18, 40, 2, '#a4693f', 4); sign('EASY TO MOVE', -72, -82, 132, .02);
  }, spots: [[-90, -142, 'bm'], [100, -142, 'bm'], [92, -84, 'cla'], [134, -96, 'c'], [-16, -230, 'r'], [100, -204, 'lr'], [-112, -196, 'l'], [12, -66, 'ca'], [6, -14, 'ma'], [-112, -44, 'cl']] },
  treehouse: { cols: ['#c98d5b', '#e0b070', '#9fb87a'], draw(col) {
    poly([[-46, 0], [-34, -190], [-40, -320], [40, -320], [34, -190], [46, 0]], '#8b5a4c', 5); for (const [x, y, r] of [[-86, -318, 44], [80, -322, 46], [0, -346, 52]]) dot(x, y, r, '#56a565', 5);
    box(-132, -148, 264, 16, 3, '#a4693f', 4.5); for (const q of [-1, 1]) limb(q * 104, -134, q * 34, -72, 10, '#a4693f'); box(-108, -248, 216, 100, 3, col, 5); for (const y of [-223, -198, -173]) line([[-106, y], [106, y]], 2.5, 'rgba(42,26,58,.3)'); poly([[-130, -244], [-90, -296], [96, -290], [130, -244]], '#d9694f', 5); win(-64, -194, 54, 50); box(26, -222, 52, 74, 3, '#5b3f77', 4.5); line([[92, -132], [104, 0]], 5); line([[118, -132], [130, 0]], 5); for (let k = 0; k < 5; k++) line([[95 + k * 2.4, -110 + k * 24], [120 + k * 2.4, -110 + k * 24]], 4); sign('UPPER FLOOR ONLY', 0, -106, 172, .03);
  }, spots: [[-64, -190, 'bm'], [0, -44, 'ca'], [0, -226, 'c'], [-96, -158, 'ma'], [96, -238, 'l'], [-112, -240, 'l'], [92, -172, 'ca'], [-46, -284, 'r'], [52, -272, 'cr'], [52, -180, 'ac'], [112, -62, 'm']] },
};
const FLAW = { c: 'crack', l: 'leak', a: 'ants', m: 'mouse', b: 'bat', r: 'racc' };
const PER = [2, 3, 3, 3, 3]; // problems per building
function inspections() {
  return ['shed', ...mix(Object.keys(SITES).slice(1)).slice(0, PER.length - 1)].map((k, i) => {
    const seen = {}, spots = []; for (const [x, y, ks] of mix(SITES[k].spots)) { if (spots.length === PER[i]) break; const kind = pick([...ks]); if ((seen[kind] || 0) >= 2) continue; seen[kind] = (seen[kind] || 0) + 1; spots.push({ x: 200 + x, y, k: FLAW[kind], ph: rnd(0, 6), f: 0 }); }
    return { k, col: pick(SITES[k].cols || ['']), spots };
  });
}
function flaw(k, t, up = 1) {
  if (k === 'crack') { line([[-13, -17], [-3, -6], [-10, 3], [4, 9], [0, 20]], 5); line([[-3, -6], [10, -11]], 4); }
  if (k === 'leak') { const q = (t * 1.3) % 1; dot(0, -10, 9, '#4aa3df', 3, 6); c.beginPath(); c.moveTo(0, -4 + q * 26); c.quadraticCurveTo(9, 10 + q * 26, 0, 12 + q * 26); c.quadraticCurveTo(-9, 10 + q * 26, 0, -4 + q * 26); paint('#4aa3df', 3); }
  if (k === 'mouse') at(0, (1 - up) * 14, up, 0, () => { dot(-10, -9, 8, '#c9bfd6', 3); dot(10, -9, 8, '#c9bfd6', 3); dot(0, 0, 13, '#c9bfd6', 3, 11); dot(-5, -2, 2, INK, 0); dot(5, -2, 2, INK, 0); dot(0, 5, 3, '#ff5a8a', 0); });
  if (k === 'bat') at(0, 0, up, 0, () => { const f = Math.sin(t * 15) * 6; poly([[-6, 0], [-24, -10 - f], [-19, 7]], '#54427a', 3); poly([[6, 0], [24, -10 - f], [19, 7]], '#54427a', 3); dot(0, 0, 10, '#54427a', 3); dot(-4, -2, 2.4, '#ffd23f', 0); dot(4, -2, 2.4, '#ffd23f', 0); });
  if (k === 'racc') at(0, (1 - up) * 26, up, 0, () => { poly([[-15, -12], [-14, -25], [-4, -16]], '#8b8590', 3); poly([[15, -12], [14, -25], [4, -16]], '#8b8590', 3); dot(0, -2, 19, '#a9a3ae', 3, 16); box(-16, -9, 32, 11, 5, '#3a3148', 0); dot(-7, -4, 3, '#fff', 0); dot(7, -4, 3, '#fff', 0); dot(0, 6, 3.5, INK, 0); });
  if (k === 'ants') for (let i = 0; i < 6; i++) { const q = -28 + (i * 11 + t * 9) % 60; dot(q, Math.sin(q * .3) * 5, 4, '#3b2720', 0, 3); dot(q + 5, Math.sin(q * .3) * 5, 2.6, '#3b2720', 0); }
}
M.inspect = mini({
  id: 'inspect', name: 'Site Inspection', time: 35, col: '#3a9162', winText: 'All inspected!',
  how: 'Tap every crack, leak and pest in all 5 buildings. A wrong tap costs 2 seconds.',
  icon(t) { at(-70, -40, 1.5, 0, () => flaw('crack', t)); at(0, -66, 1.4, 0, () => flaw('leak', t)); at(70, -36, 1.4, 0, () => flaw('racc', t)); },
  init(s) { this.now = s; Object.assign(s, { jobs: inspections(), i: 0, move: 0, done: 0, miss: [] }); },
  vis: (s, p) => /mouse|bat|racc/.test(p.k) ? clamp(Math.sin(s.t * 1.25 + p.ph) * 3 + 1.8, 0, 1) : 1,
  update(s, dt) {
    for (const m of s.miss) m.t += dt; s.miss = s.miss.filter(m => m.t < .8); const J = s.jobs[s.i]; for (const p of J.spots) if (p.f) p.f += dt;
    if (s.done) { s.left += dt; if ((s.done += dt) > .95) { if (s.i === s.jobs.length - 1) return s.end(true); s.done = 0; s.i++; s.move = .35; } } // the clock waits while he stamps it and walks on
    else if (s.move > 0) { s.left += dt; s.move = Math.max(0, s.move - dt); }
  },
  draw(s, play) {
    const b = H * .74, J = s.jobs[s.i], left = J.spots.filter(p => !p.f).length, out = clamp((s.done - .62) / .33, 0, 1), x = s.over ? 0 : -out * out * 460 + (s.move / .35) ** 2 * 460; woods(s.t);
    c.save(); c.translate(x, 0); at(200, b, 1, 0, () => { c.lineJoin = 'round'; SITES[J.k].draw(J.col); });
    for (const p of J.spots) at(p.x, b + p.y, 1, 0, () => { if (p.f) at(0, 0, pop(p.f * 3), 0, () => { dot(0, 0, 21, '#56bd6c', 4); txt('✓', 0, 1, 28, { col: '#fff' }); }); else if (play || s.t) flaw(p.k, s.t + p.ph, this.vis(s, p)); });
    if (s.done > .12) at(200, b - 150, pop((s.done - .12) * 5), -.16, () => { box(-122, -32, 244, 64, 10, 'rgba(255,255,255,.93)', 0); c.beginPath(); c.roundRect(-116, -26, 232, 52, 8); paint(null, 5, '#d8342b'); txt('INSPECTED', 0, 2, 37, { col: '#d8342b' }); });
    c.restore();
    person(58, H * .93, .95, { ...BRICE, hat: 'helmet', hatCol: '#ffd23f' }, s.done ? 'happy' : s.i > 2 ? 'worried' : 'smug', 'hold', s.t); at(62, H * .93 - 62, 1, -.1, () => { box(-15, -19, 30, 36, 3, '#fff', 3.5); box(-7, -23, 14, 8, 2, '#8b8590', 2.5); });
    box(150, H * .855, 226, 74, 18, '#fff6df', 4); txt(left ? `${left} to find` : 'All found!', 263, H * .855 + 24, 24); s.jobs.forEach((q, i) => at(187 + i * 38, H * .855 + 64, .3, 0, () => house(0, 0, i < s.i || (i === s.i && !left) ? '#56bd6c' : i === s.i ? '#ffd23f' : '#d9d3dd')));
    for (const m of s.miss) txt('-2 sec', m.x, m.y - m.t * 40, 24, { col: '#ff5a4e', edge: '#fff', edgeW: 7 });
  },
  down(s, x, y) {
    if (s.done || s.move) return; const b = H * .74, J = s.jobs[s.i]; let best = null, bd = 36; for (const p of J.spots) if (!p.f && this.vis(s, p) > .3) { const d = Math.hypot(p.x - x, b + p.y - y); if (d < bd) { bd = d; best = p; } }
    if (best) { best.f = .01; SFX.good(); spray(best.x, b + best.y, 8, ['#ffd23f', '#56bd6c'], 160); if (J.spots.every(p => p.f)) { s.done = .001; setTimeout(SFX.boom, 160); } }
    else if (y < H * .8 && y > 50 && !J.spots.some(p => p.f && p.f < .5 && Math.hypot(p.x - x, b + p.y - y) < 36)) { s.left -= 2; s.miss.push({ x, y, t: 0 }); SFX.bad(); }
  },
  failTime: 3.4,
  failText: '"Structurally perfect," Brice writes on the form.',
  fail(t) {
    const J = this.now ? this.now.jobs[this.now.i] : { k: 'shed' }; woods(t); const f = clamp((t - 2) * 1.3, 0, 1); at(200, H * .74, 1, Math.sin(t * 9) * .02 * (1 - f), () => { c.scale(1, 1 - f * f * .93); SITES[J.k].draw(J.col); });
    if (f > .8) for (let i = 0; i < 9; i++) dot(20 + i * 46, H * .74 - (i % 3) * 14 - (t - 2.6) * 8, 34, 'rgba(255,246,223,.8)', 0); person(200, H * .84, 1.2, { ...BRICE, hat: 'helmet', hatCol: '#ffd23f' }, 'happy', 'salute', t);
  },
});

/* ===== Range ===== */
const ORDERS = ['SALUTE THAT SQUIRREL!', 'BLINK LOUDER!', 'DO A PUSH-UP WITH YOUR EYES!', 'IRON THE SAND!', 'WHO ORDERED WEATHER?', 'MARCH IN PLACE, BUT FASTER!', 'POLISH THE HORIZON!', 'THAT CACTUS OUTRANKS YOU!'];
const SARGE = { skin: '#d99a72', hair: '#5b3f2c', style: 'bald', shirt: '#7d8a4e', pants: '#5f6b3a', camo: 1, hat: 'drill' };
function range() { sky('#ff9f6b', '#ffe3a3', H * .5); sun(310, 130, 34); poly([[-20, H * .42], [60, H * .3], [120, H * .38], [200, H * .26], [290, H * .37], [350, H * .31], [430, H * .42]], '#c96f5a', 4); rect(-20, H * .41, W + 40, H, '#edc27c'); line([[-20, H * .41], [W + 20, H * .41]], 4); for (const y of [.52, .66]) { rect(-20, H * y, W + 40, 18, '#d9a45c'); line([[-20, H * y], [W + 20, H * y]], 3.5); } for (const [x, y, s] of [[34, .48, .8], [372, .47, 1]]) at(x, H * y, s, 0, () => { limb(0, 0, 0, -52, 15, '#56a05c'); limb(0, -22, 20, -36, 9, '#56a05c', .4); limb(0, -30, -18, -46, 9, '#56a05c', -.4); }); }
function target(k = 0) { limb(0, 4, 0, -14, 6, '#a4693f'); dot(0, -40, 29, '#fff', 4); dot(0, -40, 20, '#ff5a4e', 3); dot(0, -40, 10, '#fff', 3); dot(0, -40, 4, '#ff5a4e', 0); if (k) { dot(0, -98, 24, '#ffd23f', 4, 28); line([[-12, -76], [-10, -66]], 3); line([[12, -76], [10, -66]], 3); } }
// A chunky toy-box rifle. It points along +x, with the trigger hand at 0, 0 and the muzzle at 82.
function rifle() {
  poly([[-12, -8], [-44, -3], [-47, 17], [-32, 17], [-6, 6]], '#b8743f', 3.5); limb(-1, 5, -6, 17, 8, '#b8743f'); poly([[14, 6], [28, 6], [34, 25], [20, 27]], '#4b4460', 3.5);
  box(48, -8, 30, 9, 3, '#6b6484', 3.5); box(-14, -11, 42, 18, 5, '#6b6484', 3.5); box(26, -11, 32, 16, 6, '#b8743f', 3.5); for (const x of [35, 42, 49]) line([[x, -7], [x, 1]], 2); box(74, -11, 10, 15, 3, '#ff8a3c', 3.5); box(0, -18, 20, 8, 3, '#4b4460', 3);
}
const POST = { x: 344, y: -31, s: 1.05 }, GRIP = [-35, -68]; // where Brice stands, and the rifle's grip on him
const gripAt = () => [POST.x + GRIP[0] * POST.s, H + POST.y + GRIP[1] * POST.s];
const aimAt = (x, y) => { const [gx, gy] = gripAt(); return clamp(Math.atan2(y - gy, x - gx), -2.62, -1.62); };
function gunner(s, face) {
  const kick = s.kick || 0, a = s.aim + kick * .12, back = kick * 11, dodge = s.pie && s.pie.ok ? Math.sin(clamp((s.pie.t - s.pie.at) * 3.4, 0, Math.PI)) : 0;
  at(POST.x, H + POST.y + dodge * 48, POST.s, kick * .07, () => {
    person(0, 0, 1, { ...BRICE, shirt: '#7d8a4e', tie: 0, camo: 1, hat: 'helmet' }, face, 'aim', s.t);
    const X = d => GRIP[0] + Math.cos(a) * (d - back), Y = d => GRIP[1] + Math.sin(a) * (d - back), hand = (x0, d) => { limb(x0, -74, X(d), Y(d), 10, '#7d8a4e', x0 < 0 ? .12 : -.12); };
    hand(20, 0); at(X(0), Y(0), 1, a, () => { c.scale(1, -1); rifle(); if (s.flash > 0) burst(98, -4, 22, '#ffd23f', 8, s.t * 9); }); hand(-20, 40); dot(X(0), Y(0), 7, BRICE.skin); dot(X(40), Y(40), 7, BRICE.skin);
  });
  box(302, H - 32, 90, 40, 5, '#a4693f', 4); line([[306, H - 14], [388, H - 14]], 2.5); // he ducks behind this
}
M.range = mini({
  id: 'range', name: 'Basic Mayhem', time: 30, col: '#7d8a4e', winText: 'Hoo-ah!',
  how: 'Tap targets as they pop up. Hit 25! When the sergeant yells PIE, swipe to dodge.',
  icon(t) { at(-54, 6, 1.1, 0, () => target()); at(58, -34, 1, t * 2, () => pie()); },
  init(s) { Object.assign(s, { tg: [], next: .3, hit: 0, order: ORDERS[0], ot: 0, pie: null, pt: 7, splat: 0, booms: [], aim: -2.1, kick: 0, flash: 0, shot: null, mood: 0, bird: null, birdIn: 0 }); },
  update(s, dt) {
    const q = s.ramp; if ((s.next -= dt) <= 0) { s.next = lerp(.95, .48, q); const row = Math.random() * 3 | 0, k = row === 2 && Math.random() < .5 ? 1 : 0; s.tg.push({ x: rnd(46, 354), y: k ? H * rnd(.3, .38) : H * [.52, .66, .4][row] + 6, k, t: 0, life: lerp(1.9, 1.25, q), v: Math.random() < .35 ? pick([-60, 60]) : 0 }); }
    for (const g of s.tg) { g.t += dt; g.x += g.v * dt; if (g.x < 36 || g.x > 364) g.v *= -1; } s.tg = s.tg.filter(g => g.t < g.life && !g.dead); for (const b of s.booms) b.t += dt; s.booms = s.booms.filter(b => b.t < .45);
    if ((s.ot += dt) > 3.4) { s.ot = 0; s.order = pick(ORDERS.filter(o => o !== s.order)); } s.splat = Math.max(0, s.splat - dt);
    // The eagle glides over once he is on a roll, and comes back round until somebody shoots it. Then it does not.
    if (!s.bird && s.hit >= 8 && (s.birdIn -= dt) <= 0) s.bird = { x: W + 60, y: 112, t: 0, dead: 0 };
    if (s.bird) { const b = s.bird, land = H * .41 + 14; b.t += dt; if (!b.dead) { b.x -= dt * 62; b.y = 112 + Math.sin(b.t * 2) * 7; if (b.x < -60) { s.bird = null; s.birdIn = 1.5; } } else { b.dead += dt; if (b.dead > .7 && b.y < land) { b.y = Math.min(land, b.y + dt * (50 + (b.dead - .7) * 70)); b.x = clamp(b.x + Math.sin(b.dead * 4) * dt * 46, 50, W - 50); if (b.y === land) { G.shake = 5; tone(110, .2, 'triangle', .12, 60); spray(b.x, land, 6, ['#6b4a34', '#fff'], 120); } } } }
    s.kick = Math.max(0, s.kick - dt * 5.5); s.flash -= dt; s.mood -= dt; if (s.shot && (s.shot.t += dt) > .4) s.shot = null;
    if (!s.shot && s.tg.length) s.aim = lerp(s.aim, aimAt(s.tg[0].x, s.tg[0].y - 40), 1 - Math.exp(-dt * 9)); // between shots he tracks the oldest target
    if (!s.pie && (s.pt -= dt) <= 0) { s.pie = { t: 0 }; tone(880, .3, 'sine', .1, 440); } if (s.pie && !s.pie.ok && (s.pie.t += dt) > 1.5) { s.pie = null; s.pt = 8; s.splat = 2; SFX.bad(); G.shake = 10; } if (s.pie && s.pie.ok && (s.pie.t += dt) > 2.1) { s.pie = null; s.pt = 7.5; }
  },
  timeUp: s => s.hit >= 25,
  draw(s) {
    range(); const big = s.hit; if (big > 8) at(80, H * .41, .55, 0, () => tank(s.t)); if (s.bird) fallenOrFlying(s);
    for (const g of [...s.tg].sort((a, b) => a.y - b.y)) { const k = Math.min(1, g.t * 7, (g.life - g.t) * 7); at(g.x, g.y, 1, 0, () => { c.scale(1, Math.max(k, .02)); target(g.k); }); }
    if (s.shot && s.shot.t < .09) { const [gx, gy] = gripAt(), m = 90 * POST.s; line([[gx + Math.cos(s.aim) * m, gy + Math.sin(s.aim) * m], [s.shot.x, s.shot.y]], 5, '#fff6b0'); }
    if (s.shot && !s.shot.hit) for (let i = 0; i < 3; i++) dot(s.shot.x + (i - 1) * 13, s.shot.y - s.shot.t * 40 - (i % 2) * 8, 10 - s.shot.t * 20, 'rgba(255,246,223,.85)', 0);
    if (s.bird && s.bird.dead) lastWord(s);
    for (const b of s.booms) { burst(b.x, b.y, 26 + b.t * 90, b.t < .2 ? '#ffd23f' : '#ff8a3c', 11, b.t * 3); }
    rect(-20, H * .8, W + 40, H, '#b98a4a'); line([[-20, H * .8], [W + 20, H * .8]], 4); for (let i = 0; i < 6; i++) box(-14 + i * 74, H * .8 - 14 - (i % 2) * 5, 72, 32, 14, '#d9b981', 4);
    person(52, H - 6, 1.05, SARGE, 'angry', 'point', s.t); gunner(s, s.pie ? (s.pie.ok ? 'happy' : 'shock') : s.bird && s.bird.dead && s.bird.dead < 2.5 ? 'shock' : s.mood > 0 ? (s.shot && !s.shot.hit ? 'worried' : 'happy') : 'smug');
    bubble(s.pie ? (s.pie.ok ? 'NICE DODGE!' : 'PIE! SWIPE! SWIPE!') : s.order, 194, H * .8 + 7, 172, 92, H - 112, { size: 15 }); box(136, H - 54, 130, 44, 14, '#fff6df', 4); txt(`${s.hit} / 25`, 201, H - 31, 25);
    if (s.pie) { const q = s.pie.t / 1.5, k = .3 + q * q * 2.6; at(s.pie.ok ? 200 + (s.pie.t - s.pie.at) * 500 : 200, lerp(H * .3, H * .45, q), k, s.pie.t * 5, pie); }
    if (s.splat) for (const [x, y, r] of [[120, .3, 80], [250, .42, 95], [170, .58, 74], [320, .24, 50], [60, .5, 44]]) { c.globalAlpha = Math.min(1, s.splat); dot(x, H * y + (2 - s.splat) * 30, r, '#fff6df', 4); c.globalAlpha = 1; }
  },
  down(s, x, y) {
    let b = null, bd = 48; const e = s.bird; for (const g of s.tg) { const d = Math.hypot(g.x - x, g.y - 40 - y); if (d < bd) { bd = d; b = g; } }
    if (e && !e.dead && Math.hypot(e.x - 4 - x, e.y - y) < Math.min(bd, 46)) { e.dead = .001; e.x = clamp(e.x, 50, W - 50); this.fire(s, e.x, e.y, 2); s.order = 'THAT WAS THE MASCOT!'; s.ot = 0; spray(e.x, e.y, 14, ['#6b4a34', '#8a6248', '#fff'], 190, { g: 120 }); tone(640, 1.1, 'sine', .1, 150); return; }
    if (b && !b.dead) { b.dead = 1; s.hit++; s.booms.push({ x: b.x, y: b.y - 40, t: 0 }); spray(b.x, b.y - 40, 7, ['#ff5a4e', '#fff', '#ffd23f'], 260); SFX.boom(); G.shake = 4; this.fire(s, b.x, b.y - 40, 1); } else if (!s.pie && y > 50 && y < H * .76) { SFX.chop(); this.fire(s, x, y, 0); } },
  fire(s, x, y, hit) { s.aim = aimAt(x, y); s.kick = 1; s.flash = .1; s.mood = .45; s.shot = { x, y, hit, t: 0 }; const [gx, gy] = gripAt(); G.parts.push({ x: gx, y: gy - 10, vx: rnd(60, 110), vy: -rnd(170, 230), l: .7, r: 4, a: 0, col: '#ffd23f', g: 700 }); }, // recoil, flash and one brass casing. A miss only kicks up dust
  swipe(s) { if (s.pie && !s.pie.ok) { s.pie.ok = 1; s.pie.at = s.pie.t; SFX.good(); } },
  failTime: 2.2,
  failText: 'Every target survived. The sergeant\'s hat did not.',
  fail(t) { range(); for (const [x, y] of [[70, .53], [160, .53], [250, .53], [340, .53]]) at(x, H * y + 6, 1.1, 0, () => target()); person(130, H * .84, 1.5, { ...SARGE, hole: 1 }, 'angry', 'hips', t); at(276, H * .84 - 92, 1.35, -2.2, () => { c.scale(1, -1); rifle(); }); person(290, H * .84, 1.35, { ...BRICE, shirt: '#7d8a4e', tie: 0, camo: 1, hat: 'helmet' }, 'worried', 'shrug', t); for (let i = 0; i < 3; i++) dot(140 + i * 6, H * .84 - 246 - ((t * 24 + i * 13) % 40), 5 + i, 'rgba(255,255,255,.8)', 0); },
});
function pie() { dot(0, 6, 34, '#d9a45c', 4, 14); dot(0, 0, 32, '#fff6df', 4, 15); for (const q of [-16, 0, 16]) dot(q, -8, 11, '#fff', 3); dot(0, -20, 6, '#ff5a4e', 3); }
function tank(t) { box(-60, -30, 120, 28, 14, '#5f6b3a', 4); for (let i = 0; i < 4; i++) dot(-40 + i * 27, -14, 9, '#8b8590', 3); box(-34, -56, 68, 28, 10, '#7d8a4e', 4); limb(30, -46, 86, -54, 8, '#7d8a4e'); }
function eagle(t, dead = 0, down = 0) {
  const flap = Math.sin(t * 7) * 16, w = down ? [[-9, -2], [-24, 10], [-15, 30], [-6, 14]] : dead ? [[-8, 0], [-50, -44 - Math.sin(t * 9) * 5], [-40, -8], [-10, 12]] : [[-8, 0], [-58, -18 - flap], [-40, 6], [-10, 12]]; // limp wings trail upwards as it drops, then fold
  const wings = () => { poly(w, '#6b4a34', 3.5); poly(w.map(([x, y]) => [-x, y]), '#6b4a34', 3.5); }; if (!down) wings();
  poly([[-6, 20], [-12, 34], [12, 34], [6, 20]], '#fff', 3); dot(0, 6, 13, '#6b4a34', 3.5, 18); if (down) wings();
  dot(-6, -12, 12, '#fff', 3.5); poly([[-17, -14], [-30, -7], [-16, -5]], '#ffc531', 3);
  if (!dead) { dot(-9, -14, 2, INK, 0); return line([[-15, -20], [-5, -17]], 2.5); }
  dot(-7, -13, 5.2, '#fff', 2); dot(-7.6, -12, 3.2, INK, 0); dot(-8.8, -13.6, 1.2, '#fff', 0); line([[-13, -19], [-3, -23]], 2.5); // big wet eye, worried brow
  if (!down) for (const o of [0, .5]) { const q = (dead * .8 + o) % 1; at(-6, -4 + q * 20, .7, 0, () => { c.globalAlpha = Math.min(1, (1 - q) * 4); sweat(0, 0); c.globalAlpha = 1; }); }
}
function fallenOrFlying(s) {
  const b = s.bird, down = b.dead && b.y >= H * .41 + 13.5; at(b.x, b.y, b.dead ? 1.5 : 1.15, down ? 1.3 : b.dead ? Math.sin(b.dead * 4) * .22 : 0, () => eagle(s.t, b.dead, down));
  if (down) { dot(b.x + 26, b.y + 13, 15, '#7fd0f5', 2.5, 4); const q = b.dead * .8 % 1; at(b.x + 24, b.y - 10 + q * 20, .95, 0, () => sweat(0, 0)); } // flat on its back, one tear at a time
}
function lastWord(s) { // stays readable in front of the targets, then lets the player get on with it
  const b = s.bird, down = b.y >= H * .41 + 13.5; if (down && !b.hush) b.hush = b.dead + 2.6;
  if (b.dead > .35 && !(b.dead > b.hush)) { const y = Math.max(46, b.y - 104); at(b.x, y + 44, pop((b.dead - .35) * 3), 0, () => { c.translate(-b.x, -y - 44); bubble('why?', b.x + (down ? 30 : 0), y, 96, b.x + (down ? 16 : -6), y + 60, { size: 24 }); }); }
}

/* ===== Cooking ===== */
const STEPS = [
  { n: 'Chop the artisan cheddar', h: 'Tap fast!', need: 12 }, { n: 'Stir the velouté', h: 'Draw circles!', need: 5 }, { n: 'Fold it. Thrice.', h: 'Swipe up 3 times!', need: 3 },
  { n: 'Hand-roll the elbow pasta', h: 'Drag side to side!', need: 8 }, { n: 'Serve the family', h: 'Drag the dish up to them!', need: 1 },
];
function kitchen() { rect(-20, -20, W + 40, H + 40, '#bfe8d8'); for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if ((x + y) % 2) rect(x * 62 - 20, 50 + y * 44, 62, 44, '#aeddca'); box(232, 70, 150, 116, 6, '#8fd8ff', 4); rect(234, 146, 146, 38, '#ffe9b8'); sun(340, 104, 15); at(268, 184, .6, 0, () => palm(0, 0, 1)); line([[307, 70], [307, 186]], 4); }
M.cook = mini({
  id: 'cook', name: 'Family Feast', time: 34, col: '#ff5a8a', winText: 'Magnifique!',
  how: 'Make Thrice-Folded Cheddar Velouté over Hand-Rolled Elbow Pasta. Follow each step. Ignore the box.',
  icon(t) { dish(-20, -16, 1, t); macBox(96, 4, .85, .06); },
  init(s) { Object.assign(s, { k: 0, n: 0, ang: null, turn: 0, dir: 0, dx: 0, flash: 0, box: 0, px: 200, py: 0, fold: 0 }); },
  update(s, dt) { s.flash = Math.max(0, s.flash - dt); s.box = Math.max(0, s.box - dt); s.fold = Math.max(0, s.fold - dt * 2.4); },
  add(s, q) { s.n += q; if (s.n >= STEPS[s.k].need - .001) { s.k++; s.n = 0; s.flash = .7; s.ang = null; SFX.good(); if (s.k >= STEPS.length) { s.k = 4; s.n = 1; s.end(true); } } },
  draw(s) {
    kitchen(); const y0 = H * .62, st = STEPS[s.k], serve = s.k === 4; const cy = H * .74;
    if (serve) family(y0 + 22, s.t, { x0: 4, k: .87, s: .95 }); else person(112, y0 + 26, 1.3, { ...BRICE, hat: 'chef', shirt: '#fff', tie: '#ff5a4e' }, s.n > 0 ? 'happy' : 'smug', 'hold', s.t);
    box(-20, y0, W + 40, H, 0, '#e8dccb', 4); rect(-20, y0 + 6, W + 40, 9, '#fff'); macBox(serve ? 366 : 344, y0 + 22, serve ? .8 : 1.15, .04 + (s.box ? Math.sin(s.t * 40) * .05 : 0)); if (s.box) bubble('No! We do this the hard way.', 250, y0 - 180, 220, 336, y0 - 72, { size: 16 });
    at(200, cy + 40, 1, 0, () => {
      if (s.k === 0) { box(-130, -34, 260, 84, 14, '#c98d5b', 4); const n = s.n; for (let i = 0; i < 12 - n; i++) box(-104 + (i + n) * 14, -36, 15, 44, 2, '#ffb01e', 3); for (let i = 0; i < n; i++) at(-104 + i * 12, 22 + (i % 3) * 6, 1, i, () => box(-7, -4, 14, 8, 2, '#ffc531', 2.5)); at(-104 + n * 14, -44 - (P.down ? 0 : 26), 1, 0, () => { poly([[-5, 46], [-5, -34], [34, -34], [34, 20]], '#d9d3dd', 4); box(-4, -84, 17, 52, 6, '#5b3f77', 4); }); }
      if (s.k === 1) { dot(0, 14, 118, '#8b8590', 5, 62); dot(0, 6, 100, '#ffc531', 4, 48); const a = s.a || 0; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 6, 30 + i * 24, 14 + i * 12, 0, a - 2, a); paint(null, 4, '#ffe59a'); } const x = Math.cos(a) * 62, y = 6 + Math.sin(a) * 28; limb(x, y, x + 34, y - 118, 11, '#a4693f'); }
      if (s.k === 2) { const f = s.fold; for (let i = 0; i <= s.n; i++) box(-100 + i * 8, 26 - i * 15, 200 - i * 16, 22, 11, i % 2 ? '#ffd76a' : '#ffc531', 4); at(0, 14 - s.n * 15, 1, 0, () => { c.scale(1, 1 - f * 2 || .01); box(-92, -50, 184, 50, 12, '#ffe59a', 4); }); poly([[-16, -92], [16, -92], [0, -118 - Math.sin(s.t * 6) * 6]], '#ff5a4e', 4); }
      if (s.k === 3) { for (let i = 0; i < 8; i++) { const done = i < s.n; at(-112 + i * 32, 34, 1, 0, () => { if (done) { c.beginPath(); c.arc(0, 0, 10, 2.6, 6.4); paint(null, 15, INK); c.beginPath(); c.arc(0, 0, 10, 2.6, 6.4); paint(null, 9, '#ffe59a'); } else box(-11, -7, 22, 14, 7, '#fff0c4', 3); }); } const px = clamp(s.px - 200, -110, 110); at(px, 14, 1, 0, () => { // upright, so it rolls the way the finger moves
        limb(0, -80, 0, 80, 9, '#5b3f77'); box(-18, -58, 36, 116, 15, '#c98d5b', 4); for (let i = 0; i < 3; i++) { const a = ((px / 18 + i * 1.05) % Math.PI + Math.PI) % Math.PI, x = -Math.cos(a) * 14; line([[x, -42], [x, 42]], 2.5, 'rgba(90,50,20,.35)'); } }); }
      if (serve) { const y = s.py; dish(s.px - 200, clamp(20 + y, -260, 30), 1.15, s.t); if (!P.down) poly([[-16, -92], [16, -92], [0, -118 - Math.sin(s.t * 6) * 6]], '#ff5a4e', 4); }
    });
    box(20, 52, 360, 82, 18, '#fff6df', 4); txt(`${s.k + 1}. ${st.n}`, 200, 78, 23, { max: 330 }); txt(st.h, 200, 104, 17, { body: 1, col: '#c23b5e' }); box(60, 118, 280, 10, 5, '#fff', 3); rect(62, 120, 276 * clamp(s.n / st.need, 0, 1), 6, '#ff5a8a');
    if (s.flash) at(200, H * .5, pop((.7 - s.flash) * 4), -.08, () => txt('Perfect!', 0, 0, 48, { col: '#ffd23f', edge: INK, edgeW: 12 }));
  },
  down(s, x, y) { const y0 = H * .62; if (Math.abs(x - (s.k === 4 ? 366 : 344)) < 40 && y > y0 - 80 && y < y0 + 26) { s.box = 1.8; SFX.bad(); return; } if (s.k === 0 && !s.flash) { this.add(s, 1); SFX.chop(); G.shake = 3; } s.lx = x; if (s.k === 4) { s.px = 200; s.py = 0; } },
  move(s, x, y, dx, dy) {
    if (s.flash) return;
    if (s.k === 1) { const a = Math.atan2((y - H * .74 - 46) * 2, x - 200); if (s.ang !== null) { let d = a - s.ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) < 1.6) this.add(s, Math.abs(d) / TAU); } if (s.k === 1) s.ang = a; s.a = a; }
    else if (s.k === 3) { s.px = x; const d = Math.sign(dx); if (d) { s.acc = d === s.dir ? (s.acc || 0) + Math.abs(dx) : Math.abs(dx); s.dir = d; if (s.acc > 62 && s.last !== d) { s.last = d; s.acc = 0; SFX.tap(); this.add(s, 1); if (s.k !== 3) { s.px = 200; s.py = 0; } } } }
    else if (s.k === 4) { s.px = clamp(s.px + dx, 60, 340); s.py += dy; if (s.py < -120) this.add(s, 1); }
  },
  up(s) { s.ang = null; if (s.k === 4 && !s.n) { s.px = 200; s.py = 0; } },
  swipe(s, d) { if (s.k === 2 && d === 'up' && !s.flash) { s.fold = 1; SFX.tap(); this.add(s, 1); } },
  failTime: 3.4,
  failText: 'Luckily, the family found the box.',
  fail(t) { kitchen(); const y0 = H * .62; if (t < 2) { person(200, y0 + 26, 1.35, { ...BRICE, hat: 'chef', shirt: '#fff' }, 'shock', 'shrug', t); } else family(y0 + 22, t, { pose: i => i === 2 ? 'wave' : i > 4 ? 'cheer' : 'hold' }); box(-20, y0, W + 40, H, 0, '#e8dccb', 4); rect(-20, y0 + 6, W + 40, 9, '#fff'); if (t < 2) { for (let i = 0; i < 10; i++) dot(200 + Math.sin(i * 2.4) * 90 * Math.min(1, t), y0 + 30 - i * 14 * Math.min(1, t * 1.5), 38, i % 2 ? '#8b8590' : '#a9a3ae', 3.5); } else { macBox(188, y0 - 140, 1, .1); for (let i = 0; i < 4; i++) at(56 + i * 96, y0 + 52, .55, 0, () => dish(0, 0, 1, t + i)); } },
});
