'use strict';
// Animation library for the "Semangat Tahun Baru" music video.
// - beat clock for THIS song (136 BPM) + per-frame loudness
// - pose keyframing with blended expressions (pose-to-pose with slow-in/out and overshoot)
// - beat-synced dance moves, idle life (breath, weight shift, blinks), follow-through via a lagged pose
// - camera (dolly/zoom/roll + handheld noise), grading, transitions
const path = require('path');
const K = require('../src/kit');
const { En, C } = K;
const { W, H, clamp, lerp, E, rgba, glow, mulberry32, noise } = En;
require('./cast');
const { ACC } = require('./cast');
const BEATS = require('../analysis/beats.json');
const RMS = require('../analysis/rms30.json').rms30;
const FPS = 30;
const BT = BEATS.beats, SPB = 60 / BEATS.tempo;
const DOWN0 = 18; // beat index of "Selamat tahun baruuu!" (11.36 s) = a downbeat

// ---------- music clock ----------
function beat(t) {
  let i;
  if (t < BT[0]) i = Math.floor((t - BT[0]) / SPB); else { let lo = 0, hi = BT.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BT[m] <= t) lo = m; else hi = m - 1; } i = lo; }
  const t0 = i >= 0 && i < BT.length ? BT[i] : BT[0] + i * SPB, t1 = i + 1 < BT.length && i + 1 >= 0 ? BT[i + 1] : t0 + SPB;
  const ph = clamp((t - t0) / (t1 - t0 || SPB));
  const bar = ((i - DOWN0) % 4 + 4) % 4;
  return { i, ph, pulse: Math.exp(-ph * 6), bar, down: bar === 0 ? Math.exp(-ph * 5) : 0, sin: Math.sin(ph * Math.PI * 2), bounce: Math.abs(Math.sin(ph * Math.PI)) };
}
const rms = t => { const i = clamp(Math.round(t * FPS), 0, RMS.length - 1); return RMS[i]; };
function snap(t, tol = 0.12) { let best = t, d = tol; for (const b of BT) { const e = Math.abs(b - t); if (e < d) { d = e; best = b; } } return best; }

// ---------- pose keyframes ----------
const exprCache = {};
function exprE(name) { if (!exprCache[name]) exprCache[name] = C.resolve({ expr: name }).E; return exprCache[name]; }
function mixVal(a, b, k) {
  if (a === undefined) return b; if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixVal(v, b[i], k));
  if (a && b && typeof a === 'object' && typeof b === 'object' && typeof a !== 'function') { const r = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) r[key] = mixVal(a[key], b[key], k); return r; }
  return k < 0.5 ? a : b;
}
function mixPose(a, b, k) {
  const r = mixVal(Object.assign({}, a, { expr: undefined, face: undefined }), Object.assign({}, b, { expr: undefined, face: undefined }), k);
  const ea = a.face || (a.expr ? exprE(a.expr) : null), eb = b.face || (b.expr ? exprE(b.expr) : null);
  if (ea && eb && ea !== eb) { r.face = mixVal(ea, eb, k); r.face.eye = k < 0.5 ? ea.eye : eb.eye; } else if (ea || eb) r.face = ea || eb;
  if (a.hold || b.hold) r.hold = k < 0.5 ? (a.hold || b.hold) : (b.hold || a.hold);
  return r;
}
// keys: [[time, pose, ease='inOut'], ...]; each pose is merged onto the previous one so keys can be partial
function PK(t, keys) {
  const full = []; let acc = {};
  for (const [tk, p, e] of keys) { acc = C.merge(acc, p); full.push([tk, acc, e]); }
  if (t <= full[0][0]) return full[0][1];
  for (let i = 1; i < full.length; i++) {
    if (t <= full[i][0]) { const [t0, p0] = full[i - 1], [t1, p1, e] = full[i]; return mixPose(p0, p1, E[e || 'inOut'](clamp((t - t0) / (t1 - t0 || 1e-6)))); }
  }
  return full[full.length - 1][1];
}
// Overshoot ease for arm hits: fast in, slight overshoot, settle
E.snap = k => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
E.smooth = k => k * k * (3 - 2 * k);

// ---------- life: breathing, weight shift, look-around (applied to every actor) ----------
function life(t, seed = 0, amt = 1) {
  return { crouch: Math.sin(t * 2.1 + seed) * 2.2 * amt, headTilt: noise(t * 0.45 + seed * 7) * 0.05 * amt, lean: noise(t * 0.3 + seed * 3) * 0.02 * amt, blinkOff: seed * 1.37 };
}

// ---------- dance vocabulary (beat-synced; returns partial poses) ----------
// Every move: anticipation on the off-beat, hit on the beat (snap ease), follow-through handled by the lagged pose.
function dance(name, t, o = {}) {
  const b = beat(t + (o.off || 0)); const hit = E.snap(clamp(b.ph * 3)); const alt = b.i % 2 ? 1 : -1; const d = o.amt ?? 1;
  const bob = -Math.abs(Math.sin(b.ph * Math.PI)) * 10 * d; // up on the "and", down on the beat
  switch (name) {
    case 'bounce': return { crouch: 8 * d * (1 - Math.sin(b.ph * Math.PI)), jump: 0, headTilt: alt * 0.06 * d, lean: alt * 0.03 * d,
      armL: { x: -34, y: 58 - 10 * b.pulse, hand: 'fist' }, armR: { x: 34, y: 58 - 10 * b.pulse, hand: 'fist' } };
    case 'pump': { const up = b.bar % 2 === 0; return { crouch: 10 * b.pulse * d, headTilt: -0.05 * b.pulse, armR: up ? { x: 30 + 6 * hit, y: lerp(-40, -120, hit), hand: 'fist' } : { x: 36, y: 40, hand: 'fist' }, armL: { x: -36, y: 46, hand: 'fist' }, expr: o.expr || 'excited' }; }
    case 'wave2': return { crouch: 6 * b.pulse * d, armL: { x: -60 + alt * 16 * Math.sin(b.ph * Math.PI), y: -104, hand: 'open' }, armR: { x: 60 + alt * 16 * Math.sin(b.ph * Math.PI), y: -104, hand: 'open' }, lean: alt * 0.06 * Math.sin(b.ph * Math.PI), headTilt: alt * 0.08 };
    case 'clap': { const c = b.ph < 0.18 ? 1 - b.ph / 0.18 : clamp((b.ph - 0.6) / 0.4); return { crouch: 6 * b.pulse, armL: { x: lerp(-40, -8, c), y: lerp(10, -10, c), hand: 'open' }, armR: { x: lerp(40, 8, c), y: lerp(10, -10, c), hand: 'open' }, headTilt: alt * 0.04 }; }
    case 'sway': { const s = Math.sin((t + (o.off || 0)) / SPB * Math.PI / 2); return { lean: s * 0.08 * d, headTilt: s * 0.1 * d, crouch: 4 + 3 * Math.cos(s), armL: { x: -50 - s * 10, y: -20, hand: 'open' }, armR: { x: 50 - s * 10, y: -20, hand: 'open' } }; }
    case 'step': { // side step with arm swing (4-beat pattern)
      const s = [0, 1, 0, -1][b.bar] * (1 - E.inOut(1 - b.ph)) + [1, 0, -1, 0][b.bar] * E.inOut(1 - b.ph);
      return { x: (o.x || 0) + s * 26 * d, crouch: 7 * b.pulse, lean: -s * 0.05, legL: { x: -27 + s * 4, y: s < 0 ? -12 * Math.sin(b.ph * Math.PI) : 0 }, legR: { x: 27 + s * 4, y: s > 0 ? -12 * Math.sin(b.ph * Math.PI) : 0 },
        armL: { x: -36 - s * 14, y: 30 - 20 * b.pulse, hand: 'fist' }, armR: { x: 36 - s * 14, y: 30 - 20 * b.pulse, hand: 'fist' }, headTilt: s * 0.07 };
    }
    case 'jump': { // jump every 2 beats: crouch (anticipation) -> launch -> land squash
      const ph2 = (((b.i - DOWN0) % 2 + 2) % 2 + b.ph) / 2; const air = ph2 > 0.15 && ph2 < 0.75 ? Math.sin((ph2 - 0.15) / 0.6 * Math.PI) : 0;
      const sq = ph2 < 0.15 ? Math.sin(ph2 / 0.15 * Math.PI) : ph2 > 0.75 ? Math.sin((ph2 - 0.75) / 0.25 * Math.PI) : 0;
      return { jump: air * 70 * d, crouch: sq * 16, squash: sq * 0.08 - air * 0.04, armL: { x: -44 - air * 10, y: lerp(40, -120, air), hand: air > 0.4 ? 'open' : 'fist' }, armR: { x: 44 + air * 10, y: lerp(40, -120, air), hand: air > 0.4 ? 'open' : 'fist' },
        legL: { x: -24, y: -air * 18 }, legR: { x: 24, y: -air * 10 }, expr: o.expr || 'euphoria' };
    }
    case 'nod': return { headTilt: 0.1 * b.pulse * d, crouch: 4 * b.pulse };
    default: return {};
  }
}

// ---------- actors ----------
// draw(ctx, fn, lt, o): fn(lt) -> pose; adds idle life + NPC accessories, draws with a 0.07 s lagged pose for follow-through
function actor(ctx, fn, lt, o = {}) {
  const mk = l => { const p = fn(l); const cast = p.cast || 'chibi'; const L = life(l, o.seed ?? (cast.length * 1.3), p.life ?? 1);
    const q = Object.assign({}, p); q.crouch = (p.crouch || 0) + L.crouch; q.headTilt = (p.headTilt || 0) + L.headTilt; q.lean = (p.lean || 0) + L.lean; if (q.blinkOff === undefined) q.blinkOff = L.blinkOff;
    if (ACC[cast]) q.acc = Object.assign({}, ACC[cast], p.acc); q.t = (o.T ?? 0) + l; return q; };
  C.drawChar(ctx, mk(lt), mk(lt - (o.lag ?? 0.07)));
}

// ---------- camera ----------
// world-space camera: (x,y) is put at screen centre, zoom z, roll r; handheld adds organic noise
function cam(ctx, o = {}) {
  const { x = W / 2, y = H / 2, z = 1, r = 0, hand = 0, t = 0, kick = 0 } = o;
  const hx = noise(t * 0.9 + 3) * 12 * hand, hy = noise(t * 0.8 + 11) * 9 * hand, hr = noise(t * 0.6 + 5) * 0.006 * hand;
  const zz = z * (1 + kick * 0.035);
  ctx.translate(W / 2, H / 2); ctx.rotate(r + hr); ctx.scale(zz, zz); ctx.translate(-x + hx, -y + hy);
}
function shake(ctx, t, a) { if (a <= 0) return; ctx.translate(noise(t * 24) * 14 * a, noise(t * 21 + 9) * 12 * a); }

// ---------- grading / overlays ----------
function grade(ctx, col, a, mode = 'soft-light') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function flash(ctx, lt, dur = 0.25, a = 0.8, col = '#ffffff') { const k = 1 - lt / dur; if (lt < 0 || k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a * k * k; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function fadeIn(ctx, lt, dur = 0.4, col = '#000') { flash(ctx, lt, dur, 1, col); }
function fadeOut(ctx, lt, len, dur = 0.4, col = '#000') { const k = clamp((lt - (len - dur)) / dur); if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function letterbox(ctx, k = 1, h = 110) { if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h * k); ctx.fillRect(0, H - h * k, W, h * k); ctx.restore(); }
function lightLeak(ctx, t, col = '#ff9a3c', a = 0.25) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; const x = W * (0.5 + 0.5 * Math.sin(t * 0.4)); glow(ctx, x, H * 0.2, 900, col, a); ctx.restore(); }
// whip-pan blur: smear the finished frame horizontally (used at the first/last frames of a shot)
let _tmp = null;
function whip(ctx, k, dir = 1) {
  if (k <= 0.01) return; if (!_tmp) _tmp = En.createCanvas(W, H); const x = _tmp.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const n = 8; for (let i = 1; i <= n; i++) { ctx.globalAlpha = 0.22; ctx.drawImage(_tmp, dir * i * 26 * k, 0); } ctx.restore();
}
// floating particles (embers, confetti, dust) in screen space
function particles(ctx, t, o = {}) {
  const r = mulberry32(o.seed || 5); const n = o.n || 40; ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = (o.speed || 40) * (0.5 + r()), x0 = r() * W, y0 = r() * H, ph = r() * 6.28, sz = (o.size || 4) * (0.5 + r());
    const x = ((x0 + Math.sin(t * 0.7 + ph) * 30 + (o.wind || 0) * t) % W + W) % W, y = (((y0 + (o.dir ?? -1) * sp * t) % H) + H) % H;
    ctx.globalAlpha = (o.a || 0.6) * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + ph)));
    if (o.kind === 'confetti') { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + ph); ctx.fillStyle = o.cols[i % o.cols.length]; ctx.fillRect(-sz, -sz * 0.4, sz * 2, sz * 0.8); ctx.restore(); }
    else { En.circ(ctx, x, y, sz); En.fs(ctx, o.col || '#ffd27a'); }
  }
  ctx.restore();
}
module.exports = { K, En, C, beat, rms, snap, PK, mixPose, dance, life, actor, cam, shake, grade, flash, fadeIn, fadeOut, letterbox, lightLeak, whip, particles, SPB, BT, FPS, W, H };
