'use strict';
// Shots 2:00 – 3:07 : night returns, the bridge (P1–P8 animated), chorus 2 (through the door of light), the climb, finale + end card.
const L = require('./lib');
const S = require('./sets');
const { K, En, C, beat, PK, dance, actor, cam, shake, grade, flash, fadeIn, fadeOut, letterbox, lightLeak, particles, W, H } = L;
const { U, B } = K;
const { clamp, lerp, E, rgba, glow, text, rr, fs, circ, line, ell, mixC, noise, mulberry32, sparkle, ICON, P } = En;
const { crowdKeys: CR } = require('./cast');

const SHOTS = [];
const add = (at, name, draw, o = {}) => SHOTS.push(Object.assign({ at, name, draw }, o));
const prog = (t, a, b, e = 'inOut') => E[e](clamp((t - a) / (b - a)));
const FR = [['nara', -2], ['sari', -1], ['chibi', 0], ['budi', 1], ['dimas', 2]];
const logoPhone = (w = 60, rot = -0.1) => ({ R: (c, x, y) => U.phone(c, x + 4, y - 64, w, w * 1.86, rot, { screen: K.logoScreen(), glowA: 0.9 }) });
function shout(ctx, str, lt, o = {}) {
  const k = clamp(lt / 0.25), s = E.snap(k); const a = 1 - clamp((lt - (o.hold ?? 1.0)) / 0.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x ?? W / 2, o.y ?? 300); ctx.rotate(o.rot ?? -0.06); ctx.scale(s, s);
  text(ctx, str, 8, 10, { size: o.size || 150, font: 'BG800', color: '#0b1222' }); text(ctx, str, 0, 0, { size: o.size || 150, font: 'BG800', color: o.col || '#ffffff', stroke: o.stroke || '#0e7490', lw: 18 }); ctx.restore();
}
const lightsOf = (list) => list;

// S37 — time-lapse: day falls to night on the empty rooftop; the hero alone sits on the ledge; one firework
add(120.00, 'night-falls', (ctx, lt, T, len) => {
  const k = clamp(lt / len), tod = lerp(0.62, 0.97, E.inOut(k));
  ctx.save(); cam(ctx, { x: 760, y: 560, z: 1.0, t: T });
  B.sky(ctx, -400, -400, W + 800, H + 500, tod, T * 6, { cloudSpeed: 60 }); B.city(ctx, T, { y0: 860, tod, layers: 2, lights: clamp((tod - 0.75) * 4) });
  S.rooftop(ctx, T, { ly: 880, table: false, bunting: false, lightA: clamp((tod - 0.8) * 5) });
  actor(ctx, l => ({ x: 520, y: 842 + 110 * 1.2, s: 1.2, turn: 0.45, expr: 'serene', look: [0.7, -0.8], acc: { partyHat: true }, shadow: 0, legL: { x: 30, y: -40, z: 46, pitch: -0.35, kneeUp: 0.9 }, legR: { x: 56, y: -52, z: 54, pitch: -0.2, kneeUp: 0.9 }, armL: { x: -40, y: 86, hand: 'open' }, armR: { x: 46, y: 60, hand: 'open' } }), lt, { T: T - lt });
  ctx.restore();
});

// S38 — P1 "Kembang api…": wide, sitting on the ledge with a burning sparkler, sky breaking into colour
add(121.96, 'P1-sparkler', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1.0, 1.06, clamp(lt / len)), t: T });
  K.nightSky(ctx, -200, -200, W + 400, H + 400, { moon: [1700, 150] });
  S.fireworks(ctx, T, [[121.9, 520, 270, 200, '#ff5fa2', 3], [122.4, 1190, 210, 240, '#ffd54a', 7], [123.0, 1640, 360, 160, '#5fe3ff', 11], [123.5, 880, 420, 90, '#b18cff', 5]]);
  K.skyline(ctx, 760); K.rooftop(ctx, W, H, { ledgeY: 880 });
  const pose = l => ({ x: 520, y: 842 + 110 * 1.35, s: 1.35, turn: 0.45, expr: 'awe', look: [0.7, -1], headTilt: -0.1 + Math.sin(l * 0.8) * 0.03, acc: { partyHat: true }, shadow: 0,
    legL: { x: 30, y: -40 + Math.sin(l * 2.2) * 4, z: 46, pitch: -0.35, kneeUp: 0.9 }, legR: { x: 56, y: -52 + Math.sin(l * 2.2 + 1.5) * 4, z: 54, pitch: -0.2, kneeUp: 0.9 }, armL: { x: -40, y: 86, hand: 'open' },
    armR: { x: 46 + Math.sin(l * 3) * 6, y: -14 + Math.cos(l * 3) * 6, hand: 'hold', handRot: -2.1 }, hold: { R: K.heldSparkler(1, T - lt + l, 0.75) } });
  K.lit(ctx, W, H, c => actor(c, pose, lt, { T: T - lt }), [{ fill: '#0b1030', a: 0.16 }, { r: [520, 270, 1000], color: '#ff5fa2', a: 0.3 + 0.1 * beat(T).pulse }, { r: [1190, 210, 1100], color: '#ffd54a', a: 0.32 }, { r: [600, 580, 320], color: '#ffd27a', a: 0.35 }]);
  ctx.restore();
});

// S39 — P2 "…hanya sesaat": MCU low angle, awe softening into a wistful smile; the sparkler sputters
add(124.20, 'P2-wistful', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 900, y: 520, z: lerp(1.0, 1.12, E.inOut(k)), t: T });
  K.nightSky(ctx, -200, -200, W + 400, H + 400, { stars: 60 });
  for (const [x, y, r, c, a] of [[300, 260, 260, '#ff5fa2', 0.45], [1500, 220, 300, '#ffd54a', 0.4], [1720, 620, 220, '#5fe3ff', 0.35], [180, 760, 200, '#b18cff', 0.3]]) glow(ctx, x, y, r, c, a * (1 - k * 0.5));
  S.fireworks(ctx, T, [[123.9, 1500, 160, 260, '#ffd54a', 9], [124.6, 330, 210, 220, '#ff5fa2', 4]]);
  const face = L.mixPose({ expr: 'awe' }, { expr: 'wistful' }, E.inOut(prog(lt, 0.3, 1.4))).face;
  K.lit(ctx, W, H, c => actor(c, l => ({ x: 900, y: 440 + K.HEAD_Y * 3.0, s: 3.0, turn: 0.28, face, look: [0.45, -1], headTilt: -0.1, acc: { partyHat: true }, armR: { x: 40, y: 10, hand: 'hold', handRot: -1.95 }, armL: { x: -16, y: 96 }, hold: { R: K.heldSparkler(lerp(0.6, 0.15, k), T - lt + l, 0.55) } }), lt, { T: T - lt }),
    [{ fill: '#0b1030', a: 0.14 }, { lin: [0, 0, 900, 700], color: '#ff5fa2', a: 0.36 * (1 - k * 0.5) }, { lin: [W, 0, 1000, 700], color: '#ffd54a', a: 0.32 * (1 - k * 0.6) }, { lin: [W, 500, 1250, 500], color: '#5fe3ff', a: 0.4 }]);
  ctx.restore();
});

// S40 — P3 insert: the sparkler dies in the fist; last sparks fall; smoke rises; gold drains to blue
add(125.80, 'P3-burnt', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, k), t: T });
  const P3 = require('../src/bridge').PANELS[2]; P3.draw(ctx);
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - E.out(clamp(lt / 0.6)); glow(ctx, 1250, 380, 400, '#ffd27a', 0.7); ctx.restore();
  for (let i = 0; i < 4; i++) { const ph = (lt * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.35 * (1 - ph); ctx.beginPath(); ctx.moveTo(1240, 360 - ph * 200); ctx.bezierCurveTo(1280 + i * 10, 300 - ph * 260, 1200, 240 - ph * 280, 1250 + Math.sin(T + i) * 30, 160 - ph * 300); fs(ctx, null, '#c9cfe0', 8 - i); ctx.restore(); }
  grade(ctx, '#0a1840', 0.25 * k, 'source-over');
});

// S41 — P4 "tapi kepercayaan": takes the party hat off, bittersweet smile, one tear
add(127.00, 'P4-hat-off', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 860, y: 540, z: lerp(1.04, 1.0, clamp(lt / len)), t: T });
  K.nightSky(ctx, -200, -200, W + 400, H + 400, { moon: [300, 170], stars: 70, bot: '#272a55' });
  K.burst(ctx, 1300, 240, 260, '#ff5fa2', 0.97, 6); K.burst(ctx, 700, 160, 200, '#ffd54a', 0.99, 2);
  const off = prog(lt, 0.2, 0.9, 'inOut');
  K.lit(ctx, W, H, c => actor(c, l => PK(l, [[0, { x: 800, y: 450 + K.HEAD_Y * 3.0, s: 3.0, turn: -0.22, expr: 'wistful', look: [-0.25, 0.25], headTilt: 0.1, acc: { partyHat: true }, armL: { x: -16, y: 96 }, armR: { x: 40, y: -150, hand: 'hold' } }],
    [0.9, { acc: { partyHat: false }, armR: { x: 60, y: 30, hand: 'hold' }, hold: { R: (g, x, y) => { g.save(); g.translate(x, y - 10); g.rotate(0.8); g.beginPath(); g.moveTo(-40, 0); g.lineTo(0, -116); g.lineTo(40, 0); g.closePath(); fs(g, '#06b6d4', '#3a2a40', 5); g.restore(); } } }],
    [1.3, { expr: 'tearSmile', fx: { tear: 0.62, tearSide: 1 } }]]), lt, { T: T - lt }),
    [{ fill: '#0b1838', a: 0.18 }, { lin: [0, 300, 900, 500], color: '#8fb6ff', a: 0.42 }, { lin: [W, 300, 1000, 400], color: '#ff7ab8', a: 0.22 }]);
  ctx.restore();
  grade(ctx, '#0a1840', 0.12, 'source-over');
});

// S42 — P5 "…harus terjaga": cupping a heart-shaped flame against the wind; warm key from below
add(129.00, 'P5-trust', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 560, z: lerp(1.0, 1.1, E.inOut(clamp(lt / len))), t: T });
  K.nightSky(ctx, -200, -200, W + 400, H + 400, { stars: 50, bot: '#22264f' }); K.skyline(ctx, 820); K.rooftop(ctx, W, H, { ledgeY: 960, lightA: 0.35 });
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 14; i++) { const y = 150 + i * 62, x = ((i * 173 - T * 600) % W + W) % W; line(ctx, x, y, x - 260, y + 18, '#c7d2fe', 3); } ctx.restore();
  const pose = { x: 960, y: 330 + K.HEAD_Y * 2.5, s: 2.5, turn: 0, expr: 'sincere', look: [0, 0.65], headTilt: 0.06, swingAdd: -0.35, armL: { x: 58, y: 62, hand: 'cup' }, armR: { x: -58, y: 62, hand: 'cup' } };
  const h = require('../src/bridge').handsOf(pose); const fx = (h.L.x + h.R.x) / 2, fy = Math.min(h.L.y, h.R.y) - 40; const grow = E.back(prog(lt, 0.1, 0.8));
  K.lit(ctx, W, H, c => { actor(c, l => pose, lt, { T: T - lt }); if (grow > 0) K.heartFlame(c, fx, fy, 1.35 * grow, T); }, [{ fill: '#0b1030', a: 0.12 }, { r: [fx, fy - 40, 620], color: '#ffb44a', a: 0.26 * grow }, { lin: [0, 0, 700, 400], color: '#7aa2ff', a: 0.22 }]);
  if (grow > 0) K.heartFlame(ctx, fx, fy, 1.35 * grow, T);
  ctx.restore();
});

// S43 — P6 "Waktu terus berjalan": the sky clock spins; the crowd rushes past in a smear; calendar pages fly; he startles
add(131.40, 'P6-clock', (ctx, lt, T, len) => {
  ctx.save(); shake(ctx, T, 0.3); cam(ctx, { x: 960, y: 560, z: lerp(1.0, 1.08, clamp(lt / len)), r: -0.03, t: T });
  K.nightSky(ctx, -200, -200, W + 400, H + 400, { stars: 80, top: '#04131c', mid: '#0b2a3a', bot: '#123d4f' });
  K.skyClock(ctx, 960, 330, 290, { min: 0.083 + lt * 0.5, hour: 0.003 + lt * 0.04 });
  K.skyline(ctx, 820, { lights: 0.6 }); ctx.fillStyle = '#0a1420'; ctx.fillRect(-200, 960, W + 400, 300);
  for (let i = 0; i < 6; i++) { const ph = (lt * 0.7 + i / 6) % 1; K.calendarPage(ctx, lerp(-150, 2100, ph), 180 + i * 120 + Math.sin(ph * 9) * 40, 0.8, ph * 8, (i * 4) % 28 + 1); }
  K.lit(ctx, W, H, c => actor(c, l => PK(l, [[0, { x: 960, y: 1010, s: 1.6, turn: 0.1, expr: 'realize', look: [0, 0.2], armL: { x: -30, y: 70, hand: 'fist' }, armR: { x: 30, y: 70, hand: 'fist' } }], [0.5, { expr: 'urgent', look: [0, -1], headTilt: -0.08, fx: { sweat: 1 }, swingAdd: 0.9 }, 'snap']]), lt, { T: T - lt }), [{ fill: '#04131c', a: 0.3 }, { r: [960, 330, 820], color: '#7ff0ff', a: 0.45 }]);
  // crowd rushing past (named crowd extras smeared)
  ctx.save(); ctx.beginPath(); ctx.rect(-200, 0, 840, H); ctx.rect(1280, 0, 900, H); ctx.clip();
  for (let i = 0; i < 7; i++) { const x = ((i * 330 + lt * 1400) % 2600) - 340; for (let s = 5; s >= 0; s--) { ctx.save(); ctx.globalAlpha = s ? 0.12 : 0.95; actor(ctx, l => Object.assign({ cast: CR[i + 2], x: x - s * 36, y: 1180, s: 1.3, turn: 1.3, expr: 'focused' }, C.runCycle(l * 900 + i * 50, { speed: 0.7 })), lt, { T: T - lt, seed: i }); ctx.restore(); } }
  ctx.restore();
  grade(ctx, '#06313f', 0.18, 'source-over');
});

// S44 — P7 "kesempatan tidak…": ECU on the eyes, letterbox; fire in the eyes (one-beat hold)
add(133.30, 'P7-eyes', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1.0, 1.1, E.in(clamp(lt / len))), t: T });
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#071827'); g.addColorStop(1, '#2a1406'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const face = L.mixPose({ expr: 'determined' }, { expr: 'fiery' }, prog(lt, 0.1, 0.5, 'snap')).face;
  K.lit(ctx, W, H, c => C.drawHeadAt(c, 960, 540 - 16 * 6.4 + 30, 6.4, -0.03, { face, expr: 'fiery', t: T, blink: false, swing: 0.3 + Math.sin(T * 6) * 0.05 }), [{ fill: '#0b0d1a', a: 0.25 }, { lin: [W, H, 900, 300], color: '#ff9a3c', a: 0.45 + 0.15 * Math.sin(T * 12) }, { lin: [0, 200, 700, 400], color: '#3fe0ff', a: 0.45 }]);
  ctx.restore();
  letterbox(ctx, 1, 140);
});

// S45 — P8 "…menunggu": the sprint to the closing door of light (dutch angle, tracking); friends catch up and run alongside
add(134.66, 'P8-run', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: 540, z: 1.12, r: -0.1, t: T, hand: 0.8 });
  K.nightSky(ctx, -300, -300, W + 600, H + 600, { stars: 90 });
  if (lt < 1.2) K.shootingStar(ctx, lerp(1500, 900, lt / 1.2), lerp(120, 260, lt / 1.2), 520, -2.75);
  ctx.save(); ctx.translate(-(lt * 200) % 400, 0); K.skyline(ctx, 780); ctx.restore(); ctx.fillStyle = '#121a33'; ctx.fillRect(-300, 900, W + 600, 500);
  const doorX = lerp(1900, 1500, E.out(k)); K.lightDoor(ctx, doorX, 900, 230 + k * 120, 420 + k * 220, lerp(0.42, 0.15, k));
  B.hSpeed(ctx, T, { a: 0.35, dir: 1, n: 26 });
  const runners = [['chibi', 760, 0, 1.6], ['sari', 420, 1.0, 1.35], ['budi', 220, 1.5, 1.4], ['nara', 560, 1.9, 1.3], ['dimas', 80, 2.3, 1.3]];
  runners.slice(1).forEach(([kk, x, d, s], i) => { if (lt < d) return; const enter = E.out(prog(lt, d, d + 0.8)); actor(ctx, l => Object.assign({ cast: kk, x: lerp(-200, x, enter), y: 950 + i * 12, s, turn: 0.8, expr: 'determined', swingAdd: 0.6 }, C.runCycle(l * 900 + i * 60, { speed: 0.9 })), lt, { T: T - lt, seed: i, lag: 0.05 }); });
  K.lit(ctx, W, H, c => actor(c, l => Object.assign({ x: 760, y: 930, s: 1.6, turn: 0.8, expr: lt < 1.5 ? 'fierce' : 'determined', swingAdd: 0.8 }, C.runCycle(l * 900, { speed: 0.9 }), lt < 1.4 ? { armR: { x: 118, y: -36, hand: 'reach', z: 30 } } : {}), lt, { T: T - lt, lag: 0.05 }),
    [{ fill: '#0b1030', a: 0.22 }, { lin: [W, 500, 900, 500], color: '#ffcf6b', a: 0.6 }, { lin: [0, 300, 700, 500], color: '#3fe0ff', a: 0.35 }]);
  ctx.restore();
  letterbox(ctx, 1 - prog(lt, len - 0.6, len), 90);
  flash(ctx, len - lt, 0.45, 1, '#fff6d6');
});

// S46 — "Boosteryuk!" chorus 2 opens: burst through the door into the morning; the whole crowd jumps
add(138.58, 'through-door', (ctx, lt, T, len) => {
  ctx.save(); shake(ctx, T, 1 - prog(lt, 0, 0.6)); cam(ctx, { x: 960, y: 560, z: lerp(1.3, 1.0, E.out(clamp(lt / 0.8))), t: T, kick: beat(T).pulse });
  S.dawn(ctx, T, { tod: 0.3, y0: 900 }); ctx.fillStyle = '#64748b'; ctx.fillRect(-400, 900, W + 800, 500);
  S.crowdBack(ctx, T, { y0: 1100, n: 24, sc: 1.0, col: '#1e293b', lights: 0 });
  actor(ctx, l => { const j = Math.sin(clamp(l / 0.9) * Math.PI); return { x: 960, y: 1040, s: 1.3, expr: 'euphoria', jump: j * 120, armR: { x: 34, y: -110, hand: 'flat' }, armL: C.GEST.pump(-1), hold: logoPhone(), legL: { x: -30, y: -j * 26, pitch: -0.4 }, legR: { x: 34, y: -j * 6 } }; }, lt, { T: T - lt });
  ctx.restore();
  shout(ctx, 'BOOSTERYUK!', lt, { y: 220 });
  particles(ctx, lt, { kind: 'confetti', n: 90, speed: 260, dir: 1, size: 10, a: 0.95, cols: ['#22d3ee', '#fff', '#facc15', '#f472b6'], seed: 46 });
  flash(ctx, lt, 0.4, 1, '#fff6d6');
});

// S47 — "Awali tahun baru…" crowd street dance by day; hero leads; NPCs everywhere (depth layers)
add(140.18, 'street-dance', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: lerp(1060, 860, E.inOut(k)), y: 560, z: lerp(1.0, 1.1, k), t: T, kick: beat(T).down });
  S.dawn(ctx, T, { tod: 0.36, y0: 880 });
  ctx.fillStyle = '#64748b'; ctx.fillRect(-400, 880, W + 800, 500);
  const back = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [CR[i], 120 + i * 240, 930, 0.72]);
  back.forEach(([kk, x, y, s], i) => actor(ctx, l => Object.assign({ cast: kk, x, y, s, expr: 'joy' }, dance(['bounce', 'clap', 'pump', 'wave2'][i % 4], T - lt + l, { off: (i % 3) * 0.05 })), lt, { T: T - lt, seed: i }));
  const mid = [['nara', 420], ['sari', 680], ['budi', 1240], ['dimas', 1500], ['joko', 180], ['rina', 1740]];
  mid.forEach(([kk, x], i) => actor(ctx, l => Object.assign({ cast: kk, x, y: 1010, s: 0.95, expr: 'joy' }, dance(lt < 2.2 ? 'step' : 'jump', T - lt + l, { x, off: i * 0.03 })), lt, { T: T - lt, seed: i + 20 }));
  actor(ctx, l => Object.assign({ x: 960, y: 1040, s: 1.1, expr: 'euphoria' }, dance(lt < 2.2 ? 'step' : 'jump', T - lt + l, { x: 960 })), lt, { T: T - lt });
  [['kid1', 820], ['kid2', 1100]].forEach(([kk, x], i) => actor(ctx, l => Object.assign({ cast: kk, x, y: 1100, s: 0.7, expr: 'laugh' }, dance('jump', T - lt + l, { off: 0.1 + i * 0.05 })), lt, { T: T - lt, seed: i + 40 }));
  ctx.restore();
  lightLeak(ctx, T, '#ffb347', 0.2);
  particles(ctx, T, { kind: 'confetti', n: 50, speed: 140, dir: 1, size: 9, a: 0.85, cols: ['#f472b6', '#facc15', '#22d3ee', '#fff', '#4ade80'], seed: 47 });
});

// S48 — "Boosteryuk!" (chorus 2, 2nd): whip to the group shout
add(144.60, 'shout-group', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 520, z: lerp(1.15, 1.0, E.out(clamp(lt / 0.5))), t: T });
  S.dawn(ctx, T, { tod: 0.36, y0: 780 });
  FR.forEach(([kk, i], n) => actor(ctx, l => ({ cast: kk, x: 960 + i * 300, y: 1260 - Math.abs(i) * 30, s: 1.7 - Math.abs(i) * 0.12, turn: -i * 0.15, expr: 'euphoria', talk: 1, armR: i >= 0 ? { x: 40, y: -120, hand: kk === 'chibi' ? 'flat' : 'fist' } : { x: 30, y: 30, hand: 'fist' }, armL: i <= 0 ? { x: -40, y: -120, hand: 'fist' } : { x: -30, y: 30, hand: 'fist' }, hold: kk === 'chibi' ? logoPhone() : {} }), lt, { T: T - lt, seed: n }));
  ctx.restore();
  shout(ctx, 'BOOSTERYUK!', lt, { y: 200 });
}, { whipIn: 1 });

// S49 — "Tingkatkan performa akunmu": running together on a track; follower counters fly by
add(146.56, 'run-together', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 560, z: 1.0, r: -0.04, t: T, hand: 0.5 });
  S.dawn(ctx, T, { tod: 0.38, y0: 860 });
  ctx.fillStyle = '#b45309'; ctx.fillRect(-300, 900, W + 600, 300); ctx.save(); ctx.translate(-((lt * 900) % 300), 0); for (let x = -300; x < W + 600; x += 300) line(ctx, x, 900, x - 120, 1200, rgba('#ffffff', 0.5), 6); ctx.restore();
  for (let i = 0; i < 5; i++) { const ph = (lt * 0.6 + i / 5) % 1; const x = lerp(2100, -200, ph); ctx.save(); ctx.translate(x, 200 + (i % 3) * 130); rr(ctx, -110, -40, 220, 80, 20); fs(ctx, '#0b1222', '#22d3ee', 4); ICON[['user', 'heart', 'eye', 'play', 'star'][i]](ctx, -60, 0, 36, '#22d3ee'); text(ctx, '+' + U.fmt(1000 * (i + 1) * (1 + Math.floor(lt * 3))), 30, 0, { size: 30, font: 'BG800', color: '#fff' }); ctx.restore(); }
  FR.forEach(([kk, i], n) => actor(ctx, l => Object.assign({ cast: kk, x: 1180 - n * 190, y: 960 + (n % 2) * 40, s: 1.05, turn: 1.25, expr: 'determined', swingAdd: 0.6 }, C.runCycle(l * 1000 + n * 70, { speed: 0.85 })), lt, { T: T - lt, seed: n, lag: 0.05 }));
  ctx.restore();
});

// S50 — "Proses tercepat bergaransi hasil pasti": high fives down the line; the BERGARANSI stamp
add(149.00, 'high-five', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: lerp(500, 1400, E.inOut(clamp(lt / len))), y: 560, z: 1.15, t: T });
  S.dawn(ctx, T, { tod: 0.4, y0: 880 }); ctx.fillStyle = '#64748b'; ctx.fillRect(-400, 880, W + 1000, 500);
  const line5 = [['joko', 300], ['rina', 640], ['nara', 980], ['dimas', 1320], ['kid1', 1600]];
  line5.forEach(([kk, x], i) => { const tHit = 0.35 + i * 0.75; const k2 = prog(lt, tHit - 0.25, tHit, 'snap') * (1 - prog(lt, tHit + 0.2, tHit + 0.6));
    actor(ctx, l => ({ cast: kk, x, y: 1000, s: kk === 'kid1' ? 0.7 : 1.0, turn: -0.6, expr: lt > tHit ? 'joy' : 'happy', armL: { x: lerp(-18, -60, k2), y: lerp(96, -110, k2), hand: 'open' } }), lt, { T: T - lt, seed: i });
    if (Math.abs(lt - tHit) < 0.12) { sparkle(ctx, x - 70, 660, 50, '#fde68a'); } });
  const hx = lerp(150, 1500, clamp((lt - 0.1) / 3.4));
  actor(ctx, l => Object.assign({ x: hx, y: 1010, s: 1.05, turn: 0.9, expr: 'grin' }, C.walkPose(l * 400, { step: 60 }), { armR: { x: 70, y: -110, hand: 'open' } }), lt, { T: T - lt });
  ctx.restore();
  if (lt > 2.6) U.stamp(ctx, 960, 300, 'HASIL PASTI', E.snap(prog(lt, 2.6, 2.9)), { col: '#22c55e' });
});

// S51 — instrumental: phones of the crowd light up with notifications (wide, warm)
add(152.86, 'phones-up', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: lerp(620, 540, clamp(lt / len)), z: 1.05, t: T });
  S.dawn(ctx, T, { tod: 0.45, y0: 860 });
  S.crowdBack(ctx, T, { y0: 1000, n: 22, sc: 0.9, col: '#334155', lights: 0 });
  [0, 1, 2, 3, 4, 5].forEach(i => { const x = 200 + i * 300; actor(ctx, l => ({ cast: CR[i + 10], x, y: 1180, s: 1.2, back: true, armR: { x: 30, y: -120, hand: 'flat' }, hold: { R: (c, hx, hy) => { U.phone(c, hx, hy - 40, 50, 92, 0.05, { screen: K.logoScreen(), glowA: 0.8 }); } } }), lt, { T: T - lt, seed: i }); });
  ctx.restore();
});

// S52 — "Menuju jenjang yang lebih tinggi": climbing the glowing stairs with the friends (diagonal tracking)
add(155.26, 'stairs', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: 960, y: 540, z: 1.0, r: -0.04, t: T });
  S.stairs(ctx, T, { k });
  FR.forEach(([kk, i], n) => { const x = 900 - n * 150; const st = Math.floor((x + k * 1280) / 160), y = 980 - st * 90 + k * 720;
    actor(ctx, l => Object.assign({ cast: kk, x, y, s: 0.95, turn: 1.1, expr: 'determined' }, C.walkPose(l * 330 + n * 40, { step: 60 }), { lean: 0.15 }), lt, { T: T - lt, seed: n }); });
  ctx.restore();
  shout(ctx, 'BOOSTERYUK!', lt - 2.35, { y: 220, size: 120 });
});

// S53 — "Selalu menjadi pilihan": reaching the top; everyone holds up the Boosteryuk phone screen
add(158.90, 'pilihan', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 560, z: lerp(1.2, 1.0, E.out(clamp(lt / len))), t: T });
  S.towerTop(ctx, T, { tod: 0.26 });
  FR.forEach(([kk, i], n) => actor(ctx, l => PK(l, [[0, { cast: kk, x: 960 + i * 260, y: 1000, s: 1.05, expr: 'happy' }], [1.6 + n * 0.12, { armR: { x: 40, y: -120, hand: 'flat' }, hold: logoPhone(54), expr: 'grin' }, 'snap']]), lt, { T: T - lt, seed: n }));
  ctx.restore();
  lightLeak(ctx, T, '#ff9a3c', 0.35);
});

// S54 — "Saatnya bertumbuh dengan arah yang jelas bersama": tower top at sunrise, the hero points at the horizon; friends join
add(163.20, 'horizon', (ctx, lt, T, len) => {
  const k = clamp(lt / len);
  ctx.save(); cam(ctx, { x: lerp(900, 1100, E.inOut(k)), y: lerp(600, 520, k), z: lerp(1.3, 1.0, E.inOut(k)), t: T });
  S.towerTop(ctx, T, { tod: lerp(0.27, 0.31, k) });
  actor(ctx, l => PK(l, [[0, { x: 900, y: 1000, s: 1.2, turn: 0.4, expr: 'determined', armR: { x: 30, y: 60, hand: 'fist' } }], [0.6, { armR: { x: 116, y: -50, hand: 'point' }, armL: { x: -22, y: 90, hand: 'fist' }, legL: { x: -34, y: 0 }, legR: { x: 36, y: 0 } }, 'snap']]), lt, { T: T - lt });
  [['sari', 680, 1.6], ['budi', 1140, 2.2], ['nara', 500, 2.8], ['dimas', 1320, 3.4]].forEach(([kk, x, d], i) => { if (lt < d) return;
    actor(ctx, l => PK(l, [[d, { cast: kk, x: x + (x < 900 ? -300 : 300), y: 1000, s: 1.1, turn: x < 900 ? 1.2 : -1.2, expr: 'happy' }], [d + 0.8, { x, turn: 0.4 }, 'out'], [d + 1.2, { armR: { x: 100, y: -40, hand: 'point' }, expr: 'determined' }, 'snap']]), lt, { T: T - lt, seed: i }); });
  ctx.restore();
  lightLeak(ctx, T, '#ff9a3c', 0.4);
  grade(ctx, '#ff9a3c', 0.12);
});

// S55–S58 — finale: four "Boosteryuk!" hits, each a different big group pose; fireworks + confetti in the morning sky
const FINALE = [[169.20, 'finale-1', 'jump'], [173.00, 'finale-2', 'pump'], [176.60, 'finale-3', 'wave2'], [180.00, 'finale-4', 'jump']];
FINALE.forEach(([at, name, move], fi) => add(at, name, (ctx, lt, T, len) => {
  const angles = [{ z: 1.0, r: 0, y: 560 }, { z: 1.25, r: 0.05, y: 520 }, { z: 0.95, r: -0.04, y: 600 }, { z: 1.1, r: 0, y: 560 }][fi];
  ctx.save(); cam(ctx, { x: 960, y: angles.y, z: angles.z + 0.04 * Math.sin(lt), r: angles.r, t: T, kick: beat(T).down, hand: 0.4 });
  S.dawn(ctx, T, { tod: 0.3 + fi * 0.03, y0: 880 }); S.fireworks(ctx, T, S.fwOnBeats(at - 0.6, at + 4, { p: 0.7, seed: 50 + fi, R: 160 }), { smoke: false }); ctx.fillStyle = '#475569'; ctx.fillRect(-400, 880, W + 800, 500);
  S.crowdBack(ctx, T, { y0: 960, n: 24, sc: 0.8, col: '#334155', lights: 0, bob: 1.5 });
  const all = [['kid1', 360, 0.7], ['joko', 520, 0.95], ['nara', 680, 1], ['sari', 820, 1], ['chibi', 960, 1.1], ['budi', 1100, 1], ['dimas', 1240, 1], ['rina', 1400, 0.95], ['kid2', 1560, 0.7]];
  all.forEach(([kk, x, s], i) => actor(ctx, l => Object.assign({ cast: kk, x, y: 1020, s, expr: kk === 'chibi' ? 'euphoria' : 'joy', turn: (960 - x) / 2400 }, dance(move, T - lt + l, { off: Math.abs(i - 4) * 0.03 }), kk === 'chibi' && fi === 3 ? { hold: logoPhone(), armR: { x: 34, y: -110, hand: 'flat' } } : {}), lt, { T: T - lt, seed: i }));
  ctx.restore();
  const hitT = [171.38, 174.80, 178.22, 181.70][fi]; shout(ctx, 'BOOSTERYUK!', T - hitT, { y: 210, size: 130 + fi * 10, rot: [-0.06, 0.05, -0.04, 0][fi] });
  particles(ctx, T, { kind: 'confetti', n: 60, speed: 150, dir: 1, size: 9, a: 0.9, cols: ['#f472b6', '#facc15', '#22d3ee', '#fff', '#4ade80'], seed: 55 + fi });
  flash(ctx, T - hitT, 0.25, 0.6);
}, { whipIn: fi % 2 ? -1 : 1 }));

// S59 — end card: logo, title, the group waving small at the bottom; fade to black with the last note
add(183.00, 'end-card', (ctx, lt, T, len) => {
  ctx.save(); cam(ctx, { x: 960, y: 540, z: lerp(1.05, 1.0, E.out(clamp(lt / 1.5))), t: T });
  S.digital(ctx, T, { pulse: 0.3 });
  S.fireworks(ctx, T, [[183.2, 400, 260, 160, '#f472b6', 1], [183.6, 1520, 240, 170, '#facc15', 2], [184.2, 960, 160, 190, '#22d3ee', 3]]);
  const a = prog(lt, 0.1, 0.7, 'out'); ctx.save(); ctx.globalAlpha = a; U.mark(ctx, 960, 340, 260 * (0.9 + 0.1 * E.back(clamp(lt / 0.7))));
  text(ctx, 'Selamat Tahun Baru 2027', 960, 560, { size: 76, font: 'BG800', color: '#fff', stroke: '#0b1222', lw: 12 });
  text(ctx, 'Awali tahun baru dengan semangat baru bersama Boosteryuk', 960, 640, { size: 32, font: 'PJS700', color: '#a5f3fc' }); ctx.restore();
  FR.forEach(([kk, i], n) => actor(ctx, l => Object.assign({ cast: kk, x: 960 + i * 150, y: 1040, s: 0.62, expr: 'happy' }, { armR: C.GEST.wave(l + n * 0.2, 1) }), lt, { T: T - lt, seed: n }));
  ctx.restore();
  fadeOut(ctx, lt, len, 0.9);
});

module.exports = SHOTS;
