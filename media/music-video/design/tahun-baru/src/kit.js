'use strict';
// Design kit for "Semangat Tahun Baru": cinematic lighting compositor, night-rooftop environment, props, sheet chrome.
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const En = require(path.join(ROOT, 'src', 'engine'));
const C = require(path.join(ROOT, 'src', 'character'));
C.setDefaults({ cast: 'chibi' }); // design set uses the chibi v2 hero (2026-12-04 reference)
const HEAD_Y = 312; // feet -> head centre for the chibi build (was 288 for v1.2)
const U = require(path.join(ROOT, 'src', 'ui'));
const B = require(path.join(ROOT, 'src', 'bg'));
const { createCanvas, P, clamp, lerp, rgba, mixC, rr, ell, circ, fs, line, glow, text, tw, sparkle, starPath, heartPath, mulberry32 } = En;
const OUT = P.out;

// ---------- lighting ----------
// Render `draw` into an offscreen layer, then paint lights only where the layer has pixels (source-atop).
// light: {r: [x,y,radius], color, a} radial | {lin: [x0,y0,x1,y1], color, a} linear (color->transparent) | {fill: color, a} flat tint
const _layers = {};
function layer(w, h, tag = 'a') { const k = tag + w + 'x' + h; if (!_layers[k]) _layers[k] = createCanvas(w, h); const c = _layers[k]; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); return c; }
// Lights are painted on a separate layer, masked to the character, then blended with soft-light:
// colour tints skin/cloth while dark outlines stay dark (keeps line-art contrast).
function lit(ctx, w, h, draw, lights = [], o = {}) {
  const cv = layer(w, h, 'a'), x = cv.getContext('2d');
  draw(x);
  const lv = layer(w, h, 'b'), y = lv.getContext('2d');
  for (const L of lights) {
    if (L.fill) { y.globalAlpha = L.a; y.fillStyle = L.fill; y.fillRect(0, 0, w, h); y.globalAlpha = 1; continue; }
    let g;
    if (L.r) { const [cx, cy, r] = L.r; g = y.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, rgba(L.color, Math.min(1, L.a * 1.6))); g.addColorStop(1, rgba(L.color, 0)); }
    else { const [x0, y0, x1, y1] = L.lin; g = y.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba(L.color, Math.min(1, L.a * 1.6))); g.addColorStop(1, rgba(L.color, 0)); }
    y.fillStyle = g; y.fillRect(0, 0, w, h);
  }
  y.globalCompositeOperation = 'destination-in'; y.drawImage(cv, 0, 0); y.globalCompositeOperation = 'source-over';
  x.globalCompositeOperation = o.mode || 'soft-light'; x.drawImage(lv, 0, 0);
  if (o.glow !== false) { x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.18; x.drawImage(lv, 0, 0); x.globalAlpha = 1; }
  x.globalCompositeOperation = 'source-over';
  ctx.drawImage(cv, 0, 0);
}
function silhouette(ctx, w, h, draw, col = '#0b1222') { const cv = layer(w, h), x = cv.getContext('2d'); draw(x); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; ctx.drawImage(cv, 0, 0); }
// Sparkler held in a power grip: the stick follows the grip axis (thumb end = burning end), 16 units of handle below the fist.
function heldSparkler(life, t, scale) { return (c, x, y, a, p, g) => { const G = g || { x, y, axis: -1.2 }; sparklerStick(c, G.x - Math.cos(G.axis) * 16, G.y - Math.sin(G.axis) * 16, G.axis, life, t, scale); }; }
function act(ctx, pose) { C.drawChar(ctx, pose, Object.assign({}, pose, { t: (pose.t || 0) - 0.07 })); }

// ---------- environment ----------
function nightSky(ctx, x, y, w, h, o = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#060a1c'); g.addColorStop(0.65, o.mid || '#151a44'); g.addColorStop(1, o.bot || '#3a2a5e'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = mulberry32(o.seed || 3); for (let i = 0; i < (o.stars ?? 110); i++) { ctx.globalAlpha = 0.3 + r() * 0.7; circ(ctx, x + r() * w, y + r() * h * 0.7, 0.8 + r() * 1.8); fs(ctx, '#fff'); } ctx.globalAlpha = 1;
  if (o.moon) { glow(ctx, o.moon[0], o.moon[1], 160, '#cfe3ff', 0.35); circ(ctx, o.moon[0], o.moon[1], 34); fs(ctx, '#eef4ff'); circ(ctx, o.moon[0] + 12, o.moon[1] - 6, 30); fs(ctx, o.top || '#060a1c'); }
}
function skyline(ctx, y0, o = {}) { B.city(ctx, 0, { y0, tod: 0.96, layers: 2, lights: o.lights ?? 0.9 }); }
// Firework burst. age 0 = peak, 1 = gone (sparks fall & fade, smoke remains)
function burst(ctx, x, y, R, col, age = 0, seed = 1, smoke = true) {
  const r = mulberry32(seed); const a = clamp(1 - age * 1.25);
  if (smoke && age > 0.15) for (let i = 0; i < 7; i++) { const ang = r() * 6.28, d = R * (0.2 + r() * 0.6); ctx.globalAlpha = 0.25 * clamp(age * 1.6) * (1 - clamp((age - 0.85) * 4)); circ(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d + age * 40, R * (0.25 + age * 0.25) * (0.6 + r() * 0.6)); fs(ctx, '#8a8fb0'); }
  ctx.globalAlpha = 1;
  if (a <= 0) return;
  glow(ctx, x, y, R * 1.6, col, 0.45 * a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const n = 46; for (let i = 0; i < n; i++) {
    const ang = (i / n) * 6.283 + r() * 0.08, d = R * (0.88 + r() * 0.2) * (0.85 + age * 0.25), sag = age * age * R * 0.5;
    const ex = x + Math.cos(ang) * d, ey = y + Math.sin(ang) * d + sag;
    const sx = x + Math.cos(ang) * d * (0.45 + age * 0.4), sy = y + Math.sin(ang) * d * (0.45 + age * 0.4) + sag * 0.6;
    ctx.globalAlpha = a; line(ctx, sx, sy, ex, ey, col, 3 * (1 - age * 0.5)); circ(ctx, ex, ey, 3.2 * a); fs(ctx, '#ffffff');
    if (i % 3 === 0) { ctx.globalAlpha = a * 0.8; circ(ctx, x + Math.cos(ang) * d * 0.55, y + Math.sin(ang) * d * 0.55 + sag * 0.4, 2); fs(ctx, mixC(col, '#ffffff', 0.5)); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function rooftop(ctx, W, H, o = {}) {
  const ly = o.ledgeY || H * 0.78;
  // railing + string lights
  ctx.fillStyle = '#121a33'; ctx.fillRect(0, ly - 6, W, H - ly + 6);
  rr(ctx, -20, ly - 40, W + 40, 46, 6); fs(ctx, '#2a3356', OUT, 5); line(ctx, 0, ly - 30, W, ly - 30, rgba('#ffffff', 0.08), 4);
  if (o.lights !== false) { ctx.beginPath(); for (let x = -40; x <= W + 40; x += 10) ctx.lineTo(x, ly - 120 + Math.sin(x / W * Math.PI * 3) * 18); fs(ctx, null, '#0b1020', 3);
    for (let x = 20; x < W; x += 64) { const yy = ly - 120 + Math.sin(x / W * Math.PI * 3) * 18 + 10; glow(ctx, x, yy, 26, '#ffcf7a', 0.55 * (o.lightA ?? 1)); circ(ctx, x, yy, 6); fs(ctx, mixC('#ffcf7a', '#2a3356', 1 - (o.lightA ?? 1))); } }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, ly + 6, W, H - ly);
}
function sparklerStick(ctx, x, y, ang, life, t = 0, s = 1) { // life 1 burning .. 0 burnt out
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(ctx, 0, 0, 120, 0, '#3b3f4a', 5); line(ctx, 60, 0, 120 * (0.5 + 0.5 * life) + 0, 0, '#9aa0aa', 6);
  const tx = 60 + 60 * life;
  if (life > 0.02) {
    glow(ctx, tx, 0, 130 * life + 30, '#ffd27a', 0.7 * life + 0.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = mulberry32(Math.floor(t * 30) + 7);
    const n = Math.floor(10 + 50 * life); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = 14 + r() * 70 * life; const px = tx + Math.cos(a) * d, py = Math.sin(a) * d; line(ctx, tx + Math.cos(a) * d * 0.4, Math.sin(a) * d * 0.4, px, py, r() > 0.5 ? '#fff6d0' : '#ffb347', 2); if (r() > 0.6) { sparkle(ctx, px, py, 5 + r() * 6, '#fffbe6'); } }
    ctx.restore(); circ(ctx, tx, 0, 6); fs(ctx, '#fffbe6');
  } else { circ(ctx, tx, 0, 5); fs(ctx, '#7a2c14'); glow(ctx, tx, 0, 18, '#ff6a2a', 0.5);
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 - i * 0.08; ctx.beginPath(); ctx.moveTo(tx, -4); ctx.bezierCurveTo(tx + 20 + i * 6, -40 - i * 20, tx - 25, -70 - i * 25, tx + 10 + i * 8, -120 - i * 30); fs(ctx, null, '#c9cfe0', 6 - i); } ctx.globalAlpha = 1; }
  ctx.restore();
}
function heartFlame(ctx, x, y, s, t = 0) { // trust: a small warm flame shaped like a heart, cupped in the hands
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -10, 150, '#ffb44a', 0.55); glow(ctx, 0, -10, 70, '#fff1c2', 0.6);
  const f = 1 + Math.sin(t * 9) * 0.04;
  ctx.save(); ctx.scale(f, 1 / f);
  heartPath(ctx, 0, 0, 62); fs(ctx, '#ff8a3d'); heartPath(ctx, 0, 4, 42); fs(ctx, '#ffc34d'); heartPath(ctx, 0, 8, 22); fs(ctx, '#fff6c9');
  ctx.beginPath(); ctx.moveTo(-6, -22); ctx.quadraticCurveTo(-2, -48, 6, -60); ctx.quadraticCurveTo(10, -38, 6, -22); fs(ctx, '#ffd36b');
  ctx.restore(); ctx.restore();
}
function skyClock(ctx, x, y, R, o = {}) { // translucent clock in the sky; hands with motion arcs
  ctx.save(); ctx.translate(x, y);
  glow(ctx, 0, 0, R * 1.5, '#9fe8ff', 0.25);
  circ(ctx, 0, 0, R); fs(ctx, rgba('#dff6ff', 0.14), rgba('#dff6ff', 0.7), 6);
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; const L = i % 5 ? 0.06 : 0.14; line(ctx, Math.cos(a) * R * (0.92 - L), Math.sin(a) * R * (0.92 - L), Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, rgba('#ffffff', i % 5 ? 0.35 : 0.8), i % 5 ? 2 : 5); }
  const mA = (o.min ?? 0.08) * 6.283 - Math.PI / 2, hA = (o.hour ?? 0.0) * 6.283 - Math.PI / 2;
  for (let k = 1; k <= 6; k++) { ctx.globalAlpha = 0.12; line(ctx, 0, 0, Math.cos(mA - k * 0.07) * R * 0.8, Math.sin(mA - k * 0.07) * R * 0.8, '#ffffff', 10); } ctx.globalAlpha = 1;
  line(ctx, 0, 0, Math.cos(hA) * R * 0.5, Math.sin(hA) * R * 0.5, '#ffffff', 14); line(ctx, 0, 0, Math.cos(mA) * R * 0.8, Math.sin(mA) * R * 0.8, P.cyan, 9); circ(ctx, 0, 0, 12); fs(ctx, '#fff');
  ctx.restore();
}
function rushingCrowd(ctx, W, y0, t = 0, o = {}) { // silhouettes hurrying past, smeared by motion
  const r = mulberry32(o.seed || 12); const dir = o.dir || 1;
  for (let i = 0; i < (o.n || 9); i++) {
    const x = r() * W, h = 260 + r() * 160, sc = h / 300;
    for (let k = 7; k >= 0; k--) { ctx.globalAlpha = k ? 0.06 : 0.9; const xx = x - dir * k * 28; ctx.fillStyle = o.col || '#05070f'; circ(ctx, xx, y0 - h + 34 * sc, 34 * sc); ctx.fill(); rr(ctx, xx - 42 * sc, y0 - h + 70 * sc, 84 * sc, h, 30 * sc); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
function calendarPage(ctx, x, y, s, rot, day) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(ctx, -50, -60, 100, 120, 8); fs(ctx, '#f8fafc', OUT, 4); rr(ctx, -50, -60, 100, 32, 8); fs(ctx, P.red); text(ctx, 'JAN', 0, -44, { size: 20, color: '#fff', font: 'PJS800' }); text(ctx, String(day), 0, 14, { size: 54, color: P.navy, font: 'BG800' }); ctx.restore(); }
function lightDoor(ctx, x, y, w, h, open = 0.4) { // doorway of light that is closing
  glow(ctx, x, y - h / 2, h, '#ffe9a8', 0.45);
  rr(ctx, x - w / 2, y - h, w, h, 18); fs(ctx, '#fff6d6');
  const g = ctx.createLinearGradient(x, y - h, x, y); g.addColorStop(0, rgba('#ffffff', 0.9)); g.addColorStop(1, rgba('#ffd36b', 0.6)); rr(ctx, x - w / 2, y - h, w, h, 18); fs(ctx, g);
  const pw = w / 2 * (1 - open); rr(ctx, x - w / 2, y - h, pw, h, 10); fs(ctx, '#1b2342', OUT, 5); rr(ctx, x + w / 2 - pw, y - h, pw, h, 10); fs(ctx, '#1b2342', OUT, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.16; ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + Math.cos(a - 0.05) * 1400, y - h / 2 + Math.sin(a - 0.05) * 1400); ctx.lineTo(x + Math.cos(a + 0.05) * 1400, y - h / 2 + Math.sin(a + 0.05) * 1400); ctx.closePath(); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
}
function shootingStar(ctx, x, y, len, ang = -2.6) { const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.addColorStop(0, rgba('#ffffff', 1)); g.addColorStop(1, rgba('#9fe8ff', 0)); ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke(); glow(ctx, x, y, 60, '#ffffff', 0.8); sparkle(ctx, x, y, 22, '#ffffff'); }
function journal(ctx, x, y, s, o = {}) { // open journal held in front of the chest
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  rr(ctx, -92, -62, 184, 124, 10); fs(ctx, '#0e7490', OUT, 5);
  rr(ctx, -86, -58, 84, 114, 6); fs(ctx, '#fffdf5', OUT, 3); rr(ctx, 2, -58, 84, 114, 6); fs(ctx, '#fffdf5', OUT, 3);
  text(ctx, '2027', -44, -36, { size: 22, font: 'BG800', color: P.cyan6 }); for (let i = 0; i < 5; i++) line(ctx, -78, -14 + i * 14, -12, -14 + i * 14, rgba('#64748b', 0.4), 2);
  const lines = o.lines ?? 3; for (let i = 0; i < 6; i++) { line(ctx, 10, -40 + i * 16, 78, -40 + i * 16, rgba('#64748b', 0.35), 2); if (i < lines) { ctx.beginPath(); ctx.moveTo(12, -44 + i * 16); for (let k = 0; k < 8; k++) ctx.lineTo(14 + k * 8, -44 + i * 16 + (k % 2 ? -3 : 1)); fs(ctx, null, '#1e3a8a', 2); } }
  line(ctx, 0, -60, 0, 60, OUT, 3);
  ctx.restore();
}
function countdownScreen(t0) { return (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1222'); g.addColorStop(1, '#3b1d5e'); c.fillStyle = g; c.fillRect(0, 0, w, h); text(c, '31 DES 2026', w / 2, h * 0.28, { size: w * 0.1, color: '#cbd5e1', font: 'PJS800' }); text(c, t0, w / 2, h * 0.5, { size: w * 0.2, color: '#ffffff', font: 'BG800' }); U.mark(c, w / 2, h * 0.8, w * 0.42); }; }
function logoScreen() { return (c, w, h) => { c.fillStyle = '#0b1222'; c.fillRect(0, 0, w, h); glow(c, w / 2, h / 2, w, P.cyan, 0.4); U.mark(c, w / 2, h * 0.4, w * 0.62); text(c, 'Boosteryuk', w / 2, h * 0.6, { size: w * 0.13, color: '#ffffff', font: 'BG800' }); text(c, 'Pesan sekarang', w / 2, h * 0.74, { size: w * 0.08, color: P.cyan, font: 'PJS800' }); }; }

// ---------- sheet chrome ----------
function sheetBg(ctx, W, H, title, sub, no) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b1222'); g.addColorStop(1, '#141a3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = rgba('#94a3b8', 0.08); for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) ctx.fillRect(x, y, 2, 2);
  ctx.fillStyle = '#0a0f1f'; ctx.fillRect(0, 0, W, 96); line(ctx, 0, 96, W, 96, P.cyan, 3);
  U.mark(ctx, 104, 48, 100);
  text(ctx, title, 236, 40, { size: 34, font: 'BG800', color: '#ffffff', align: 'left' });
  text(ctx, sub, 236, 72, { size: 19, font: 'PJS600', color: '#94a3b8', align: 'left' });
  text(ctx, no, W - 36, 48, { size: 22, font: 'PJS800', color: P.cyan, align: 'right' });
  text(ctx, 'Desain karakter · "Semangat Tahun Baru" · Boosteryuk · v2.2 · karakter baru · Des 2026', W - 36, H - 18, { size: 15, font: 'PJS600', color: '#64748b', align: 'right' });
}
function card(ctx, x, y, w, h, o = {}) { rr(ctx, x, y, w, h, o.r || 16); fs(ctx, o.fill || '#111a33', o.stroke || '#1f2b4d', 2); }
function wrap(ctx, str, x, y, maxW, o = {}) { const size = o.size || 16, lh = o.lh || size * 1.3; const words = str.split(' '); let lineS = '', yy = y; ctx.save(); ctx.font = `${size}px ${o.font || 'PJS600'}`; for (const w of words) { const test = lineS ? lineS + ' ' + w : w; if (ctx.measureText(test).width > maxW && lineS) { text(ctx, lineS, x, yy, Object.assign({ align: 'left', base: 'top' }, o, { size })); lineS = w; yy += lh; } else lineS = test; } if (lineS) text(ctx, lineS, x, yy, Object.assign({ align: 'left', base: 'top' }, o, { size })); ctx.restore(); return yy + lh; }

module.exports = { heldSparkler, HEAD_Y, En, C, U, B, lit, silhouette, act, nightSky, skyline, burst, rooftop, sparklerStick, heartFlame, skyClock, rushingCrowd, calendarPage, lightDoor, shootingStar, journal, countdownScreen, logoScreen, sheetBg, card, wrap };
