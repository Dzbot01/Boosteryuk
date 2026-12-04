'use strict';
// Shots 1:06 – 2:00 : chorus 1 (sunrise rooftop dance), verse 2 (Boosteryuk as the solution, the community grows together).
const L = require('./lib');
const S = require('./sets');
const { K, En, C, beat, PK, dance, actor, cam, shake, grade, flash, fadeIn, fadeOut, letterbox, lightLeak, particles, W, H } = L;
const { U, B } = K;
const { clamp, lerp, E, rgba, glow, text, rr, fs, circ, line, ell, mixC, noise, mulberry32, sparkle, ICON, P } = En;
const { crowdKeys: CR } = require('./cast');

const SHOTS = [];
const add = (at, name, draw, o = {}) => SHOTS.push(Object.assign({ at, name, draw }, o));
const prog = (t, a, b, e = 'inOut') => E[e](clamp((t - a) / (b - a)));
const logoPhone = (w = 60, rot = -0.1) => ({ R: (c, x, y) => U.phone(c, x + 4, y - 64, w, w * 1.86, rot, { screen: K.logoScreen(), glowA: 0.9 }) });
const FR = [['nara', -2], ['sari', -1], ['chibi', 0], ['budi', 1], ['dimas', 2]];
function shout(ctx, str, lt, o = {}) { // big kinetic title on a hit
  const k = clamp(lt / 0.25), s = E.snap(k) * (1 + 0.04 * Math.sin(lt * 20) * (1 - clamp(lt / 0.6))); const a = 1 - clamp((lt - (o.hold ?? 1.2)) / 0.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x ?? W / 2, o.y ?? 300); ctx.rotate(o.rot ?? -0.06); ctx.scale(s, s);
  text(ctx, str, 8, 10, { size: o.size || 150, font: 'BG800', color: '#0b1222' }); text(ctx, str, 0, 0, { size: o.size || 150, font: 'BG800', color: o.col || '#ffffff', stroke: o.stroke || '#0e7490', lw: 18 }); ctx.restore();
}

// S21 — "Boosteryuk!" the drop: low angle jump, phone with the logo raised; logo burst behind
add(66.36, 'drop-boosteryuk', (ctx, lt, T, len) => {
  ctx.save(); shake(ctx, T, 1 - prog(lt, 0, 0.6)); cam(ctx, { x: 960, y: 600, z: 1.12, r: -0.05, t: T, kick: beat(T).pulse });
  S.digital(ctx, T, { pulse: 1 }); glow(ctx, 960, 380, 700, P.cyan, 0.5); U.mark(ctx, 960, 360, 420 * (0.85 + 0.15 * E.snap(clamp(lt / 0.3))));
  S.crowdBack(ctx, T, { y0: 1220, n: 20, sc: 1.1, col: '#04101f', lights: 1 });
  actor(ctx, l => { const j = Math.sin(clamp(l / 0.9) * Math.PI); return { x: 960, y: 1060, s: 1.25, expr: 'euphoria', jump: j * 110, squash: -j * 0.05, armR: { x: 34, y: -110, hand: 'flat' }, armL: C.GEST.pump(-1), hold: logoPhone(), legL: { x: -30, y: -j * 26, pitch: -0.4 }, legR: { x: 34, y: -j * 6 } }; }, lt, { T: T - lt });
  ctx.restore();
  particles(ctx, lt, { kind: 'confetti', n: 70, speed: 260, dir: 1, size: 10, a: 0.95, cols: ['#22d3ee', '#fff', '#facc15', '#a5f3fc'], seed: 7 });
  flash(ctx, lt, 0.3, 0.9);
});

// S22 — "Awali tahun baru dengan semangat baru": sunrise rooftop, five friends dance in a line (choreo), camera dolly
add(67.96, 'chorus-dance', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: lerp(820, 1100, E.inOut(k)), y: 600, z: lerp(1.05, 1.15, k), t: T, kick: beat(T).down });
  S.dawn(ctx, T, { tod: lerp(0.235, 0.27, k), y0: 860 }); S.rooftop(ctx, T, { ly: 830, lightA: 0.4 });
  const moves = lt < 2.4 ? ['step', 'step', 'jump', 'step', 'step'] : ['clap', 'pump', 'jump', 'pump', 'clap'];
  FR.forEach(([kk, i], n) => actor(ctx, l => Object.assign({ cast: kk, x: 960 + i * 230, y: 960 - Math.abs(i) * 18, s: 1.0 - Math.abs(i) * 0.04, expr: kk === 'chibi' ? 'euphoria' : 'joy', turn: -i * 0.12 }, dance(moves[n], T - lt + l, { x: 960 + i * 230, off: Math.abs(i) * 0.05 })), lt, { T: T - lt, seed: n }));
  ctx.restore();
  lightLeak(ctx, T, '#ff9a3c', 0.25);
  particles(ctx, T, { kind: 'confetti', n: 40, speed: 120, dir: 1, size: 8, a: 0.8, cols: ['#f472b6', '#facc15', '#22d3ee', '#fff'], seed: 22 });
});

// S23 — "Boosteryuk!" (2nd): close shout with the phone; friends pump behind
add(72.90, 'shout-2', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.2, 1.05, E.out(clamp(lt / 0.5))), t: T, hand: 0.6 });
  S.dawn(ctx, T, { tod: 0.272, y0: 760 });
  [['sari', 520], ['budi', 1400], ['nara', 300], ['dimas', 1640]].forEach(([kk, x], i) => actor(ctx, l => Object.assign({ cast: kk, x, y: 1160, s: 1.25, turn: x < 960 ? 0.3 : -0.3, expr: 'excited' }, dance('pump', T - lt + l, { off: i * 0.05 })), lt, { T: T - lt, seed: i }));
  actor(ctx, l => ({ x: 960, y: 1420, s: 2.4, expr: 'euphoria', talk: 1, armR: { x: 30, y: -116, hand: 'flat' }, armL: { x: -60, y: 20, hand: 'fist' }, hold: logoPhone(60, -0.05), headTilt: -0.08 }), lt, { T: T - lt });
  ctx.restore();
  shout(ctx, 'BOOSTERYUK!', lt, { y: 200, size: 140 });
});

// S24 — "Tingkatkan performa akunmu": a giant billboard graph climbs; street crowd cheers; hero points
add(74.84, 'performa', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: lerp(620, 500, E.inOut(k)), z: 1.04, t: T, hand: 0.4 });
  S.dawn(ctx, T, { tod: 0.3, y0: 1000 });
  rr(ctx, 520, 90, 880, 500, 18); fs(ctx, '#0b1222', '#334155', 10); ctx.save(); rr(ctx, 536, 106, 848, 468, 10); ctx.clip(); ctx.translate(536, 106); U.growthScreen(ctx, 848, 468, T, E.inOut(clamp(lt / 1.8)), { from: 1200, to: 48000, label: 'Performa akun' }); ctx.restore();
  ctx.fillStyle = '#334155'; ctx.fillRect(940, 590, 40, 420);
  S.crowdBack(ctx, T, { y0: 1100, n: 22, sc: 1.0, col: '#1e293b', lights: 0 });
  [[300, 0], [520, 1], [1400, 2], [1620, 3]].forEach(([x, i]) => actor(ctx, l => Object.assign({ cast: CR[i + 4], x, y: 1080, s: 1.0, turn: x < 960 ? 0.4 : -0.4, expr: 'excited' }, dance(i % 2 ? 'pump' : 'wave2', T - lt + l, { off: i * 0.05 })), lt, { T: T - lt, seed: i }));
  actor(ctx, l => PK(l, [[0, { x: 960, y: 1080, s: 1.15, turn: 0.2, expr: 'determined', armR: { x: 30, y: 60, hand: 'fist' } }], [0.4, { armR: { x: 80, y: -130, hand: 'point' }, look: [0.2, -1], expr: 'grin' }, 'snap']]), lt, { T: T - lt });
  ctx.restore();
});

// S25 — "Proses tercepat bergaransi hasil pasti": phones ping, a rocket streaks, the GARANSI stamp lands
add(77.00, 'proses-cepat', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: 1.02, t: T, kick: beat(T).pulse * 0.6 });
  S.digital(ctx, T, { top: '#0b2a4a' });
  const bust = (kk, x, d) => { const pop = E.snap(prog(lt, d, d + 0.35));
    actor(ctx, l => ({ cast: kk, x, y: 1280 + (1 - pop) * 400, s: 1.9, expr: lt > d + 0.6 ? 'excited' : 'focused', look: [0, 0.6], armL: { x: 50, y: 70, hand: 'flat' }, hold: { L: (c, hx, hy) => U.phone(c, hx + 24, hy - 30, 62, 116, 0.06, { screen: (g, w, h) => U.growthScreen(g, w, h, T, E.inOut(prog(lt, d + 0.3, d + 1.6)), { from: 100, to: 9900, label: 'Order' }), glowA: 0.6 }) } }), lt, { T: T - lt, seed: x });
    if (lt > d + 0.5) for (let i = 0; i < 3; i++) { const ph = ((lt - d - 0.5) * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ICON.heart(ctx, x + 70 + Math.sin(ph * 6 + i) * 20, 560 - ph * 260, 26, '#f472b6'); ctx.restore(); } };
  bust('nara', 420, 0.0); bust('dimas', 960, 0.35); bust('budi', 1500, 0.7);
  const rk = prog(lt, 1.2, 2.2, 'in'); if (rk > 0 && rk < 1) { U.rocket(ctx, lerp(-100, 2100, rk), lerp(700, 120, rk), 0.9, T); }
  ctx.restore();
  if (lt > 2.5) U.stamp(ctx, 960, 420, 'BERGARANSI', E.snap(prog(lt, 2.5, 2.8)), { col: '#22c55e' });
  flash(ctx, lt - 2.5, 0.2, 0.5);
});

// S26 — "Tahun baru, semangat baru, tumbuh lebih berarti": arm-in-arm sway at sunrise, a plant grows into a tree
add(80.60, 'tumbuh', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: lerp(560, 600, k), z: lerp(1.15, 1.0, E.out(k)), t: T });
  S.dawn(ctx, T, { tod: lerp(0.275, 0.3, k), y0: 860 }); S.rooftop(ctx, T, { ly: 830, lightA: 0.3, table: false });
  U.plant(ctx, 960, 900, E.inOut(prog(lt, 0.3, 4.2)), T);
  FR.forEach(([kk, i], n) => actor(ctx, l => { const sw = Math.sin((T - lt + l) / L.SPB * Math.PI / 2); return { cast: kk, x: 960 + i * 175 + sw * 12, y: 1000, s: 0.95, expr: kk === 'chibi' ? 'grateful' : 'happy', lean: sw * 0.07, headTilt: sw * 0.1,
    armL: i > -2 ? { x: -70, y: -50, hand: 'open' } : { x: -18, y: 96 }, armR: i < 2 ? { x: 70, y: -50, hand: 'open' } : { x: 18, y: 96 } }; }, lt, { T: T - lt, seed: n }));
  ctx.restore();
  lightLeak(ctx, T, '#ffb347', 0.3);
});

// S27 — instrumental tail: crane up from the group into the morning sky full of confetti and balloons
add(85.46, 'crane-up', (ctx, lt, T, len) => {
  const k = E.inOut(clamp(lt / len));
  ctx.save(); cam(ctx, { x: 960, y: lerp(700, 120, k), z: lerp(1.0, 1.1, k), t: T });
  S.dawn(ctx, T, { tod: 0.31, y0: 900 }); S.rooftop(ctx, T, { ly: 870, lightA: 0.2, table: false });
  for (let i = 0; i < 12; i++) { const r = mulberry32(i + 70); const x = r() * W, y = 900 - (lt * (80 + r() * 60) + r() * 300); ctx.save(); ctx.translate(x + Math.sin(T + i) * 20, y); line(ctx, 0, 40, Math.sin(T * 2 + i) * 10, 120, '#e5e7eb', 2); ell(ctx, 0, 0, 34, 42); fs(ctx, ['#f472b6', '#facc15', '#22d3ee', '#a78bfa'][i % 4], P.out, 3); ell(ctx, -10, -14, 8, 12); fs(ctx, rgba('#fff', 0.5)); ctx.restore(); }
  FR.forEach(([kk, i], n) => actor(ctx, l => Object.assign({ cast: kk, x: 960 + i * 200, y: 1010, s: 1.0, expr: 'joy', back: true }, dance('wave2', T - lt + l, { off: n * 0.06 })), lt, { T: T - lt, seed: n }));
  ctx.restore();
  particles(ctx, T, { kind: 'confetti', n: 50, speed: 90, dir: 1, size: 8, a: 0.8, cols: ['#f472b6', '#facc15', '#22d3ee', '#fff'], seed: 27 });
});

// S28 — breath: hero sits on the ledge with a drink, laughs with Budi; looks at the camera
add(89.00, 'breath', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 980, y: 560, z: 1.25, t: T, hand: 0.3 });
  S.dawn(ctx, T, { tod: 0.32, y0: 820 }); S.rooftop(ctx, T, { ly: 900, table: false, bunting: false, lightA: 0 });
  actor(ctx, l => ({ cast: 'budi', x: 1260, y: 1020, s: 1.2, turn: -0.5, expr: 'laugh', talk: 0.7, armL: { x: -50, y: 0, hand: 'open' } }), lt, { T: T - lt });
  actor(ctx, l => PK(l, [[0, { x: 860, y: 1000, s: 1.25, turn: 0.4, expr: 'laugh', look: [0.8, 0], hideLegs: false, crouch: 30, armR: { x: 30, y: -30, hand: 'hold' }, hold: { R: (c, x, y) => U.mug(c, x + 6, y - 6, 0.35, T) } }], [1.6, { turn: 0.1, expr: 'happy', look: [0, 0] }]]), lt, { T: T - lt });
  ctx.restore();
});

// S29 — "Boosteryuk hadir sebagai solusi": host on the festival stage, open palm; the logo slams on the LED wall
add(91.64, 'hadir', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.0, 1.12, E.inOut(clamp(lt / len))), t: T, kick: beat(T).down * 0.6 });
  S.stageFest(ctx, T, { logo: lt > 0.5, spot: [900, 1] });
  actor(ctx, l => PK(l, [[0, { x: 880, y: 880, s: 1.15, turn: 0.35, expr: 'smug', armR: { x: 30, y: 60, hand: 'open' }, armL: { x: 8, y: 82, hand: 'fist', elbowOut: 1.6 } }], [0.5, { armR: { x: 108, y: -12, hand: 'open' } }, 'snap'], [2.8, { turn: 0, expr: 'grin' }]]), lt, { T: T - lt });
  S.crowdBack(ctx, T, { y0: 1180, n: 18, sc: 1.2, col: '#070a1a', lights: 0.9 });
  ctx.restore();
  flash(ctx, lt - 0.5, 0.25, 0.6, '#a5f3fc');
});

// S30 — "SMM panel dengan layanan lengkap": services orbit the hero in 3D; he taps one, it pops
const SERV = [['heart', 'Likes', '#f472b6'], ['user', 'Followers', '#22d3ee'], ['eye', 'Views', '#a78bfa'], ['comment', 'Komentar', '#facc15'], ['share', 'Share', '#4ade80'], ['play', 'Subscribers', '#ef4444']];
add(95.86, 'smm-panel', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: 1.0, t: T });
  S.digital(ctx, T, { cx: 960, cy: 520 });
  const items = SERV.map(([ic, lab, col], i) => { const a = i / SERV.length * Math.PI * 2 + lt * 0.8; return { ic, lab, col, i, x: 960 + Math.cos(a) * 640, y: 560 + Math.sin(a) * 260, z: Math.sin(a) }; });
  const draw = it => { const s = 1.7 + it.z * 0.4 + (beat(T).i % SERV.length === it.i ? beat(T).pulse * 0.25 : 0); ctx.save(); ctx.translate(it.x, it.y); ctx.scale(s, s); glow(ctx, 0, 0, 120, it.col, 0.35); rr(ctx, -80, -60, 160, 120, 28); fs(ctx, '#0b1222', it.col, 5); ICON[it.ic](ctx, 0, -10, 52, it.col); text(ctx, it.lab, 0, 40, { size: 20, font: 'PJS800', color: '#fff' }); ctx.restore(); };
  items.filter(i => i.z < 0).forEach(draw);
  actor(ctx, l => PK(l, [[0, { x: 960, y: 900, s: 1.1, expr: 'excited', armR: { x: 30, y: 60, hand: 'open' } }], [1.3, { armR: { x: 110, y: -40, hand: 'point' }, look: [1, -0.3] }, 'snap'], [2.6, { armL: { x: -110, y: -40, hand: 'point' }, armR: { x: 30, y: 60, hand: 'open' }, look: [-1, -0.3] }, 'snap']]), lt, { T: T - lt });
  items.filter(i => i.z >= 0).forEach(draw);
  ctx.restore();
});

// S31 — "Dari interaksi sampai pertumbuhan": cafe, Nara films content (ring light), hearts rise; Dimas' follower bar grows; hero thumbs up
add(99.00, 'interaksi', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: lerp(860, 1060, E.inOut(k)), y: 560, z: 1.08, t: T, hand: 0.4 });
  S.cafe(ctx, T);
  U.ringLight(ctx, 420, 520, 0.7, 1); U.tripodPhone(ctx, 610, 620, 0.6, T, 1);
  actor(ctx, l => Object.assign({ cast: 'nara', x: 330, y: 960, s: 1.05, turn: 0.4, expr: 'excited', talk: 0.8 }, dance('wave2', T - lt + l, { amt: 0.5 })), lt, { T: T - lt });
  for (let i = 0; i < 7; i++) { const ph = ((lt * 0.6 + i / 7) % 1); ctx.save(); ctx.globalAlpha = 1 - ph; ICON[i % 2 ? 'heart' : 'star'](ctx, 620 + Math.sin(ph * 5 + i) * 60, 560 - ph * 420, 30 + i % 3 * 8, i % 2 ? '#f472b6' : '#facc15'); ctx.restore(); }
  actor(ctx, l => ({ cast: 'dimas', x: 1260, y: 940, s: 1.05, hideLegs: true, turn: -0.2, expr: lt > 2.5 ? 'joy' : 'focused', look: [0, 0.6], armL: { x: -20, y: 40, hand: 'open' }, armR: { x: 20, y: 40, hand: 'open' } }), lt, { T: T - lt });
  rr(ctx, 1000, 850, 520, 18, 6); fs(ctx, '#7c4a2a', P.out, 4); rr(ctx, 1030, 868, 460, 240, 4); fs(ctx, '#5b3520', P.out, 4);
  U.laptop(ctx, 1260, 846, 240, { screen: (c, w, h) => U.growthScreen(c, w, h, T, E.inOut(prog(lt, 0.6, 3.6)), { from: 320, to: 25000, label: 'Followers' }) });
  actor(ctx, l => PK(l, [[0, { x: 1700, y: 1000, s: 1.05, turn: -0.6, expr: 'happy' }], [2.4, {}], [2.8, { armL: { x: -60, y: -40, hand: 'thumb' }, expr: 'grin' }, 'snap']]), lt, { T: T - lt });
  ctx.restore();
  lightLeak(ctx, T, '#ffcf7a', 0.2);
});

// S32 — "Konsisten melangkah sepanjang masa": steady walk through the months; calendar pages fly on the beats
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
const SEASON = ['#fde68a', '#bbf7d0', '#a5f3fc', '#fbcfe8', '#fed7aa', '#c7d2fe'];
add(103.94, 'konsisten', (ctx, lt, T, len) => {
  const m = Math.min(11, Math.floor(lt / len * 12)), k = (lt / len * 12) % 1;
  ctx.save(); cam(ctx, { x: 960, y: 560, z: 1.0, t: T });
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixC(SEASON[Math.floor(m / 2)], SEASON[Math.min(5, Math.floor(m / 2) + 1)], k * (m % 2))); g.addColorStop(1, '#ffffff'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save(); ctx.translate(-((lt * 420) % 600), 0); for (let i = 0; i < 6; i++) { const x = i * 600; ctx.globalAlpha = 0.3; rr(ctx, x + 60, 500, 180, 400, 10); fs(ctx, '#94a3b8'); rr(ctx, x + 300, 420, 140, 480, 10); fs(ctx, '#cbd5e1'); } ctx.restore();
  ctx.fillStyle = '#334155'; ctx.fillRect(-200, 900, W + 400, 300); ctx.save(); ctx.translate(-((lt * 420) % 200), 0); for (let x = 0; x < W + 400; x += 200) { ctx.fillStyle = '#facc15'; ctx.fillRect(x, 960, 100, 14); } ctx.restore();
  text(ctx, MONTHS[m], 1500, 240, { size: 150, font: 'BG800', color: rgba('#0b1222', 0.15) });
  for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1; K.calendarPage(ctx, 2000 - ph * 2300, 200 + i * 110 + Math.sin(ph * 8) * 40, 0.8, ph * 6, (i * 5 + m * 3) % 28 + 1); }
  actor(ctx, l => Object.assign({ x: 860, y: 920, s: 1.2, turn: 1.25, expr: 'determined' }, C.walkPose(l * 420, { step: 60 }), { lean: 0.06 }), lt, { T: T - lt });
  actor(ctx, l => Object.assign({ cast: 'sari', x: 600, y: 930, s: 1.1, turn: 1.25, expr: 'happy' }, C.walkPose(l * 420 + 30, { step: 56 })), lt, { T: T - lt, seed: 3 });
  ctx.restore();
});

// S33 — "Keamanan jadi prioritas": a shield closes around the hero and Rina's shop; threats bounce off
add(107.20, 'keamanan', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1.0, 1.1, E.out(clamp(lt / len))), t: T });
  S.digital(ctx, T, { col: '#4ade80', top: '#052e1a', bot: '#020c08' });
  U.storefront(ctx, 1350, 900, 0.9, T);
  actor(ctx, l => ({ cast: 'rina', x: 1350, y: 960, s: 0.95, turn: -0.3, expr: 'happy', armR: C.GEST.wave(l, 1) }), lt, { T: T - lt });
  actor(ctx, l => PK(l, [[0, { x: 760, y: 960, s: 1.2, expr: 'determined', armL: { x: -16, y: 96 }, armR: { x: 16, y: 96 } }], [0.4, { armR: { x: 90, y: -60, hand: 'open' }, armL: { x: -90, y: -60, hand: 'open' } }, 'snap']]), lt, { T: T - lt });
  const sh = E.snap(prog(lt, 0.4, 0.9));
  ctx.save(); ctx.globalAlpha = 0.85 * sh; ell(ctx, 1000, 700, 760 * sh, 460 * sh); fs(ctx, rgba('#4ade80', 0.1), rgba('#86efac', 0.9), 8); ctx.restore();
  if (sh > 0.5) U.shieldBig(ctx, 1000, 260, 0.9, T);
  for (let i = 0; i < 5; i++) { const ph = (lt * 1.2 + i / 5) % 1, ang = i * 1.3; const r = lerp(1100, 780, Math.min(ph * 2, 1)) + (ph > 0.5 ? (ph - 0.5) * 900 : 0); const x = 1000 + Math.cos(ang) * r, y = 700 + Math.sin(ang) * r * 0.6;
    ctx.save(); ctx.globalAlpha = 1 - ph; line(ctx, x - 22, y - 22, x + 22, y + 22, '#ef4444', 12); line(ctx, x + 22, y - 22, x - 22, y + 22, '#ef4444', 12); ctx.restore(); if (Math.abs(ph - 0.5) < 0.05) sparkle(ctx, x, y, 30, '#bbf7d0'); }
  ctx.restore();
});

// S34 — "Kecepatan jadi kualitas": full sprint with speed lines; speedometer needle slams to max
add(109.60, 'kecepatan', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 560, z: 1.05, r: -0.06, t: T, hand: 0.6 });
  S.digital(ctx, T, { col: '#facc15', top: '#2a1a05', bot: '#0b0802' });
  B.hSpeed(ctx, T, { a: 0.7, dir: -1, n: 34 });
  ctx.fillStyle = '#1f2937'; ctx.fillRect(-200, 960, W + 400, 300);
  actor(ctx, l => Object.assign({ x: 900, y: 980, s: 1.25, turn: 1.25, expr: 'fierce', swingAdd: 0.8 }, C.runCycle(l * 1100, { speed: 1 })), lt, { T: T - lt, lag: 0.05 });
  actor(ctx, l => Object.assign({ cast: 'budi', x: 420, y: 990, s: 1.15, turn: 1.25, expr: 'excited' }, C.runCycle(l * 1100 + 80, { speed: 0.95 })), lt, { T: T - lt, seed: 2, lag: 0.05 });
  ctx.restore();
  U.speedometer(ctx, 1560, 300, 170, E.snap(prog(lt, 0.2, 1.2)), T);
});

// S35 — "Untuk kreator, pelaku usaha": three panels slide in on the beats (creator / street-food seller / shop owner)
add(112.00, 'kreator-umkm', (ctx, lt, T, len) => {
  const panels = [
    [0.0, 'KREATOR', '#a855f7', [560, 700], (c) => { S.cafe(c, T); U.ringLight(c, 300, 520, 0.6, 1); actor(c, l => Object.assign({ cast: 'nara', x: 640, y: 980, s: 1.1, expr: 'excited', talk: 0.7 }, dance('wave2', T - lt + l, { amt: 0.4 })), lt, { T: T - lt }); }],
    [0.45, 'PEDAGANG', '#f59e0b', [880, 760], (c) => { S.street(c, T); S.cart(c, 760, 980, 0.95, T, { label: 'MARTABAK 27' }); actor(c, l => ({ cast: 'joko', x: 980, y: 990, s: 1.05, turn: -0.4, expr: 'laugh', armR: { x: 40, y: -40, hand: 'flat' }, hold: { R: (g, x, y) => U.phone(g, x, y - 40, 50, 92, -0.1, { screen: (s, w, h) => U.growthScreen(s, w, h, T, prog(lt, 0.6, 2.6), { from: 3, to: 320, label: 'Pesanan' }), glowA: 0.6 }) } }), lt, { T: T - lt }); }],
    [0.9, 'TOKO', '#14b8a6', [880, 760], (c) => { S.dawn(c, T, { tod: 0.4, y0: 900 }); U.storefront(c, 760, 980, 1.0, T); actor(c, l => ({ cast: 'rina', x: 980, y: 990, s: 1.05, turn: -0.3, expr: 'grateful', armL: { x: -40, y: 20, hand: 'open' }, armR: { x: 40, y: 20, hand: 'open' } }), lt, { T: T - lt }); }],
  ];
  const pw = W / 3;
  panels.forEach(([d, lab, col, foc, draw], i) => { const k = E.snap(prog(lt, d, d + 0.35)); if (k <= 0) return; const x = i * pw;
    ctx.save(); ctx.beginPath(); ctx.rect(x + 6, 6 + (1 - k) * H, pw - 12, H - 12); ctx.clip(); ctx.translate(x + pw / 2, H / 2 + (1 - k) * H); ctx.scale(1.0, 1.0); ctx.translate(-foc[0], -foc[1]); draw(ctx); ctx.restore();
    rr(ctx, x + 30, 40 + (1 - k) * H, 220, 54, 14); fs(ctx, col); text(ctx, lab, x + 140, 68 + (1 - k) * H, { size: 30, font: 'BG800', color: '#fff' }); });
});

// S36 — "semua bisa tumbuh bersama": everyone gathers on the street by day, arms wide; a big tree grows behind; pull back wide
add(115.82, 'bersama', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: lerp(600, 520, k), z: lerp(1.25, 0.95, E.inOut(k)), t: T });
  S.dawn(ctx, T, { tod: 0.42, y0: 880 });
  ctx.save(); ctx.translate(960, 900); ctx.scale(1.5, 1.5); U.plant(ctx, 0, 0, E.inOut(prog(lt, 0.2, 3.4)), T); ctx.restore();
  ctx.fillStyle = '#475569'; ctx.fillRect(-400, 900, W + 800, 400);
  const row = [['kid1', 300, 0.7], ['joko', 470, 0.95], ['nara', 640, 1], ['sari', 800, 1], ['chibi', 960, 1.08], ['budi', 1120, 1], ['dimas', 1280, 1], ['rina', 1450, 0.95], ['kid2', 1620, 0.7]];
  row.forEach(([kk, x, s], i) => actor(ctx, l => PK(l, [[0, { cast: kk, x, y: 1000, s, expr: 'happy', turn: (960 - x) / 1600 }], [0.5 + Math.abs(i - 4) * 0.08, { armL: { x: -104, y: -26, hand: 'open' }, armR: { x: 104, y: -26, hand: 'open' }, expr: kk === 'chibi' ? 'grateful' : 'joy' }, 'snap']]), lt, { T: T - lt, seed: i }));
  ctx.restore();
  lightLeak(ctx, T, '#ffe08a', 0.3);
  particles(ctx, T, { n: 40, size: 4, col: '#fff7d0', speed: 30, a: 0.6, seed: 36 });
});

module.exports = SHOTS;
