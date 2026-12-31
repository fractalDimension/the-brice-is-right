// Map, cutscenes, the party, and the running order of the whole game.
const COAST = [[-124.2, 42], [-124.1, 41], [-124.4, 40.4], [-123.8, 39.7], [-123.7, 38.9], [-123, 38], [-122.5, 37.8], [-122.5, 37.5], [-122, 36.95], [-121.9, 36.6], [-121.3, 35.7], [-120.6, 35.1], [-120.5, 34.45], [-119.2, 34.15], [-118.8, 34.02], [-118.5, 34.02], [-118.4, 33.84], [-118.41, 33.74], [-118.28, 33.71], [-118.2, 33.75], [-118.1, 33.73], [-117.9, 33.6], [-117.6, 33.4], [-117.33, 33.1], [-117.28, 32.85], [-117.25, 32.65], [-117.1, 32.53]];
const CA = [...COAST, [-114.7, 32.72], [-114.1, 34.3], [-114.6, 35], [-120, 39], [-120, 42]];
const TOWN = { home: [-118.17, 33.8, 'Home', 'Long Beach'], la: [-118.24, 34.06, 'Office', 'Los Angeles'], eureka: [-124.1, 40.8, 'Site visit', 'Eureka'], guard: [-116.6, 34.7, 'Army National Guard', 'Training range'], sd: [-117.08, 32.76, 'Family', 'San Diego'] };
function worldMap(cx, cy, z, t, path, prog, show, ride) {
  const X = l => 200 + (l - cx) * z * .82, Y = l => H * .44 - (l - cy) * z; rect(-20, -20, W + 40, H + 40, '#4fb8dc');
  for (let i = 0; i < 26; i++) { const x = (i * 83 + Math.sin(t + i) * 6) % 420 - 10, y = (i * 57) % H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y - 8, x + 14, y); c.quadraticCurveTo(x + 21, y - 8, x + 28, y); paint(null, 3, '#8fd8ee'); }
  // neighbours, then California on top
  poly([[X(-124.2), Y(42)], [X(-124.2), Y(50)], [X(-105), Y(50)], [X(-105), Y(25)], [X(-117.1), Y(25)], [X(-117.1), Y(32.53)], [X(-114.7), Y(32.72)], [X(-114.1), Y(34.3)], [X(-114.6), Y(35)], [X(-120), Y(39)], [X(-120), Y(42)]], '#d8c79a', 4);
  const p = CA.map(q => [X(q[0]), Y(q[1])]); at(0, 7, 1, 0, () => poly(p, INK, 5)); poly(p, '#ffe08a', 5); c.save(); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.clip();
  for (const [lo, la, k] of [[-119.6, 37.8, 1], [-120.4, 39.2, .9], [-118.7, 36.5, 1.1], [-121.9, 40.9, .9], [-117.6, 34.35, .5], [-116.8, 33.4, .5]]) { const s = clamp(z / 48, .8, 1.7) * k; at(X(lo), Y(la), s, 0, () => { poly([[-38, 16], [-12, -26], [4, -4], [16, -20], [40, 16]], '#c98d5b', 3.5); poly([[-20, -13], [-12, -26], [-3, -14], [-11, -9]], '#fff', 2.5); }); }
  for (const [lo, la] of [[-123.6, 41.4], [-123.2, 40.3], [-123.4, 39.5], [-122.9, 41]]) at(X(lo), Y(la), clamp(z / 60, .5, 1), 0, () => { poly([[-13, 14], [0, -26], [13, 14]], '#3a9162', 3.5); });
  for (const [lo, la] of [[-115.8, 34.6], [-115.4, 33.6], [-116.9, 35.4]]) at(X(lo), Y(la), clamp(z / 60, .5, 1.1), 0, () => { limb(0, 12, 0, -18, 7, '#56a05c'); limb(0, -2, 10, -10, 5, '#56a05c', .4); });
  c.restore();
  at(X(-123.6), Y(34.6), clamp(z / 45, .8, 1.3), Math.sin(t) * .05, () => { for (const [a, r] of [[-30, 14], [0, 19], [32, 14]]) { c.beginPath(); c.arc(a, 12, r, Math.PI, 0); c.closePath(); paint('#b567c9', 4); } dot(56, -14, 13, '#b567c9', 4); dot(60, -17, 2.5, INK, 0); });
  const pts = path.map(k => TOWN[k] || k).map(q => [X(q[0]), Y(q[1])]); c.setLineDash([2, 11]); line(pts, 6, '#ff5a4e'); c.setLineDash([]);
  for (const k of show) { const q = TOWN[k], x = X(q[0]), y = Y(q[1]); at(x, y, 1, 0, () => pin(k)); }
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0); let d = tot * clamp(prog, 0, 1), i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const f = seg[i] ? d / seg[i] : 0, x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f), fl = pts[i + 1][0] < pts[i][0];
  at(x, y + 8, .62, 0, () => { if (ride) return ride(t); if (fl) c.scale(-1, 1); carSide(0, 0, 1, CAR, t, BRICE); });
  for (const k of show) { const q = TOWN[k], X0 = X(q[0]), y = Y(q[1]), w = k === 'guard' ? 176 : 116, below = k === 'home' || k === 'sd'; const lx = clamp(X0 + (k === 'la' ? 10 : 0), w / 2 + 10, W - w / 2 - 10), ly = below ? y + 22 : y - 118; box(lx - w / 2, ly, w, 44, 12, '#fff', 4); txt(q[2], lx, ly + 15, 17, { max: w - 12 }); txt(q[3], lx, ly + 32, 13, { body: 1, max: w - 10 }); }
}
function pin(k) {
  at(0, 2, .62, 0, () => {
    if (k === 'home') house(0, 0, '#ffb3a0', 1); if (k === 'la') { tower(0, 0, 50, 100, '#4aa3df', .06, 2, 4); }
    if (k === 'eureka') { redwood(-24, 0, .38); redwood(26, 0, .34); box(-14, -24, 28, 24, 2, '#c98d5b', 3); poly([[-19, -22], [0, -38], [19, -22]], '#8c79a8', 3); }
    if (k === 'guard') { at(0, 0, 1.1, 0, target); } if (k === 'sd') { house(0, 0, '#ffd23f', 1); palm(46, 2, .8); }
  });
}
// Leg 1 replays the first half of the trip until the driving scene cuts in, leg 2 finishes the journey afterwards.
const SHORE = [[-117.8, 33.72], [-117.42, 33.42], [-117.12, 33.08]];
const HALF = .5, LAP = 1.5, LAPS = 3;
function trip(id, from, to, view, say, show = [from, to], o = {}) {
  const start = view[1] ? 1.9 : .7, time = o.leg === 1 ? start + LAP * LAPS : o.time || 4.6;
  return story(id, [{ time, say, draw: t => {
    const a = view[0], b = view[1] || a, k = ease((t - .5) / 1.5);
    const z = a[2] * Math.pow(b[2] / a[2], k), w = a[2] === b[2] ? k : (1 - a[2] / z) / (1 - a[2] / b[2]); // steady zoom, no swing
    const prog = o.leg === 1 ? (t < start ? 0 : t >= time ? HALF : HALF * Math.min(1, (t - start) % LAP / (LAP - .25))) : o.leg === 2 ? HALF + (1 - HALF) * ease((t - .2) / 2.4) : ease((t - start) / 2.4);
    worldMap(lerp(a[0], b[0], w), lerp(a[1], b[1], w), z, t, o.via ? [from, ...o.via, to] : [from, to], prog, show, o.ride && o.ride());
  } }], o);
}

function officeOutside(t = 0) { sky('#6fc9ee', '#e2f6ff', H * .8); cloud(70 + t * 3, 150, 1); cloud(320 - t * 2, 90, .8); for (const [x, w, h, k] of [[30, 60, 180, '#b9d8ea'], [90, 50, 240, '#a9cde2'], [330, 60, 220, '#b9d8ea'], [380, 60, 160, '#a9cde2']]) rect(x - w / 2, H * .7 - h, w, h, k); rect(-20, H * .7, W + 40, H, '#8fd38a'); tower(215, H * .7 + 10, 150, H * .42, '#ffb3a0', .07, 4, 7, 'DEFINITELY LEVEL INC.'); palm(66, H * .72, 1.3, t); palm(366, H * .71, 1.05, t + 2); rect(-20, H - 170, W + 40, 200, '#5d5470'); line([[-20, H - 170], [W + 20, H - 170]], 4); rect(-20, H - 180, W + 40, 10, '#d9d3dd'); }
const BOSS = { skin: '#b97f56', hair: '#2f2447', style: 'bun', shirt: '#5b3f77', pants: '#34406b', glasses: 1 };

// Remembered on the phone, so Level Select is still there next time.
const beaten = () => { if (G.beat === undefined) try { G.beat = localStorage.getItem('brice-finished') === '1'; } catch (e) { G.beat = false; } return G.beat; };
function finish() { if (!beaten()) G.fresh = true; G.beat = true; try { localStorage.setItem('brice-finished', '1'); } catch (e) {} }
const title = {
  id: 'title', sound: 1, enter() { this.t = 0; radio(null); }, update(dt) { this.t += dt; }, down() {},
  draw() {
    const t = this.t; sky('#ff8f6b', '#ffe08a', H * .75); const cx = 200, cy = H * .5; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .05; poly([[cx, cy], [cx + Math.cos(a) * 700, cy + Math.sin(a) * 700], [cx + Math.cos(a + .22) * 700, cy + Math.sin(a + .22) * 700]], 'rgba(255,240,170,.32)', 0); } sun(200, H * .47, 92);
    for (const [x, w, h] of [[20, 60, 110], [70, 46, 170], [340, 50, 150], [386, 60, 100]]) rect(x - w / 2, H * .72 - h, w, h, '#d9698f'); tower(290, H * .74, 104, H * .3, '#4aa3df', .09, 3, 6, 'DEFINITELY LEVEL INC.'); palm(52, H * .75, 1.6, t); palm(372, H * .76, 1.2, t + 1);
    poly([[-20, H * .73], [W + 20, H * .73], [W + 20, H + 20], [-20, H + 20]], '#56bd6c', 4); poly([[150, H * .73], [250, H * .73], [430, H + 20], [-30, H + 20]], '#5d5470', 4); for (let i = 0; i < 4; i++) { const q = i / 4, y = lerp(H * .75, H, q); rect(200 - 2 - q * 5, y, 4 + q * 10, 14 + q * 18, '#fff6df'); }
    person(172, H * .86, 1.75, BRICE, 'happy', 'cheer', t); at(262, H * .86 - 22, 1.2, 0, () => { dot(0, 21, 32, 'rgba(42,26,58,.22)', 0, 6); box(-26, -18, 52, 38, 6, '#a4693f', 4); box(-10, -26, 20, 10, 4, null, 4); box(-6, -4, 12, 10, 2, '#ffd23f', 3); });
    const k = pop(t * 1.6); at(200, H * .155, k, -.045, () => { txt('THE BRICE', 0, -44, 62, { col: '#fff', edge: INK, edgeW: 16, max: 350 }); txt('IS RIGHT', 0, 22, 74, { col: '#ffd23f', edge: INK, edgeW: 18, max: 356 }); });
    // Level Select appears once the game has been finished. Dev is for testing: CONFIG.dev hides it. Both open the same list, one at a time.
    const ty = H * .155 + 66, tg = []; if (CONFIG.dev) tg.push(['dev', 'Dev', 114]); if (beaten()) tg.push(['levels', 'Level Select', 184]);
    let tx = 200 - (tg.reduce((n, q) => n + q[2], 0) + (tg.length - 1) * 12) / 2;
    for (const [key, name, w] of tg) {
      const x = tx, on = G[key]; tx += w + 12; box(x, ty, w, 34, 17, '#fff6df', 3.5); txt(name, x + (w - 48) / 2, ty + 18, 17); box(x + w - 55, ty + 7, 44, 20, 10, on ? '#56bd6c' : '#c9bfd6', 3); dot(x + w - (on ? 21 : 45), ty + 17, 8, '#fff', 3);
      if (key === 'levels' && G.fresh) at(x + w - 6, ty - 2, 1 + Math.sin(t * 6) * .06, .12, () => { box(-25, -12, 50, 24, 12, '#ff5a8a', 3); txt('NEW!', 0, 1, 15, { col: '#fff' }); });
      G.buttons.push({ x: x - 5, y: ty - 6, w: w + 10, h: 46, cb: () => { const v = !G[key]; G.dev = G.levels = false; G[key] = v; if (key === 'levels') G.fresh = false; } });
    }
    if (G.dev || G.levels) {
      const y0 = ty + 46, gap = Math.min(66, (H - 104 - y0) / 5); box(12, y0 - 2, 376, gap * 5 + 14, 20, 'rgba(255,246,223,.94)', 4);
      ORDER.forEach((k, i) => button(M[k].g.name, 22 + (i % 2) * 181, y0 + 7 + (i >> 1) * gap, 175, gap - 13, () => { G.solo = true; jump(SCENES.indexOf(M[k])); }, M[k].g.col));
      button('Final cutscene', 22, y0 + 7 + 4 * gap, 356, gap - 13, () => { G.solo = false; jump(SCENES.indexOf(party)); }, '#ff5a8a'); // plays on through the message and scoreboard, then the menu
    }
    if (t > .4) button('Start the day', 80, H - 88, 240, 62, () => { G.solo = false; next(); }, '#ff5a4e', true);
  },
};

function yard(t) {
  sky('#4a3a86', '#ff9f7a', H * .62); for (let i = 0; i < 22; i++) dot((i * 71) % 400, (i * 37) % (H * .26), 1.6, '#fff', 0); rect(-20, H * .44, W + 40, 40, '#3f7fb5'); rect(-20, H * .5, W + 40, H, '#4fa866'); palm(24, H * .56, 1.5, t); palm(380, H * .55, 1.4, t + 2);
  box(108, H * .5 - 118, 184, 124, 3, '#ffd23f', 4); poly([[88, H * .5 - 114], [200, H * .5 - 188], [312, H * .5 - 114]], '#d9694f', 4); box(180, H * .5 - 60, 42, 66, 3, '#5b3f77', 4); box(126, H * .5 - 84, 36, 34, 3, '#fff0b0', 3.5); box(240, H * .5 - 84, 36, 34, 3, '#fff0b0', 3.5);
  for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(-10, H * .2 + j * 30); c.quadraticCurveTo(200, H * .3 + j * 30, 410, H * .2 + j * 26); paint(null, 3); for (let i = 1; i < 10; i++) { const q = i / 10, y = H * .2 + j * 28 + 4 * q * (1 - q) * H * .05; dot(q * 420 - 10, y + 7, 6, ['#ffd23f', '#ff5a8a', '#8fd8ff'][(i + j + (t * 2 | 0)) % 3], 2.5, 8); } }
}
function banner(t) { const k = pop(t * 1.8); at(200, 74, k, -.02, () => { poly([[-184, -34], [184, -30], [178, 34], [-178, 30]], '#ff5a8a', 5); txt('CONGRATS, BRICE!', 0, 1, 40, { col: '#fff', edge: INK, edgeW: 10, max: 336 }); }); }
const HATS = ['#ff5a8a', '#4aa3df', '#ffd23f', '#56bd6c'];
const crowd = (y, t, hats, face, pose) => family(y, t, { hats: hats && HATS, face, pose });

// The smile that signs off Michael's message.
function smiley(x, y, k) { at(x, y, k, .08, () => { dot(0, 0, 12, '#ffd23f', 2.5); for (const q of [-1, 1]) { dot(q * 4.2, -3, 1.7, INK, 0); dot(q * 7.4, 2, 1.9, '#ff9d7a', 0); } c.beginPath(); c.arc(0, 1, 5.6, .25, Math.PI - .25); paint(null, 2.2); }); }
const party = story('party', [
  { time: 4.2, say: '"Brice, this is incredible! How did you make it?"', draw: t => { yard(t); crowd(H * .74, t, 0, 'happy', i => i > 4 ? 'cheer' : 'hold'); box(20, H * .72, 360, 40, 6, '#c98d5b', 4); dish(200, H * .72, 1.3, t); person(200, H * .9, 1.15, { ...BRICE, hat: 'chef' }, 'smug', 'hips', t); } },
  { time: 5, say: '"...because it tastes exactly like this."', draw: t => { yard(t); crowd(H * .74, t, 0, 'smug', i => i === 2 ? 'wave' : 'hips'); const k = pop((t - .5) * 2); at(188, H * .74 - 164, 1.5 * k || .01, .1 + Math.sin(t * 6) * .05, () => macBox(0, 0, 1)); box(20, H * .72, 360, 40, 6, '#c98d5b', 4); dish(200, H * .72, 1.3, t); person(200, H * .9, 1.15, { ...BRICE, hat: 'chef' }, t > 1.2 ? 'shock' : 'smug', t > 1.2 ? 'shrug' : 'hips', t); } },
  { time: 5.5, on() { SFX.win(); spray(200, H * .4, 70, HATS, 520); }, draw: t => { yard(t); crowd(H * .815, t, 1); person(200, H * .87, 1.3, { ...BRICE, hat: 'party', hatCol: '#fff' }, t < 1.2 ? 'shock' : 'happy', 'cheer', t); banner(t); confetti(); const k = pop(t * 2.6); if (t < 2.6) at(200, H * .3, k, -.07, () => { burst(0, 0, 150, '#ffd23f', 16, t * .4); txt('SURPRISE!', 0, 0, 54, { col: '#fff', edge: INK, edgeW: 13 }); }); } },
  { hold: 1, draw: t => {
    yard(t); crowd(H * .815, t, 1); person(200, H * .87, 1.3, { ...BRICE, hat: 'party', hatCol: '#fff' }, 'happy', 'cheer', t); banner(9); confetti(); }, over: t => {
    const k = pop(t * 1.7); at(200, H * .37, k, .015, () => { const L = wrap(CONFIG.message + ' \u263a', 288, 23, 1), h = L.length * 30 + 88; box(-170, -h / 2 + 8, 340, h, 14, INK, 0); box(-170, -h / 2, 340, h, 14, '#fff6df', 5); const n = Math.max(0, (t - .6) * 34) | 0; let q = 0; L.forEach((l, i) => { const y = -h / 2 + 38 + i * 30, a = l.replace('\u263a', ''); txt(a.slice(0, Math.max(0, n - q)), -146, y, 23, { body: 1, align: 'left' }); q += l.length; if (a !== l && n >= q) smiley(-146 + c.measureText(a).width + 13, y - 1, pop((t - .6 - q / 34) * 3)); }); if (n > q) { txt(CONFIG.from, 144, h / 2 - 28, 27, { align: 'right', col: '#c23b5e' }); } });
    if (t > 1 + CONFIG.message.length / 34) button('See how you did', 80, H - 80, 240, 58, () => next(), '#3fa35b', true);
  } },
], { quiet: 1 });

const ORDER = ['rush', 'budget', 'deal', 'rent', 'inspect', 'range', 'trip', 'cook'];
const scoreboard = {
  id: 'score', enter() { this.t = 0; radio(null); finish(); }, update(dt) { this.t += dt; }, down() {},
  draw() {
    const t = this.t, won = ORDER.filter(k => G.results[k]).length; sky('#5b3f77', '#b567c9'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .06; poly([[200, 150], [200 + Math.cos(a) * 900, 150 + Math.sin(a) * 900], [200 + Math.cos(a + .26) * 900, 150 + Math.sin(a + .26) * 900]], 'rgba(255,255,255,.07)', 0); }
    person(200, 196, 1.02, { ...BRICE, hat: 'party', hatCol: '#ffd23f' }, 'happy', 'cheer', t); const rank = won === 8 ? 'Asset Legend' : won >= 6 ? 'Senior Asset Wizard' : won >= 3 ? 'Certified Asset Manager' : 'Employee of the Day Anyway';
    txt(rank, 200, 222, 31, { col: '#ffd23f', edge: INK, edgeW: 9, max: 360 }); const y0 = 248, gap = Math.min(38, (H - 420) / 8); box(24, y0, 352, gap * 8 + 16, 20, '#fff6df', 5);
    ORDER.forEach((k, i) => { if (t < .3 + i * .14) return; const y = y0 + 8 + gap * (i + .5), w = G.results[k]; txt(M[k].g.name, 46, y, 20, { align: 'left' }); txt(w ? 'Nailed it' : 'Funny fail', 326, y, 16, { body: 1, align: 'right', col: w ? '#2f7d54' : '#c23b5e' }); dot(350, y, 11, w ? '#56bd6c' : '#ff9d1e', 3); txt(w ? '✓' : '!', 350, y + 1, 15, { col: '#fff' }); });
    
    button('Play again', 100, H - 72, 200, 54, () => next(), '#ff5a4e', true);
  },
};

SCENES = [
  title,
  trip('map-la', 'home', 'la', [[-119.6, 36.6, 62], [-118.2, 33.95, 620]], 'Monday morning. First day at the new job!', ['home', 'la'], { leg: 1 }),
  M.rush,
  trip('map-la2', 'home', 'la', [[-118.2, 33.95, 620]], () => G.results.rush ? 'Nearly at the office...' : 'The last few miles go a little differently.', ['home', 'la'], { time: 3.6, leg: 2, song: 'la', ride: () => G.results.rush ? null : t => at(-10, 4, .8, 0, () => towTruck(t, true)) }),
  story('arrive', [
    { time: 5, say: () => G.results.rush === false ? 'Brice makes it to the office. Technically.' : `Welcome to ${CONFIG.company}`, draw: t => {
      if (G.results.rush === false) { officeOutside(t); const on = t < 2.6; return at(lerp(-230, 236, ease(t / 2.6)), H - 142 + (on ? Math.sin(t * 30) * 1.2 : 0), 1, 0, () => towTruck(t, on)); }
      officeOutside(t); carSide(lerp(-90, 90, ease(t / 1.4)), H - 122, 1.1, CAR, t < 1.4 ? t : 0, t < 1.6 ? BRICE : null); if (t > 1.6) person(200, H - 104, 1.1, BRICE, 'happy', 'wave', t); } },
    { time: 4.4, draw: t => { office(); person(106, H * .8, 1.55, BRICE, 'happy', t > 2 ? 'cheer' : 'stand', t); person(290, H * .8, 1.55, BOSS, 'happy', 'point', t); bubble(t < 2.2 ? 'Ah, the new asset manager! Here is your desk.' : 'And here are all of our problems.', 236, H * .27, 270, 290, H * .8 - 232, { size: 19 }); } },
  ]),
  M.budget, M.deal, M.rent,
  trip('map-eureka', 'la', 'eureka', [[-118.6, 34.4, 240], [-120.9, 37.5, 54]], '"Quick site visit," they said. "It is just up the road."', ['la', 'eureka'], { via: [[-119.4, 35.2], [-121.2, 37.3], [-122.4, 38.7]], time: 5.6 }),
  story('lodge', [
    { time: 3.8, draw: t => { woods(t); at(200, H * .4, pop(t * 2), -.04, () => { box(-140, -110, 280, 220, 10, '#fff', 5); txt('LUXURY LODGE', 0, -80, 27); at(0, 78, 1, 0, () => { c.scale(1.5, .92); box(-80, -80, 160, 80, 2, '#ffb3a0', 4); poly([[-92, -78], [0, -136], [92, -78]], '#d9694f', 4); for (let i = 0; i < 5; i++) box(-70 + i * 30, -62, 19, 26, 2, '#cdeeff', 3); box(-13, -32, 26, 32, 2, '#5b3f77', 3); }); }); person(200, H * .93, 1.2, BRICE, 'happy', 'hold', t); caption('The paperwork looks amazing...'); } },
    { time: 3.8, say: '...the lodge looks like a shed.', on() { SFX.lose(); }, draw: t => { woods(t); at(200, H * .74, .62 + .03 * Math.sin(t), 0, () => { c.translate(-200, -H * .74); shed(t); }); person(316, H * .82, 1.05, BRICE, 'shock', 'shrug', t); } },
  ]),
  M.inspect,
  trip('map-guard', 'home', 'guard', [[-117.5, 34.1, 190]], 'One weekend a month: Army National Guard.', ['home', 'guard'], { song: 'guard', leg: 1 }),
  story('radio', [{ time: 8, say: 'Station 14: still Crumbling Castle.', draw: t => { sky('#ff9f6b', '#ffe3a3', H * .5); sun(300, 150, 36); poly([[-20, H * .46], [70, H * .34], [150, H * .43], [240, H * .3], [330, H * .42], [430, H * .36], [430, H * .5], [-20, H * .5]], '#c96f5a', 4); rect(-20, H * .48, W + 40, H, '#edc27c'); for (let i = 0; i < 4; i++) { const x = ((i * 140 - t * 130) % 560 + 560) % 560 - 80; at(x, H * .57, 1, 0, () => { limb(0, 0, 0, -56, 15, '#56a05c'); limb(0, -22, 20, -38, 9, '#56a05c', .4); }); } rect(-20, H * .6, W + 40, 110, '#5d5470'); line([[-20, H * .6], [W + 20, H * .6]], 4); line([[-20, H * .6 + 110], [W + 20, H * .6 + 110]], 4); for (let i = 0; i < 6; i++) rect(((i * 90 - t * 300) % 540 + 540) % 540 - 70, H * .6 + 52, 46, 7, '#fff6df'); carSide(200, H * .6 + 84, 1.9, CAR, t, { ...BRICE, hat: 'helmet' }); for (let i = 0; i < 4; i++) txt('♪', 236 + i * 26, H * .6 - 62 - ((t * 46 + i * 31) % 90), 30, { col: '#b567c9', edge: '#fff', edgeW: 7 }); radioFace(60, 60, 280, t); } }], { song: 'guard' }),
  trip('map-guard2', 'home', 'guard', [[-117.5, 34.1, 190]], 'Almost at the training range.', ['home', 'guard'], { time: 3.4, song: 'guard', leg: 2 }),
  M.range,
  trip('map-sd', 'home', 'sd', [[-117.6, 33.3, 270]], 'Family weekend! Off to San Diego.', ['home', 'sd'], { via: SHORE, leg: 1 }),
  M.trip,
  trip('map-sd2', 'home', 'sd', [[-117.6, 33.3, 270]], () => G.results.trip ? 'San Diego, here he comes!' : 'Nearly there. The seagulls came too.', ['home', 'sd'], { via: SHORE, time: 3.6, song: 'sd', leg: 2, ride: () => G.results.trip ? null : t => { carSide(0, 0, 1, CAR, t, BRICE); for (let i = 0; i < 3; i++) at(-46 + i * 46, -62 - (i % 2) * 20 + Math.sin(t * 6 + i) * 5, .9, 0, () => thing({ kind: 'gull', bad: 1 }, t + i)); } }),
  story('kitchen', [{ time: 4.6, draw: t => { kitchen(); const y0 = H * .66; person(130, y0 + 24, 1.6, { ...BRICE, hat: 'chef', shirt: '#fff' }, 'smug', 'hips', t); person(326, y0 + 20, 1.12, FAMILY[0], t > 2.2 ? 'smug' : 'happy', 'stand', t); box(-20, y0, W + 40, H, 0, '#e8dccb', 4); rect(-20, y0 + 6, W + 40, 9, '#fff'); macBox(238, y0 + 30, 1.3); bubble(t < 2.2 ? 'Tonight, I cook something elaborate.' : 'You know there is a box right there?', t < 2.2 ? 170 : 236, H * .24, 280, t < 2.2 ? 136 : 322, y0 - (t < 2.2 ? 246 : 172), { size: 19 }); } }]),
  M.cook,
  party, scoreboard,
];
window.GAME = { G, go, step, draw, SCENES, ORDER, P, ff(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); } };
(document.fonts ? Promise.race([Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('800 20px Nunito')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => {}).then(() => { const h = location.hash.slice(1), i = SCENES.findIndex(s => s.id === h); go(i > 0 ? i : 0); requestAnimationFrame(frame); });

// Phones may hold on to an old copy of the page for ten minutes. On the home screen, ask which version is live and swap to it if this one is behind.
async function freshen() {
  const mine = (/[?&]v=(\w+)/.exec((document.querySelector('script[src*="engine.js"]') || {}).src) || [])[1]; if (!mine) return;
  try { const r = await fetch('version.txt?' + Date.now(), { cache: 'no-store' }), live = r.ok && (await r.text()).trim(); if (live && /^\w{8}$/.test(live) && live !== mine && (!G.scene || G.scene.id === 'title') && pending === null && !location.search.includes(live)) location.replace(location.pathname + '?b=' + live); } catch (e) {}
}
freshen(); addEventListener('pageshow', e => { if (e.persisted) freshen(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) freshen(); });
