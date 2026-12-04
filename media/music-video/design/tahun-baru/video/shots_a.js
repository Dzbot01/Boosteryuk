'use strict';
// Shots 0:00 – 1:06 : countdown, the drop (party), verse 1 (journal / POV writing / spotlight), pre-chorus (journey).
const L = require('./lib');
const S = require('./sets');
const SC = require('../src/scenes');
const { K, En, C, beat, PK, dance, actor, cam, shake, grade, flash, fadeIn, fadeOut, letterbox, lightLeak, particles, W, H } = L;
const { U, B } = K;
const { clamp, lerp, E, rgba, glow, text, rr, fs, circ, line, ell, mixC, noise, mulberry32, sparkle } = En;
const OLD = require('../../../src/kit'); // old shot kit: scribbles, pov phone

const SHOTS = [];
const add = (at, name, draw, o = {}) => SHOTS.push(Object.assign({ at, name, draw }, o));
const prog = (t, a, b, e = 'inOut') => E[e](clamp((t - a) / (b - a)));
const HAT = { chibi: '#06b6d4', sari: '#f472b6', budi: '#facc15', nara: '#a78bfa', dimas: '#4ade80' };
const party = k => ({ partyHat: HAT[k] || true });
// countdown clock on the hero's phone: 23:59:57 at "Tiga" (5.9 s) ... 00:00:00 at 11.36 s
const clockStr = T => T >= 11.36 ? '00:00:00' : T >= 9.76 ? '23:59:59' : T >= 7.96 ? '23:59:58' : T >= 5.9 ? '23:59:57' : '23:59:5' + clamp(Math.floor(3 + (T - 2.7) / 1.1), 3, 6);
const cdScreen = T => (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1222'); g.addColorStop(1, T >= 11.36 ? '#7a1e5a' : '#3b1d5e'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  text(c, T >= 11.36 ? '1 JAN 2027' : '31 DES 2026', w / 2, h * 0.28, { size: w * 0.1, color: '#cbd5e1', font: 'PJS800' }); text(c, clockStr(T), w / 2, h * 0.5, { size: w * 0.19, color: '#fff', font: 'BG800' }); U.mark(c, w / 2, h * 0.8, w * 0.3); };
const phoneIn = (T, side = 'L', w = 56) => ({ [side]: (c, x, y) => U.phone(c, x + (side === 'L' ? 22 : -22), y - 30, w, w * 1.86, side === 'L' ? 0.06 : -0.06, { screen: cdScreen(T), glowA: 0.5 }) });

// S01 — establishing: from the stars down to the city; title
add(0, 'establish', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { y: lerp(-120, 520, E.inOut(clamp(lt / len))), z: lerp(1.25, 1.02, E.inOut(clamp(lt / len))), t: T });
  S.night(ctx, T); S.skyline(ctx, T, { y0: 960 }); S.fireworks(ctx, T, [[1.6, 300, 360, 90, '#a78bfa', 3], [2.3, 1500, 300, 80, '#22d3ee', 4]]);
  ctx.restore();
  const a = Math.min(prog(lt, 0.2, 0.9, 'out'), 1 - prog(lt, 2.1, 2.6));
  ctx.save(); ctx.globalAlpha = a; text(ctx, 'SEMANGAT TAHUN BARU', W / 2, 470, { size: 92, font: 'BG800', color: '#fff', stroke: '#0b1222', lw: 14 });
  U.mark(ctx, W / 2 - 150, 580, 70); text(ctx, 'Boosteryuk · Official Music Video', W / 2 + 40, 582, { size: 30, font: 'PJS700', color: '#a5f3fc' }); ctx.restore();
  fadeIn(ctx, lt, 0.6);
});

// S02 — rooftop: friends gather around the hero's phone; "Tiga" — three fingers go up
add(2.70, 'rooftop-gather', (ctx, lt, T, len) => {
  const z = lerp(1.0, 1.18, E.inOut(clamp(lt / len)));
  ctx.save(); cam(ctx, { x: 960, y: 560, z, t: T, hand: 0.6 });
  S.night(ctx, T); S.skyline(ctx, T, { y0: 860 }); S.rooftop(ctx, T, { ly: 820 });
  const three = prog(T, 5.6, 5.95, 'snap');
  const people = [
    ['nara', 560, 0.35, 'happy', { talk: lt < 2.4 ? 0.6 : 0 }], ['sari', 760, 0.25, 'excited', {}],
    ['budi', 1170, -0.3, 'grin', { talk: lt < 2.0 ? 0.8 : 0 }], ['dimas', 1360, -0.4, 'anticipate', {}],
  ];
  for (const [k, x, turn, ex, extra] of people) actor(ctx, l => Object.assign({ cast: k, x, y: 900, s: 0.92, turn: turn * (1 - three * 0.4), expr: T > 5.6 ? 'anticipate' : ex, acc: party(k), look: [x < 960 ? 0.6 : -0.6, 0.2],
    armR: three > 0 ? { x: 56 * three + 10, y: lerp(90, -96, three), hand: three > 0.5 ? 'three' : 'fist' } : { x: 18, y: 96 }, armL: { x: -18, y: 96 } }, extra), lt, { T: T - lt, seed: x });
  const heroKeys = [[2.7, { x: 960, y: 920, s: 1, expr: 'happy', acc: party('chibi'), armL: { x: 44, y: 70, hand: 'flat' }, armR: { x: 18, y: 96 }, look: [0, 0.6], headTilt: 0.12 }],
    [5.4, { expr: 'anticipate', look: [0.1, 0.2] }], [5.6, { crouch: 10, armR: { x: 30, y: 20, hand: 'fist' } }], [5.95, { crouch: 0, armR: { x: 66, y: -92, hand: 'three' }, look: [0.3, -0.2] }, 'snap']];
  actor(ctx, l => Object.assign(PK(T - lt + l, heroKeys), { hold: phoneIn(T - lt + l) }), lt, { T: T - lt });
  ctx.restore();
  grade(ctx, '#3b1d5e', 0.25);
});

// S03 — "dua": Sari & Budi two-shot, peace fingers, push-in
add(7.96, 'dua', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.0, 1.12, E.out(clamp(lt / len))), t: T, hand: 0.8 });
  S.night(ctx, T, { moon: false }); ctx.filter = 'blur(6px)'; S.skyline(ctx, T, { y0: 760 }); S.rooftop(ctx, T, { ly: 760, table: false }); ctx.filter = 'none';
  const up = prog(T, 7.86, 8.15, 'snap');
  actor(ctx, l => ({ cast: 'sari', x: 700, y: 1260, s: 2.1, turn: 0.35, expr: 'excited', acc: party('sari'), look: [0.5, -0.1], armR: { x: lerp(20, 50, up), y: lerp(90, -100, up), hand: up > 0.5 ? 'peace' : 'fist' }, headTilt: -0.08 }), lt, { T: T - lt });
  actor(ctx, l => ({ cast: 'budi', x: 1240, y: 1270, s: 2.15, turn: -0.35, expr: 'grin', acc: party('budi'), look: [-0.5, -0.1], armL: { x: lerp(-20, -52, up), y: lerp(90, -96, up), hand: up > 0.5 ? 'peace' : 'fist' }, headTilt: 0.08 }), lt, { T: T - lt });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = up * (1 - prog(lt, 1.4, 1.8)); text(ctx, '2', W / 2, 320, { size: 260 + 40 * beat(T).pulse, font: 'BG800', color: '#fde68a', stroke: '#3b1d5e', lw: 20 }); ctx.restore();
  grade(ctx, '#7a1e5a', 0.22);
});

// S04 — "satu": hero ECU, phone glow on the face, breath held; snap zoom at the end
add(9.76, 'satu', (ctx, lt, T, len) => {
  const push = lerp(1.0, 1.22, E.in(clamp(lt / len)));
  ctx.save(); cam(ctx, { x: 960, y: 520, z: push, t: T, hand: 0.5 });
  const g = ctx.createRadialGradient(960, 500, 50, 960, 500, 1100); g.addColorStop(0, '#2b1d5a'); g.addColorStop(1, '#090b1c'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 14; i++) { const r = mulberry32(i + 40); glow(ctx, r() * W, r() * H * 0.8, 40 + r() * 70, ['#ffcf7a', '#f472b6', '#22d3ee'][i % 3], 0.25); }
  const one = prog(T, 9.66, 9.95, 'snap');
  K.lit(ctx, W, H, c => C.drawChar(c, { x: 960, y: 520 + 312 * 3.0, s: 3.0, expr: 'anticipate', acc: party('chibi'), look: [0, 0.35], t: T, face: lt > 1.15 ? Object.assign({}, C.resolve({ expr: 'anticipate' }).E, { eyeS: 1.15, mOpen: 0.1 }) : null,
    armR: { x: lerp(18, 30, one), y: lerp(96, -60, one), hand: one > 0.5 ? 'one' : 'fist' }, armL: { x: 30, y: 40, hand: 'flat' }, hold: phoneIn(T, 'L', 58) }),
    [{ r: [960, 900, 700], color: '#7dd3fc', a: 0.55 }, { r: [500, 200, 700], color: '#f472b6', a: 0.3 }]);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = one * (1 - prog(lt, 1.2, 1.5)); text(ctx, '1', 1500, 320, { size: 260, font: 'BG800', color: '#a5f3fc', stroke: '#0b1222', lw: 20 }); ctx.restore();
  letterbox(ctx, prog(lt, 0, 0.6));
});

// S05 — "Selamat tahun baruuu!": everyone jumps, horn, confetti, the first big burst, flash + shake
add(11.36, 'tahun-baru', (ctx, lt, T, len) => {
  ctx.save(); shake(ctx, T, 1 - prog(lt, 0, 0.8)); cam(ctx, { x: 960, y: 560, z: lerp(1.1, 1.0, E.out(clamp(lt / 0.8))), t: T });
  S.night(ctx, T); S.fireworks(ctx, T, [[11.36, 960, 260, 300, '#facc15', 1], [11.6, 420, 220, 200, '#f472b6', 2], [11.8, 1520, 240, 220, '#22d3ee', 5], [12.5, 700, 170, 180, '#a78bfa', 8], [12.9, 1300, 200, 190, '#4ade80', 9]]);
  S.skyline(ctx, T, { y0: 860 }); S.rooftop(ctx, T, { ly: 820 });
  const jump = l => { const k = clamp(l / 0.75); return Math.sin(k * Math.PI) * (k < 1 ? 1 : 0); };
  [['nara', 520, 0.05], ['sari', 740, 0.1], ['budi', 1190, 0.0], ['dimas', 1390, 0.12]].forEach(([k, x, d]) => actor(ctx, l => { const j = jump(l - d); return { cast: k, x, y: 900, s: 0.92, expr: 'euphoria', acc: party(k), jump: j * 80, squash: -j * 0.05, crouch: (l - d) < 0 ? 12 : 0,
    armL: { x: -50, y: lerp(60, -126, j > 0 ? 1 : 0.3), hand: 'open' }, armR: { x: 50, y: lerp(60, -126, j > 0 ? 1 : 0.3), hand: 'open' }, legL: { x: -30, y: -j * 22 }, legR: { x: 28, y: -j * 10 } }; }, lt, { T: T - lt }));
  actor(ctx, l => { const j = jump(l); return { x: 960, y: 930, s: 1.05, expr: { eye: 'happy', browY: -14, smile: 0.5, blush: 0.9 }, acc: party('chibi'), horn: 'R', jump: j * 95, squash: -j * 0.06, armL: { x: -44, y: -84, hand: 'fist' }, legL: { x: -34, y: -j * 22, pitch: -0.4 }, legR: { x: 30, y: -j * 8, pitch: -0.3 } }; }, lt, { T: T - lt });
  ctx.restore();
  particles(ctx, lt, { kind: 'confetti', n: 90, speed: 220, dir: 1, size: 9, a: 0.95, cols: ['#f472b6', '#facc15', '#22d3ee', '#a78bfa', '#4ade80', '#fff'], seed: 3 });
  flash(ctx, lt, 0.35, 0.9);
});

// S06 — fireworks over the skyline; friends from behind, arms up (wide, slow pan)
add(13.40, 'fireworks-wide', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: lerp(860, 1060, E.inOut(clamp(lt / len))), y: 470, z: 1.06, t: T, hand: 0.3, kick: beat(T).down });
  S.night(ctx, T); S.fireworks(ctx, T, S.fwOnBeats(12.8, 17.6, { p: 0.75, seed: 4, R: 190 })); S.skyline(ctx, T, { y0: 900 });
  K.silhouette(ctx, W, H, c => { // foreground railing + friends from behind
    c.fillRect(-300, 940, W + 600, 300);
    [['nara', 420], ['sari', 690], ['chibi', 960], ['budi', 1230], ['dimas', 1500]].forEach(([k, x], i) => actor(c, l => Object.assign({ cast: k, x, y: 1260, s: 1.45, back: true, acc: party(k) }, dance(i % 2 ? 'wave2' : 'pump', T - lt + l, { off: i * 0.07 })), lt, { T: T - lt, seed: i }));
  }, '#070a18');
  ctx.restore();
  lightLeak(ctx, T, '#f472b6', 0.15);
});

// S07 — street festival: crane down the lanterns to the crowd; vendor cart; kids run with sparklers
add(17.20, 'street-fest', (ctx, lt, T, len) => {
  const k = E.inOut(clamp(lt / 2.2));
  ctx.save(); cam(ctx, { x: 960, y: lerp(180, 560, k), z: lerp(1.25, 1.0, k), t: T, hand: 0.5 });
  S.street(ctx, T); S.crowdBack(ctx, T, { y0: 930, n: 22, sc: 0.8, col: '#140f30', lights: 0.7 });
  S.cart(ctx, 1560, 960, 0.9, T); actor(ctx, l => Object.assign({ cast: 'joko', x: 1700, y: 960, s: 0.85, turn: -0.4, expr: 'laugh', talk: 0.5 }, dance('nod', T - lt + l)), lt, { T: T - lt });
  const cr = L.K && require('./cast').crowdKeys;
  [[240, 0], [420, 1], [1120, 2], [1320, 3], [80, 4]].forEach(([x, i]) => actor(ctx, l => Object.assign({ cast: cr[i], x, y: 980, s: 0.85, turn: (i % 3 - 1) * 0.3, expr: ['happy', 'grin', 'excited', 'laugh', 'joy'][i] }, dance(['bounce', 'clap', 'sway', 'bounce', 'clap'][i], T - lt + l, { off: i * 0.05 })), lt, { T: T - lt, seed: i }));
  // kids running across with sparklers
  for (const [kk, x0, dir, d] of [['kid1', -150, 1, 0], ['kid2', -330, 1, 0.25]]) { const dist = (lt - d) * 420; if (dist < 0) continue;
    actor(ctx, l => Object.assign({ cast: kk, x: x0 + (l - d) * 420, y: 1030, s: 0.62, turn: 1.4, expr: 'laugh', hold: { R: K.heldSparkler(1, T - lt + l, 0.5) } }, C.runCycle((l - d) * 420, { speed: 0.55 }), { armR: { x: 40, y: -60, hand: 'hold', handRot: -2.0 } }), lt, { T: T - lt }); }
  // hero + friends walk in dancing (left-centre)
  [['chibi', 700, 0], ['sari', 860, 1], ['budi', 560, 2]].forEach(([kk, x, i]) => actor(ctx, l => Object.assign({ cast: kk, x: x + Math.sin((T - lt + l) * 1.1) * 10, y: 1000, s: 0.95, expr: 'joy', acc: party(kk), turn: 0.1 }, dance(['step', 'clap', 'bounce'][i], T - lt + l, { x: x, off: i * 0.06 })), lt, { T: T - lt, seed: i + 9 }));
  ctx.restore();
  grade(ctx, '#ff8a3d', 0.12, 'overlay');
});

// S08 — selfie: front-camera framing, peace signs; shutter freezes on three beats
add(21.00, 'selfie', (ctx, lt, T, len) => {
  const snaps = [22.3, 23.2, 24.1]; let frozen = null; for (const s of snaps) if (T >= s && T < s + 0.32) frozen = s;
  const TT = frozen ?? T, l0 = TT - (T - lt);
  ctx.save(); cam(ctx, { x: 960, y: 560, z: 1, r: Math.sin(l0 * 1.3) * 0.02, t: TT, hand: frozen ? 0 : 1 });
  S.night(ctx, TT); ctx.filter = 'blur(8px)'; S.street(ctx, TT); ctx.filter = 'none';
  const poses = [['dimas', 380, 0.3, 'grin', 'thumb'], ['nara', 1530, -0.3, 'wink', 'peace'], ['sari', 640, 0.2, 'happy', 'peace'], ['budi', 1290, -0.25, 'laugh', 'thumb']];
  poses.forEach(([k, x, turn, ex, hand], i) => actor(ctx, l => ({ cast: k, x, y: 1500, s: 2.2, turn, expr: ex, acc: party(k), headTilt: (x < 960 ? 0.14 : -0.14) + 0.04 * Math.sin(l * 3 + i), armR: x < 960 ? { x: 40, y: -50, hand } : { x: 18, y: 96 }, armL: x > 960 ? { x: -40, y: -50, hand } : { x: -18, y: 96 } }), l0, { T: T - lt, seed: i }));
  actor(ctx, l => ({ x: 960, y: 1480, s: 2.35, expr: 'grin', acc: party('chibi'), look: [0, -0.05], armR: { x: 74, y: -40, hand: 'peace' }, armL: { x: -16, y: 96 } }), l0, { T: T - lt });
  ctx.restore();
  // camera UI
  ctx.save(); ctx.strokeStyle = rgba('#ffffff', 0.85); ctx.lineWidth = 5; for (const [x, y, sx, sy] of [[60, 60, 1, 1], [W - 60, 60, -1, 1], [60, H - 60, 1, -1], [W - 60, H - 60, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * 70); ctx.lineTo(x, y); ctx.lineTo(x + sx * 70, y); ctx.stroke(); }
  circ(ctx, 110, 110, 12); fs(ctx, Math.floor(T * 2) % 2 ? '#ef4444' : rgba('#ef4444', 0.3)); text(ctx, 'SELFIE · 00:00', 140, 112, { size: 26, font: 'PJS800', color: '#fff', align: 'left' }); ctx.restore();
  if (frozen) { const k = (T - frozen) / 0.32; flash(ctx, T - frozen, 0.18, 0.9); ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 26; ctx.globalAlpha = 1 - k * 0.3; ctx.strokeRect(30, 30, W - 60, H - 60); ctx.restore(); }
});

// S09 — dance circle on the rooftop; camera orbits (characters on a rotating ellipse, depth-sorted)
add(24.60, 'dance-circle', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 600, z: 1.05, t: T, kick: beat(T).down * 0.8 });
  S.night(ctx, T); S.fireworks(ctx, T, S.fwOnBeats(24, 28.8, { p: 0.45, seed: 12, y1: 380 })); S.skyline(ctx, T, { y0: 820 }); S.rooftop(ctx, T, { ly: 790, table: false });
  const ring = [['chibi', 'jump'], ['sari', 'clap'], ['budi', 'bounce'], ['nara', 'wave2'], ['dimas', 'step']];
  const items = ring.map(([k, mv], i) => { const a = i / ring.length * Math.PI * 2 + lt * 0.55; return { k, mv, i, a, x: 960 + Math.sin(a) * 420, y: 930 + Math.cos(a) * 110, s: 0.95 + Math.cos(a) * 0.18, turn: -Math.sin(a) * 1.1, back: Math.cos(a) < -0.55 }; });
  items.sort((p, q) => p.y - q.y).forEach(it => actor(ctx, l => Object.assign({ cast: it.k, x: it.x, y: it.y, s: it.s, turn: it.turn, back: it.back, expr: 'joy', acc: party(it.k) }, dance(it.mv, T - lt + l, { x: it.x, off: it.i * 0.04 })), lt, { T: T - lt, seed: it.i }));
  ctx.restore();
  particles(ctx, T, { n: 30, size: 3, col: '#ffd27a', speed: 30, a: 0.5, seed: 8 });
});

// S10 — hero writes "2027" in the air with a sparkler; light trail
const DIGITS = { // strokes in a 0..1 box
  2: [[0, 0.2], [0.3, 0], [0.75, 0.05], [0.85, 0.3], [0.5, 0.6], [0, 1], [1, 1]], 0: [[0.5, 0], [0.9, 0.2], [1, 0.5], [0.9, 0.8], [0.5, 1], [0.1, 0.8], [0, 0.5], [0.1, 0.2], [0.5, 0]],
  7: [[0, 0], [1, 0], [0.45, 1]],
};
function trailPts() { const pts = []; '2027'.split('').forEach((d, i) => DIGITS[d].forEach(([x, y], j) => pts.push({ x: 1010 + i * 92 + x * 66, y: 430 + y * 110, jump: j === 0 && i > 0 }))); return pts; }
const TRAIL = trailPts();
add(28.60, 'sparkler-2027', (ctx, lt, T, len) => {
  const k = clamp(lt / (len - 0.5)); const n = Math.floor(k * (TRAIL.length - 1)); const f = k * (TRAIL.length - 1) - n;
  const tip = n + 1 < TRAIL.length ? { x: lerp(TRAIL[n].x, TRAIL[n + 1].x, TRAIL[n + 1].jump ? 0 : f), y: lerp(TRAIL[n].y, TRAIL[n + 1].y, TRAIL[n + 1].jump ? 0 : f) } : TRAIL[TRAIL.length - 1];
  ctx.save(); cam(ctx, { x: 960, y: 700, z: lerp(1.5, 1.6, k), t: T });
  S.night(ctx, T, { moon: false }); ctx.filter = 'blur(5px)'; S.skyline(ctx, T, { y0: 860 }); ctx.filter = 'none'; S.rooftop(ctx, T, { ly: 900, table: false, bunting: false });
  // light trail
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [wd, col, a] of [[26, '#ff9a3c', 0.25], [12, '#ffd27a', 0.7], [5, '#fffbe6', 1]]) { ctx.strokeStyle = rgba(col, a); ctx.lineWidth = wd; ctx.beginPath(); TRAIL.slice(0, n + 1).forEach((p, i) => (i === 0 || p.jump ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); if (!(TRAIL[n + 1] || {}).jump) ctx.lineTo(tip.x, tip.y); ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i < 12; i++) { const r = mulberry32(Math.floor(T * 30) + i); sparkle(ctx, tip.x + (r() - 0.5) * 70, tip.y + (r() - 0.5) * 70, 4 + r() * 8, '#fffbe6'); }
  glow(ctx, tip.x, tip.y, 120, '#ffd27a', 0.7);
  // friends watching in awe (left/right), hero in the middle (back 3/4) drawing
  [['sari', 640, 0.6], ['nara', 520, 0.7], ['budi', 1280, -0.6], ['dimas', 1400, -0.7]].forEach(([kk, x, turn], i) => actor(ctx, l => ({ cast: kk, x, y: 1040, s: 0.8, turn, expr: 'awe', acc: party(kk), look: [x < 960 ? 0.7 : -0.7, -0.6], armL: i === 0 ? { x: -8, y: 10, hand: 'cup' } : { x: -18, y: 96 } }), lt, { T: T - lt, seed: i }));
  const hx = 960, hy = 1010, s = 1.0; // hand target (character space) from the trail tip
  actor(ctx, l => ({ x: hx, y: hy, s, turn: 0.3, back: false, expr: 'focused', acc: party('chibi'), look: [clamp((tip.x - hx) / 500, -1, 1), -0.9], headTilt: -0.12,
    armR: { x: clamp((tip.x - hx - 40) / s, -60, 120), y: clamp((tip.y + 60 - (hy - 210 * s)) / s, -150, 60), hand: 'hold' }, hold: { R: (c, x, y, a, p, g) => { const G = g || { x, y, axis: -1.2 }; c.save(); line(c, G.x, G.y, G.x + Math.cos(G.axis) * 60, G.y + Math.sin(G.axis) * 60, '#9aa0aa', 4); c.restore(); } } }), lt, { T: T - lt });
  ctx.restore();
});

// S11 — the party winds down: friends leave waving; hero alone at the railing looking up (cooler grade)
add(31.20, 'quiet', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.12, 1.0, E.out(clamp(lt / len))), t: T });
  S.night(ctx, T); S.fireworks(ctx, T, [[31.4, 520, 260, 150, '#a78bfa', 31], [32.6, 1400, 220, 120, '#22d3ee', 32]]); S.skyline(ctx, T, { y0: 860 }); S.rooftop(ctx, T, { ly: 840, lightA: lerp(1, 0.6, clamp(lt / len)) });
  [['sari', 700, 0], ['budi', 520, 0.2], ['nara', 360, 0.35]].forEach(([k, x, d], i) => { const walk = Math.max(0, lt - 0.4 - d) * 150;
    actor(ctx, l => Object.assign({ cast: k, x: x - Math.max(0, l - 0.4 - d) * 150, y: 930, s: 0.85, turn: -1.1, expr: 'happy', acc: party(k) }, C.walkPose(Math.max(0, l - 0.4 - d) * 150, { step: 46 }), { armR: C.GEST.wave(l, 1) }), lt, { T: T - lt, seed: i }); });
  actor(ctx, l => PK(l, [[0, { x: 1240, y: 930, s: 0.95, turn: 0.6, expr: 'happy', acc: party('chibi'), armR: C.GEST.wave(l, 1), look: [-0.8, 0] }], [1.2, { armR: { x: 18, y: 96 }, expr: 'wistful' }], [2.1, { turn: 2.6, back: true, look: [0, -0.8] }, 'inOut']]), lt, { T: T - lt });
  ctx.restore();
  grade(ctx, '#1e3a8a', prog(lt, 0.5, len, 'inOut') * 0.35);
  fadeOut(ctx, lt, len, 0.35);
});

// S12 — "Lembar baru telah terbuka": desk at night, the journal cover swings open
add(33.94, 'journal-open', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 900, y: 600, z: lerp(1.15, 1.3, E.inOut(clamp(lt / len))), t: T, hand: 0.3 });
  S.bedroomDesk(ctx, T);
  actor(ctx, l => ({ x: 900, y: 960, s: 1.05, hideLegs: true, expr: 'serene', look: [0, 0.9], headTilt: 0.12, armL: { x: 30, y: 40, hand: 'flat' }, armR: { x: -30 + 40 * prog(l, 0.4, 1.6), y: 40, hand: 'flat' } }), lt, { T: T - lt });
  B.desk(ctx, 260, 1500, 760, 0.6); rr(ctx, 300, 794, 1160, 320, 6); fs(ctx, '#3a2f4a', En.P.out, 5);
  const open = prog(lt, 0.5, 1.8, 'inOut');
  ctx.save(); ctx.translate(900, 748); ctx.scale(1, 0.5); K.journal(ctx, 0, 0, 0.85, { lines: 0, rot: 0 }); ctx.restore();
  ctx.save(); ctx.translate(900, 748); ctx.scale(0.85 * Math.cos(open * Math.PI), 0.42); rr(ctx, -2, -62, 92, 124, 8); fs(ctx, open < 0.5 ? '#0e7490' : '#fffdf5', En.P.out, 4); if (open < 0.5) { U.mark(ctx, 46, 0, 50); text(ctx, '2027', 46, 40, { size: 18, font: 'BG800', color: '#a5f3fc' }); } ctx.restore();
  glow(ctx, 900, 748, 260, '#fff1c2', 0.25 * open);
  ctx.restore();
  particles(ctx, T, { n: 25, size: 2.5, col: '#ffe6b0', speed: 10, a: 0.4, seed: 2 });
  fadeIn(ctx, lt, 0.35);
});

// S13 — "Setiap langkah dimulai dari keyakinan": at the window, palm on the glass, then turns with resolve
add(37.68, 'window', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.0, 1.1, E.inOut(clamp(lt / len))), t: T });
  S.night(ctx, T); S.skyline(ctx, T, { y0: 980 }); S.fireworks(ctx, T, [[38.2, 1400, 300, 90, '#facc15', 41], [39.6, 600, 260, 70, '#22d3ee', 42]]);
  ctx.fillStyle = '#0b0f22'; ctx.fillRect(-300, -300, 420, H + 600); ctx.fillRect(1800, -300, 420, H + 600); ctx.fillRect(-300, -300, W + 600, 220); ctx.fillRect(-300, 900, W + 600, 500);
  line(ctx, 960, -80, 960, 900, '#0b0f22', 22); line(ctx, 120, 400, 1800, 400, '#0b0f22', 16);
  ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(1240, 0); ctx.scale(-1, 1); actor(ctx, l => ({ x: 0, y: 1020, s: 1.6, back: false, expr: 'resolve', look: [0, -0.2] }), lt, { T: T - lt }); ctx.restore();
  K.lit(ctx, W, H, c => actor(c, l => PK(l, [[0, { x: 760, y: 1120, s: 1.75, back: true, armR: { x: 50, y: -120, hand: 'open' }, headTilt: -0.05 }], [1.9, {}], [2.6, { back: false, turn: 2.2, expr: 'resolve', look: [-0.3, 0], armR: { x: 18, y: 96 } }, 'inOut']]), lt, { T: T - lt }),
    [{ r: [1300, 300, 900], color: '#7dd3fc', a: 0.5 }, { r: [900, 200, 600], color: '#facc15', a: 0.2 }]);
  ctx.restore();
  grade(ctx, '#0e3a6a', 0.2);
});

// S14 — "Resolusi kau tulis dengan penuh tekad": POV hand writing (animated handwriting)
add(41.30, 'pov-write', (ctx, lt, T, len) => {
  const k = clamp(lt / (len - 0.3)); const pr = 0.04 + 0.96 * E.inOut(k);
  ctx.save(); cam(ctx, { x: 960 + lerp(-40, 40, k), y: 540, z: lerp(1.0, 1.08, k), t: T, hand: 0.25 });
  ctx.translate(noise(T * 7) * 2, noise(T * 8 + 3) * 2);
  SC.writingPOV(ctx, W, H, { progress: pr });
  ctx.restore();
  fadeIn(ctx, lt, 0.2);
});

// S15 — "Tahun ini saatnya kau dilirik dunia": spotlight on the street stage; crowd turns, phones up
add(45.00, 'spotlight', (ctx, lt, T, len) => {
  const k = E.inOut(clamp(lt / len)); const spot = prog(lt, 0, 0.5, 'out');
  ctx.save(); cam(ctx, { x: 960, y: lerp(560, 520, k), z: lerp(1.0, 1.22, k), t: T, hand: 0.4 });
  S.stageFest(ctx, T, { spot: [960, spot] });
  actor(ctx, l => PK(l, [[0, { x: 960, y: 880, s: 1.05, expr: 'surprised', look: [0, -0.2], armL: { x: -16, y: 96 }, armR: { x: 16, y: 96 } }],
    [0.6, { expr: 'shyProud', look: [-0.9, 0.1], turn: 0.25, headTilt: 0.1, armR: C.GEST.scratch(1) }, 'snap'],
    [2.6, {}], [3.2, { expr: 'grin', turn: 0, headTilt: -0.05, armR: C.GEST.wave(l, 1), armL: { x: -40, y: 60, hand: 'fist' }, look: [0, 0] }, 'back']]), lt, { T: T - lt });
  S.crowdBack(ctx, T, { y0: 1180, n: 18, sc: 1.2, col: '#070a1a', lights: 0.9 });
  const cr = require('./cast').crowdKeys;
  [[300, 5], [620, 6], [1320, 7], [1640, 8]].forEach(([x, i]) => actor(ctx, l => ({ cast: cr[i], x, y: 1260, s: 1.15, back: true, armR: { x: 30, y: -120, hand: 'flat' }, hold: { R: (c, hx, hy) => { U.phone(c, hx, hy - 40, 44, 82, 0.05, { back: false, screen: (g, w, h) => { g.fillStyle = '#1e293b'; g.fillRect(0, 0, w, h); } }); glow(c, hx, hy - 40, 50, '#9fe8ff', 0.4); } } }), lt, { T: T - lt, seed: i }));
  ctx.restore();
  grade(ctx, '#5b2a55', 0.18);
});

// S16 — "Perjalanan tidak selalu mudah": walking against wind and rain; umbrellas rush the other way
add(50.38, 'wind-walk', (ctx, lt, T, len) => {
  const dist = lt * 90; // slow, heavy progress
  ctx.save(); cam(ctx, { x: 960, y: 560, z: 1.08, t: T, hand: 1.1 });
  ctx.save(); ctx.translate(-((lt * 60) % 280), 0); S.street(ctx, T); ctx.restore();
  grade(ctx, '#1e3a8a', 0.45, 'multiply');
  const cr = require('./cast').crowdKeys;
  [[9, 1.0], [10, 1.9], [11, 2.7]].forEach(([i, d]) => { const x = 2100 - (lt - d + 1.2) * 620; if (x < -200 || x > 2200) return;
    actor(ctx, l => Object.assign({ cast: cr[i], x: 2100 - (l - d + 1.2) * 620, y: 1000, s: 0.9, turn: -1.3, expr: 'tired' }, C.walkPose((l - d) * 620, { step: 62 }), { armR: { x: 10, y: -40, hand: 'hold' }, hold: { R: (c, x, y) => { c.save(); c.translate(x, y); line(c, 0, 0, 0, -150, '#334155', 5); c.beginPath(); c.arc(0, -150, 110, Math.PI, Math.PI * 2); c.closePath(); fs(c, ['#ef4444', '#0ea5e9', '#f59e0b'][i % 3], En.P.out, 4); c.restore(); } } }), lt, { T: T - lt, seed: i }); });
  actor(ctx, l => Object.assign({ x: 820, y: 1010, s: 1.25, turn: 0.75, expr: 'tired', fx: { sweat: 1 }, swingAdd: -0.9 }, C.walkPose(l * 90, { step: 52 }), { lean: 0.22 + noise(l * 3) * 0.04, armR: { x: 66, y: -48, hand: 'fist' } }), lt, { T: T - lt });
  ctx.restore();
  // rain + flying paper
  ctx.save(); ctx.strokeStyle = rgba('#c7d2fe', 0.45); ctx.lineWidth = 2.5; const r = mulberry32(5); for (let i = 0; i < 160; i++) { const x = ((r() * W * 1.4 - T * 900 * 0.35) % (W * 1.4) + W * 1.4) % (W * 1.4) - 100, y = ((r() * H + T * 1500) % H); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 46); ctx.stroke(); } ctx.restore();
  for (let i = 0; i < 4; i++) { const ph = ((T * 0.7 + i * 0.27) % 1); ctx.save(); ctx.translate(W * (1.1 - ph * 1.3), 200 + i * 170 + Math.sin(T * 4 + i) * 40); ctx.rotate(T * 5 + i); rr(ctx, -30, -40, 60, 80, 4); fs(ctx, '#f8fafc', '#94a3b8', 3); ctx.restore(); }
});

// S17 — "Butuh strategi yang terarah": desk, chart going down, anxious hands on head, scribbles
add(54.00, 'strategy', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 560, z: lerp(1.05, 1.2, E.inOut(clamp(lt / len))), r: Math.sin(lt * 0.8) * 0.02, t: T, hand: 1.2 });
  S.bedroomDesk(ctx, T, { dim: 0.85 });
  actor(ctx, l => PK(l, [[0, { x: 780, y: 950, s: 1.1, hideLegs: true, expr: 'worried', look: [0, 0.6], armL: { x: -20, y: 40, hand: 'open' }, armR: { x: 20, y: 40, hand: 'open' } }],
    [1.0, { expr: 'anxious', armL: { x: -30, y: -112, hand: 'fist', elbowOut: 1.4 }, armR: { x: 30, y: -112, hand: 'fist', elbowOut: 1.4 }, headTilt: 0.12 }, 'snap'], [2.6, { headTilt: -0.08 }]]), lt, { T: T - lt });
  B.desk(ctx, 260, 1500, 760, 0.6); rr(ctx, 300, 794, 1160, 320, 6); fs(ctx, '#3a2f4a', En.P.out, 5);
  U.laptop(ctx, 1180, 750, 330, { screen: (c, w, h) => { c.fillStyle = '#0b1222'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ef4444'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 20; i++) { const x = i / 20 * w, y = h * (0.25 + 0.6 * (i / 20) * Math.min(1, lt / 2.5)) + Math.sin(i * 1.7) * 10; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } });
  ctx.restore();
  OLD.scribbles(ctx, T, 0.6 * prog(lt, 0.8, 1.6));
  grade(ctx, '#312e81', 0.3);
});

// S18 — "Jangan hanya menunggu keajaiban": hands cupped, a shooting star... nothing; Sari taps the shoulder
add(57.58, 'shooting-star', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: 1.05, t: T });
  S.night(ctx, T, { sky: { top: '#071a2a', mid: '#0e3a4a', bot: '#1b2f4e' } }); S.skyline(ctx, T, { y0: 900 }); S.rooftop(ctx, T, { ly: 860, table: false, bunting: false });
  const sk = prog(lt, 0.2, 1.3, 'linear'); if (sk > 0 && sk < 1) K.shootingStar(ctx, lerp(1700, 400, sk), lerp(120, 360, sk), 260, -0.2);
  const tap = prog(lt, 2.0, 2.4, 'snap');
  actor(ctx, l => PK(l, [[0, { x: 1000, y: 960, s: 1.2, turn: 0.2, expr: 'hopeful', look: [0.3, -1], headTilt: -0.08, armL: { x: 56, y: 34, hand: 'cup' }, armR: { x: -56, y: 34, hand: 'cup' } }],
    [1.5, { expr: 'sigh', look: [0, 0.4], headTilt: 0.15 }], [2.3, {}], [2.5, { expr: 'realize', turn: -0.7, look: [-1, 0], headTilt: 0, armL: { x: -16, y: 96, hand: 'open' }, armR: { x: 16, y: 96, hand: 'open' } }, 'snap']]), lt, { T: T - lt });
  actor(ctx, l => PK(l, [[0, { cast: 'sari', x: 300, y: 960, s: 1.15, turn: 1.1, expr: 'smug' }], [1.4, { x: 300 }], [2.1, { x: 760, armR: { x: 90, y: -30, hand: 'point' } }, 'out'], [2.6, { armR: { x: 40, y: 20, hand: 'open' }, expr: 'happy' }]]), lt, { T: T - lt, seed: 4 });
  ctx.restore();
});

// S19 — "Pilih solusi yang tepat dan stabil": Sari shows Boosteryuk on her phone; hero's eyes light up; insert of the app
add(60.60, 'choose-solution', (ctx, lt, T, len) => {
  const insert = lt > 1.7;
  if (!insert) {
    ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.15, 1.3, clamp(lt / 1.7)), t: T, hand: 0.4 });
    S.night(ctx, T, { sky: { top: '#071a2a', mid: '#0e3a4a', bot: '#1b2f4e' } }); ctx.filter = 'blur(5px)'; S.skyline(ctx, T, { y0: 860 }); ctx.filter = 'none';
    actor(ctx, l => ({ cast: 'sari', x: 680, y: 1180, s: 1.7, turn: 0.6, expr: 'smug', armR: { x: 70, y: -40, hand: 'flat' }, hold: { R: (c, x, y) => U.phone(c, x - 10, y - 50, 70, 130, -0.12, { screen: (g, w, h) => U.boosteryukScreen(g, w, h, T), glowA: 0.8 }) } }), lt, { T: T - lt });
    K.lit(ctx, W, H, c => actor(c, l => PK(l, [[0, { x: 1220, y: 1190, s: 1.75, turn: -0.5, expr: 'surprised', look: [-0.8, 0.2] }], [0.6, { expr: 'excited' }], [1.3, { expr: 'determined', crouch: 6 }, 'snap']]), lt, { T: T - lt }), [{ r: [900, 500, 600], color: '#22d3ee', a: 0.6 }]);
    ctx.restore();
  } else {
    const l2 = lt - 1.7; ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1, 1.08, clamp(l2 / 1.8)), t: T });
    OLD.pov(ctx, l2, T, (c, w, h) => U.boosteryukScreen(c, w, h, T, { sel: l2 > 0.6 ? 1 : -1, press: prog(l2, 0.6, 0.9), done: prog(l2, 1.1, 1.5) }), { bg: 'blue', s: 0.95, finger: l2 > 0.4 && l2 < 1.2 ? [1010, 640] : null });
    ctx.restore(); flash(ctx, l2, 0.15, 0.5);
  }
});

// S20 — build-up: camera rushes at the hero who crouches (anticipation); speed lines; white-out on the drop
add(64.10, 'build-up', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); shake(ctx, T, k * 0.6); cam(ctx, { x: 960, y: 560, z: lerp(1.0, 1.6, E.in(k)), t: T });
  S.digital(ctx, T, { pulse: k });
  B.speedLines(ctx, T, { a: k });
  actor(ctx, l => ({ x: 960, y: 960, s: 1.2, expr: 'fiery', crouch: lerp(0, 30, E.in(k)), squash: 0.06 * k, lean: 0.05, armL: { x: -50, y: 40 - 30 * k, hand: 'fist' }, armR: { x: 50, y: 40 - 30 * k, hand: 'fist' }, fx: {} }), lt, { T: T - lt });
  ctx.restore();
  flash(ctx, len - lt, 0.5, 1, '#ffffff');
});

module.exports = SHOTS;
