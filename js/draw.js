// Cartoon drawing kit. All scenes are drawn in a space 400 wide and H tall.
const cv = document.getElementById('game'), c = cv.getContext('2d');
const W = 400; let H = 720;
const INK = '#2a1a3a', TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const pop = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 7);

function paint(fill, lw = 3, ink = INK) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
function box(x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); paint(fill, lw); }
function dot(x, y, r, fill, lw, ry = r) { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); paint(fill, lw); }
function poly(p, fill, lw, open) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (!open) c.closePath(); paint(fill, lw); }
function line(p, w = 3, col = INK) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); paint(null, w, col); }
function limb(x1, y1, x2, y2, w, col, bend = 0) {
  const mx = (x1 + x2) / 2 + (y2 - y1) * bend, my = (y1 + y2) / 2 - (x2 - x1) * bend;
  for (const [lw, k] of [[w + 6, INK], [w, col]]) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.lineCap = 'round'; c.lineWidth = lw; c.strokeStyle = k; c.stroke(); }
}
function at(x, y, s, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1) c.scale(s, s); fn(); c.restore(); }
function sky(a, b, h = H) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-60, -60, W + 120, h + 60.5); }
function rect(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }

const TITLE = '"Lilita One","Arial Black",sans-serif', BODY = 'Nunito,"Trebuchet MS",sans-serif';
function txt(s, x, y, size, o = {}) {
  c.font = (o.body ? '800 ' : '') + size + 'px ' + (o.body ? BODY : TITLE);
  c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.max) { const w = c.measureText(s).width; if (w > o.max) { size *= o.max / w; c.font = (o.body ? '800 ' : '') + size + 'px ' + (o.body ? BODY : TITLE); } }
  if (o.edge) { c.lineWidth = o.edgeW || size * .26; c.strokeStyle = o.edge; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = o.col || INK; c.fillText(s, x, y);
}
function wrap(s, w, size, body) {
  c.font = (body ? '800 ' : '') + size + 'px ' + (body ? BODY : TITLE);
  const out = []; let l = '';
  for (const k of s.split(' ')) { const n = l ? l + ' ' + k : k; if (c.measureText(n).width > w && l) { out.push(l); l = k; } else l = n; }
  return out.push(l), out;
}
function para(s, x, y, w, size, o = {}) { const L = wrap(s, w, size, o.body), h = size * 1.25; L.forEach((l, i) => txt(l, x, y + i * h, size, o)); return L.length * h; }
function bubble(s, x, y, w, tx, ty, o = {}) { // centred on x, top at y, tail to tx,ty
  const size = o.size || 17, L = wrap(s, w - 24, size, 1), h = L.length * size * 1.25 + 20;
  x = clamp(x, w / 2 + 8, W - w / 2 - 8);
  const bx = clamp(tx, x - w / 2 + 24, x + w / 2 - 24), down = ty > y;
  const e = down ? y + h - 2 : y + 2;
  poly([[bx - 10, e], [tx, ty], [bx + 10, e]], '#fff');
  box(x - w / 2, y, w, h, 16, '#fff');
  rect(bx - 8.5, down ? e - 3 : e - 1, 17, 4.5, '#fff');
  L.forEach((l, i) => txt(l, x, y + 10 + size * .65 + i * size * 1.25, size, { body: 1 }));
  return h;
}
function caption(s, y = H - 106) { const L = wrap(s, 330, 19, 1), h = L.length * 24 + 24; const top = y + 34 - h / 2; box(20, top, 360, h, 18, '#fff6df', 4); L.forEach((l, i) => txt(l, 200, top + 24 + i * 24, 19, { body: 1 })); }

/* ---------- people ---------- origin at the feet, about 150 tall at s = 1 */
function person(x, y, s, o, face = 'happy', pose = 'stand', t = 0) {
  at(x, y, s, 0, () => {
    if (o.flip) c.scale(-1, 1);
    const bob = Math.sin(t * 5) * 1.5, sh = o.shirt, sk = o.skin;
    dot(0, 1, 34, 'rgba(42,26,58,.22)', 0, 7);
    if (!o.noLegs) { limb(-10, -40, -12, -7, 13, o.pants); limb(10, -40, 12, -7, 13, o.pants); dot(-16, -4, 11, '#3b2720', 3, 6); dot(16, -4, 11, '#3b2720', 3, 6); }
    c.translate(0, bob);
    const arm = { stand: [-31, -48, 31, -48], cheer: [-40, -118, 40, -118], wave: [-31, -48, 42, -116], hold: [-20, -62, 20, -62], shrug: [-44, -74, 44, -74], salute: [-31, -48, 24, -116], hips: [-22, -52, 22, -52], point: [-31, -48, 50, -84] }[pose] || [];
    if (pose === 'cheer') { arm[1] += Math.sin(t * 12) * 6; arm[3] -= Math.sin(t * 12) * 6; }
    if (pose === 'wave') arm[2] += Math.sin(t * 9) * 8;
    const arms = () => { const b = pose === 'hips' ? -.55 : .12; limb(-20, -76, arm[0], arm[1], 10, sh, b); limb(20, -76, arm[2], arm[3], 10, sh, -b); dot(arm[0], arm[1], 7, sk); dot(arm[2], arm[3], 7, sk); };
    if (pose !== 'hold' && pose !== 'salute' && pose !== 'aim') arms(); // 'aim' leaves the arms to whoever draws the rifle
    c.beginPath(); c.moveTo(-21, -80); c.quadraticCurveTo(0, -90, 21, -80); c.lineTo(23, -38); c.quadraticCurveTo(0, -31, -23, -38); c.closePath(); paint(sh, 3.5);
    if (o.tie) { poly([[-9, -84], [0, -77], [9, -84]], '#fff', 2); poly([[-4, -79], [4, -79], [6, -52], [0, -45], [-6, -52]], o.tie, 2.5); }
    if (o.camo) for (const [a, b] of [[-11, -68], [9, -60], [-6, -48], [13, -76]]) dot(a, b, 6, '#55663a', 0, 4);
    if (pose === 'hold' || pose === 'salute') arms();
    head(0, -112, o, face, t);
  });
}
function head(x, y, o, face, t = 0) {
  at(x, y, 1, 0, () => {
    const hr = o.hair, st = o.style;
    if (st === 'long') { c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(-40, 34, -27, 38); c.lineTo(27, 38); c.quadraticCurveTo(40, 34, 34, -8); c.closePath(); paint(hr, 3.5); }
    if (st === 'bun') dot(0, -36, 14, hr, 3.5);
    if (st === 'pigtails') for (const q of [-1, 1]) { at(q * 35, -2, 1, q * -.35, () => { c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(q * 24, 4, q * 7, 36); c.quadraticCurveTo(q * -10, 18, 0, -8); c.closePath(); paint(hr, 3.5); }); }
    if (st === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * (.92 + i / 8 * 1.16); dot(Math.cos(a) * 30, Math.sin(a) * 30 + 2, 13, hr, 3.5); }
    const ear = st === 'fade' ? 8.5 : 7; dot(-31, 3, ear, o.skin); dot(31, 3, ear, o.skin);
    dot(0, 0, 31, o.skin, 3.5, 32);
    c.save(); c.beginPath(); c.ellipse(0, 0, 29, 30, 0, 0, TAU); c.clip(); dot(22, 10, 26, 'rgba(120,40,60,.13)', 0, 40); c.restore();
    if (o.beard) { c.beginPath(); c.arc(0, 2, 30, .15, Math.PI - .15); c.quadraticCurveTo(0, 12, 28, 6); paint(o.beard, 3); }
    if (st === 'fade') { // short clipped sides, thick brushed-up top
      c.globalAlpha = .5; for (const q of [-1, 1]) poly([[q * 31, -4], [q * 30, -14], [q * 23, -25], [q * 21, -15], [q * 26, -4]], hr, 0); c.globalAlpha = 1;
      c.beginPath(); c.moveTo(-26, -18); c.quadraticCurveTo(-27, -30, -17, -34); c.quadraticCurveTo(-11, -39, -4, -37); c.quadraticCurveTo(3, -42, 10, -37); c.quadraticCurveTo(18, -38, 21, -32); c.quadraticCurveTo(28, -27, 26, -18); c.quadraticCurveTo(22, -23, 17, -24); c.quadraticCurveTo(0, -21, -15, -26); c.quadraticCurveTo(-22, -24, -26, -18); paint(hr, 3.5);
      for (const [q, w] of [[-11, -30], [0, -31], [11, -30]]) line([[q - 2, w + 2.5], [q + 3, w - 3]], 2, '#6b5042');
    } else if (st !== 'bald') {
      c.beginPath(); c.moveTo(-32, 1);
      if (st === 'short') { c.quadraticCurveTo(-37, -34, -6, -37); c.quadraticCurveTo(4, -47, 14, -36); c.quadraticCurveTo(38, -30, 32, 1); c.quadraticCurveTo(25, -9, 22, -15); c.quadraticCurveTo(0, -9, -18, -19); c.quadraticCurveTo(-26, -10, -32, 1); }
      else { c.quadraticCurveTo(-34, -35, 0, -35); c.quadraticCurveTo(34, -35, 32, 1); c.quadraticCurveTo(22, -20, 0, -19); c.quadraticCurveTo(-22, -20, -32, 1); }
      paint(hr, 3.5);
    } else { line([[-27, -2], [-31, 8]], 8, hr); line([[27, -2], [31, 8]], 8, hr); }
    if (o.bow) for (const q of [-1, 1]) dot(q * 33, -9, 6.5, o.bow, 3);
    const blink = !o.lid && (t % 3.4) > 3.25, [gx, gy] = o.gaze || [face === 'worried' ? 0 : 1, 0], lid = o.lid || 0;
    const big = face === 'shock' ? 8 : 6;
    for (const s of [-1, 1]) {
      if (lid < 0) { c.beginPath(); c.arc(s * 11, 3, 6.5, Math.PI + .3, -.3); paint(null, 3); } // happy squeezed shut
      else if (blink || face === 'smug' || lid > .92) line([[s * 11 - 6, -1 + (lid > .92 ? 3 : 0)], [s * 11 + 6, -1 + (lid > .92 ? 3 : 0)]], 3);
      else { dot(s * 11, -1, big, '#fff', 2.5, big + 1.5); if (o.eyes) dot(s * 11 + gx, gy, 4.8, o.eyes, 0); dot(s * 11 + gx, gy, face === 'shock' || o.eyes ? 2.5 : 3.4, INK, 0);
        if (lid) { const r = big + 1.5, y = -1 - r + r * 2 * lid; c.save(); c.beginPath(); c.ellipse(s * 11, -1, big + 1.2, r + 1.2, 0, 0, TAU); c.clip(); rect(s * 11 - 12, -14, 24, y + 14, o.skin); rect(s * 11 - 12, y - 1.2, 24, 2.6, INK); c.restore(); } }
      const b = { worried: 4, angry: -4, sad: 4, shock: 0 }[face] || (o.stache ? 2.5 : 0), l = face === 'shock' ? -18 : -14;
      line([[s * 5, l - b + 2], [s * 17, l + b]], 3.5);
    }
    if (o.glasses) { for (const s of [-1, 1]) dot(s * 12, 0, 10, 'rgba(255,255,255,.25)', 3); line([[-2, 0], [2, 0]], 3); }
    c.beginPath(); c.moveTo(-2, 5); c.quadraticCurveTo(5, 9, 0, 11); if (!o.stache) paint(null, 2.5); else { c.beginPath(); c.moveTo(-3, 3); c.quadraticCurveTo(4, 8, 3, 3); paint(null, 2.2); }
    c.save(); if (o.stache) c.translate(0, 1.5);
    c.beginPath();
    if (o.mouth != null) { c.ellipse(0, 18 + o.mouth * 2, 6 + o.mouth * 5, 2 + o.mouth * 9, 0, 0, TAU); paint('#8b2f45', 2.5); }
    else if (face === 'happy' && o.stache) { c.moveTo(-14, 12); c.quadraticCurveTo(0, 17, 14, 12); c.quadraticCurveTo(10, 26, 0, 26); c.quadraticCurveTo(-10, 26, -14, 12); paint('#8b2f45', 2.5); rect(-8, 14.5, 16, 3.5, '#fff'); }
    else if (face === 'happy') { c.moveTo(-12, 15); c.quadraticCurveTo(0, 18, 12, 15); c.quadraticCurveTo(8, 27, 0, 27); c.quadraticCurveTo(-8, 27, -12, 15); paint('#8b2f45', 2.5); }
    else if (face === 'shock' || face === 'angry') { c.ellipse(0, 20, face === 'angry' ? 11 : 6, 7, 0, 0, TAU); paint('#8b2f45', 2.5); }
    else if (face === 'smug') { c.moveTo(-8, 18); c.quadraticCurveTo(4, 23, 12, 14); paint(null, 3); }
    else { c.moveTo(-9, 22); c.quadraticCurveTo(0, 14, 9, 22); paint(null, 3); }
    c.restore();
    if (o.stache) { c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(8, 5.5, 14, 11); c.quadraticCurveTo(16, 13, 16, 15.5); c.quadraticCurveTo(8, 14.5, 0, 14.5); c.quadraticCurveTo(-8, 14.5, -16, 15.5); c.quadraticCurveTo(-16, 13, -14, 11); c.quadraticCurveTo(-8, 5.5, 0, 9); paint(o.stache, 2.2); }
    if (o.hat === 'drill') { dot(0, -20, 44, '#6b5a34', 3.5, 8); c.beginPath(); c.moveTo(-23, -22); c.quadraticCurveTo(-24, -52, 0, -48); c.quadraticCurveTo(24, -52, 23, -22); c.closePath(); paint('#7d6a3e', 3.5); rect(-22, -28, 44, 5, INK); if (o.hole) dot(4, -38, 6, '#bfe6ff', 3); }
    if (o.hat === 'helmet') { c.beginPath(); c.moveTo(-37, -6); c.quadraticCurveTo(-36, -44, 0, -44); c.quadraticCurveTo(36, -44, 37, -6); c.quadraticCurveTo(0, -18, -37, -6); paint(o.hatCol || '#6d8046', 3.5); if (o.hatCol) box(-7, -48, 14, 30, 6, o.hatCol, 3); else { dot(-14, -26, 7, '#55663a', 0, 5); dot(12, -31, 8, '#55663a', 0, 5); } }
    if (o.hat === 'chef') { box(-24, -42, 48, 18, 4, '#fff'); for (const q of [-18, 0, 18]) dot(q, -50, 15, '#fff'); rect(-22, -46, 44, 14, '#fff'); }
    if (o.hat === 'party') { poly([[-15, -28], [15, -28], [0, -64]], o.hatCol || '#ff5a8a'); dot(0, -64, 6, '#ffd23f'); }
  });
}
/* ---------- props ---------- */
function cloud(x, y, s) { at(x, y, s, 0, () => { c.beginPath(); c.moveTo(-40, 12); c.arc(-30, 2, 16, 2.4, 4.6); c.arc(-6, -10, 22, 3.4, 5.6); c.arc(24, 0, 17, 4.4, 1.2); c.closePath(); paint('#fff', 0); }); }
function sun(x, y, r) { dot(x, y, r * 1.45, 'rgba(255,240,170,.35)', 0); dot(x, y, r, '#ffe27a', 0); }
function palm(x, y, s, t = 0) {
  at(x, y, s, 0, () => {
    limb(0, 0, 10, -92, 8, '#a4693f', .08);
    for (let i = 0; i < 6; i++) { const a = -2.9 + i * .52 + Math.sin(t * 1.4 + i) * .04; c.beginPath(); c.moveTo(10, -94); c.quadraticCurveTo(10 + Math.cos(a) * 26, -122 + Math.sin(a) * 14, 10 + Math.cos(a) * 48, -92 + Math.sin(a) * 26 + 12); c.quadraticCurveTo(10 + Math.cos(a) * 22, -104 + Math.sin(a) * 12, 10, -94); paint(i % 2 ? '#3fa35b' : '#56bd6c', 2.5); }
  });
}
function redwood(x, y, s, far) {
  at(x, y, s, 0, () => {
    poly([[-13, 0], [-8, -230], [8, -230], [15, 0]], far ? '#8a5a55' : '#a5512f', far ? 0 : 3);
    for (let i = 0; i < 6; i++) { const w = 26 + i * 9, yy = -290 + i * 34; c.beginPath(); c.moveTo(0, yy - 30); c.quadraticCurveTo(w * .5, yy, w, yy + 20); c.quadraticCurveTo(0, yy + 32, -w, yy + 20); c.quadraticCurveTo(-w * .5, yy, 0, yy - 30); paint(far ? '#5d9a8c' : i % 2 ? '#2f7d54' : '#3a9162', far ? 0 : 3); }
  });
}
function tower(x, y, w, h, col, rot = 0, cols = 4, rows = 6, sign) { // base centre at x,y
  at(x, y, 1, rot, () => {
    box(-w / 2, -h, w, h, 4, col, 4); c.save(); c.beginPath(); c.rect(w * .2, -h + 2, w * .3 - 2, h - 4); c.clip(); rect(0, -h, w, h, 'rgba(42,26,58,.14)'); c.restore();
    const gx = w / (cols + .6), gy = (h - 44) / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) box(-w / 2 + gx * (q + .3) + gx * .12, -h + 14 + gy * r, gx * .74, gy * .62, 2, (r * 7 + q * 3) % 5 ? '#cdeeff' : '#ffe27a', 2.5);
    box(-14, -30, 28, 30, 2, '#5b3f77', 3);
    if (sign) { box(-w / 2 - 10, -h - 30, w + 20, 34, 6, '#ff5a4e', 4); txt(sign, 0, -h - 12, 15, { col: '#fff', max: w + 4 }); }
  });
}
// A boxy little wagon-SUV: long glassy cabin, roof rails, dark cladding round the wheels and spoked rims. No badges.
function carSide(x, y, s, col, t = 0, driver) {
  at(x, y, s, 0, () => {
    const trim = '#4b4460', path = q => { c.beginPath(); q.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); }, front = [[1, -73], [16, -73], [35, -46], [1, -46]];
    dot(0, 3, 66, 'rgba(42,26,58,.25)', 0, 7); c.save(); c.translate(0, Math.sin(t * 22) * .8);
    line([[-44, -86], [14, -86]], 4.5, INK); for (const q of [-38, -14, 10]) line([[q, -86], [q, -79]], 4); // roof rails
    c.beginPath(); c.moveTo(-59, -42); c.lineTo(-53, -73); c.quadraticCurveTo(-51, -80, -43, -80); c.lineTo(13, -80); c.quadraticCurveTo(21, -80, 26, -73); c.lineTo(46, -42); c.closePath(); paint(col, 3.5);
    for (const q of [[[-51, -46], [-46, -73], [-33, -73], [-33, -46]], [[-27, -73], [-5, -73], [-5, -46], [-27, -46]], front]) { path(q); paint('#cdeeff', 2.8); }
    if (driver) { c.save(); path(front); c.clip(); at(14, -54, .4, 0, () => { box(-26, 28, 52, 40, 12, driver.shirt, 3); head(0, 0, driver, 'happy', t); }); c.restore(); path(front); paint(null, 2.8); }
    c.beginPath(); c.moveTo(-63, -18); c.lineTo(-63, -39); c.quadraticCurveTo(-63, -46, -56, -46); c.lineTo(40, -46); c.quadraticCurveTo(60, -43, 63, -32); c.lineTo(63, -18); c.quadraticCurveTo(63, -9, 55, -9); c.lineTo(-55, -9); c.quadraticCurveTo(-63, -9, -63, -18); c.closePath(); paint(col, 3.5);
    c.save(); c.clip(); rect(-64, -19, 128, 12, trim); for (const q of [-36, 37]) dot(q, -8, 20.5, trim, 2.5); line([[-60, -36], [46, -36]], 2, 'rgba(255,255,255,.4)'); c.restore();
    for (const q of [-30, -2]) line([[q, -44], [q, q < -9 ? -30 : -20]], 2.2); for (const q of [-13, 12]) line([[q - 5, -31], [q + 2, -31]], 3);
    poly([[47, -41], [57, -37], [61, -30], [50, -31]], '#fff6c4', 2.5); box(-65, -41, 8, 14, 2.5, '#c9243f', 2.5); box(29, -52, 9, 8, 3, col, 2.5); c.restore(); // lights and door mirror
    for (const q of [-36, 37]) { dot(q, -8, 14.5, '#3a3148', 3.5); dot(q, -8, 8.5, '#e6e1ea', 2); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 9; line([[q, -8], [q + Math.cos(a) * 7, -8 + Math.sin(a) * 7]], 2, '#5d5470'); } dot(q, -8, 2.2, INK, 0); }
  });
}
function burst(x, y, r, col, n = 10, rot = 0) { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i / n * Math.PI, q = i % 2 ? r * .62 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(p, col, 4); }
function bill(x, y, s, rot, col = '#fff') { at(x, y, s, rot, () => { box(-20, -13, 40, 26, 3, col, 2.5); txt('$', -8, 1, 15, { col: '#e0483d' }); line([[2, -4], [14, -4]], 2.5); line([[2, 4], [11, 4]], 2.5); }); }
function macBox(x, y, s, rot = 0) { at(x, y, s, rot, () => { box(-24, -72, 48, 72, 3, '#ff9d1e', 3.5); poly([[24, -70], [33, -78], [33, -8], [24, -1]], '#d9760a', 3.5); poly([[-24, -72], [-15, -80], [33, -80], [24, -72]], '#ffc15e', 3.5); dot(0, -24, 17, '#fff', 3, 12); for (const [a, b] of [[-7, -26], [3, -20], [6, -29]]) { c.beginPath(); c.arc(a, b, 4.5, 2.6, 6.4); paint(null, 4, '#ffb01e'); } txt('MAC &', 0, -60, 12, { col: '#fff', edge: INK, edgeW: 3 }); txt('CHEESE', 0, -47, 12, { col: '#fff', edge: INK, edgeW: 3 }); }); }
function dish(x, y, s, t = 0) { at(x, y, s, 0, () => { dot(0, 0, 58, '#fff', 3.5, 15); dot(0, -3, 42, '#e8e2ef', 0, 9); c.beginPath(); c.moveTo(-36, -5); c.quadraticCurveTo(-28, -40, 0, -44); c.quadraticCurveTo(28, -40, 36, -5); c.quadraticCurveTo(0, 6, -36, -5); paint('#ffc531', 3.5); for (const [a, b] of [[-17, -14], [0, -26], [15, -13], [-4, -9]]) { c.beginPath(); c.arc(a, b, 7, 2.6, 6.4); paint(null, 8, INK); c.beginPath(); c.arc(a, b, 7, 2.6, 6.4); paint(null, 4, '#ffe59a'); } at(2, -46, 1, -.2, () => { dot(-5, -5, 7, '#56bd6c', 2.5, 4); dot(6, -6, 7, '#3fa35b', 2.5, 4); }); for (let i = 0; i < 3; i++) { c.beginPath(); const q = -18 + i * 18; c.moveTo(q, -56); c.quadraticCurveTo(q + 7 * Math.sin(t * 3 + i), -68, q, -80); paint(null, 3, 'rgba(255,255,255,.8)'); } }); }
const ICON = {
  radio() { box(-22, -13, 44, 28, 5, '#ff8a3c', 3); line([[10, -13], [18, -26]], 3); dot(-9, 1, 8, '#fff', 3); box(5, -6, 12, 7, 2, '#cdeeff', 2); dot(8, 8, 2.5, INK, 0); dot(15, 8, 2.5, INK, 0); },
  coffee() { c.beginPath(); c.arc(16, 0, 8, 0, TAU); paint(null, 4); poly([[-15, -14], [15, -14], [11, 17], [-11, 17]], '#fff', 3); poly([[-14, -5], [14, -5], [12, 7], [-12, 7]], '#a4693f', 2); box(-18, -20, 36, 8, 3, '#5b3f77', 3); },
  sing() { limb(-10, 14, 2, 0, 7, '#5b3f77'); dot(8, -8, 12, '#d9d3dd', 3); line([[0, -12], [14, 0]], 2); line([[4, -18], [18, -5]], 2); },
};

// Everyone together, the back row first. x0 and k squeeze the group sideways; o.pose can differ per person.
function family(y, t, o = {}) {
  FAMILY.map((f, i) => [f, i]).sort((a, b) => b[0].at[1] - a[0].at[1]).forEach(([f, i]) => person((o.x0 || 0) + f.at[0] * (o.k || 1), y - f.at[1], f.size * (o.s || 1.02), o.hats ? { ...f, hat: 'party', hatCol: o.hats[i % o.hats.length] } : f, o.face || 'happy', (o.pose && o.pose(i)) || 'cheer', t + i * .4));
}
