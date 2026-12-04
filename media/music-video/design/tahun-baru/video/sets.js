'use strict';
// Environments (sets) for the music video. All drawn in world space (1920x1080 base), so the camera can move over them.
const L = require('./lib');
const { K, En, beat } = L;
const { B, U } = K;
const { W, H, P, clamp, lerp, rgba, mixC, rr, ell, circ, fs, line, glow, text, mulberry32, noise, sparkle } = En;
const OUT = P.out;

// ---------- sky + fireworks ----------
function night(ctx, t, o = {}) {
  K.nightSky(ctx, -400, -400, W + 800, H + 600, Object.assign({ moon: o.moon === false ? null : [1560, 170], stars: 160 }, o.sky));
}
// fireworks: list of [t0, x, y, R, col, seed]; a rocket climbs for 0.55 s, bursts at t0, fades over 1.8 s
function fireworks(ctx, t, list, o = {}) {
  for (const [t0, x, y, R, col, seed] of list) {
    const a = t - t0;
    if (a < -0.55 || a > 2.2) continue;
    if (a < 0) { const k = 1 + a / 0.55, by = o.ground ?? 1000, yy = lerp(by, y, En.E.out(k)); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 10; i++) { ctx.globalAlpha = (1 - i / 10) * 0.8; circ(ctx, x + noise(i + seed) * 3, yy + i * 14, 4 - i * 0.3); fs(ctx, mixC(col, '#ffffff', 0.5)); } ctx.restore(); continue; }
    K.burst(ctx, x, y, R * (0.35 + 0.65 * En.E.out(clamp(a / 0.35))), col, clamp(a / 2.0), seed, o.smoke !== false);
  }
}
// regular fireworks synced to beats inside [a,b)
function fwOnBeats(a, b, o = {}) {
  const r = mulberry32(o.seed || 9), cols = o.cols || ['#f472b6', '#facc15', '#22d3ee', '#a78bfa', '#fb923c', '#4ade80'];
  const list = []; for (const bt of L.BT) { if (bt < a || bt >= b) continue; if (r() > (o.p ?? 0.6)) continue;
    list.push([bt, (o.x0 ?? 150) + r() * ((o.x1 ?? 1770) - (o.x0 ?? 150)), (o.y0 ?? 120) + r() * ((o.y1 ?? 460) - (o.y0 ?? 120)), (o.R || 170) * (0.7 + r() * 0.6), cols[Math.floor(r() * cols.length)], Math.floor(r() * 1000)]); }
  return list;
}
function skyline(ctx, t, o = {}) { B.city(ctx, t, { y0: o.y0 ?? 900, tod: o.tod ?? 0.96, layers: o.layers ?? 2, lights: o.lights ?? 0.9 }); }

// ---------- rooftop party ----------
function rooftop(ctx, t, o = {}) {
  const ly = o.ly ?? 860, b = beat(t);
  // water tank + antenna silhouettes
  ctx.fillStyle = '#0d1430'; rr(ctx, 120, ly - 330, 170, 200, 16); ctx.fill(); ctx.fillRect(150, ly - 130, 14, 130); ctx.fillRect(250, ly - 130, 14, 130);
  ctx.fillRect(1700, ly - 420, 8, 420); line(ctx, 1704, ly - 420, 1660, ly - 470, '#0d1430', 6); circ(ctx, 1704, ly - 424, 6 + b.pulse * 3); fs(ctx, '#ef4444'); glow(ctx, 1704, ly - 424, 30, '#ef4444', 0.5 * b.pulse + 0.2);
  K.rooftop(ctx, W, H, { ledgeY: ly, lightA: o.lightA ?? 1 });
  // bunting
  if (o.bunting !== false) { const cols = ['#f472b6', '#facc15', '#22d3ee', '#a78bfa', '#4ade80'];
    ctx.beginPath(); for (let x = -40; x <= W + 40; x += 10) ctx.lineTo(x, 160 + Math.sin(x / W * Math.PI) * 90); fs(ctx, null, '#0b1020', 2.5);
    for (let i = 0; i < 24; i++) { const x = i * 84 + 20, y = 160 + Math.sin(x / W * Math.PI) * 90, sw = Math.sin(t * 3 + i) * 0.15; ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(0, 42); ctx.closePath(); fs(ctx, cols[i % 5], rgba('#0b1020', 0.6), 2); ctx.restore(); } }
  // floor
  const g = ctx.createLinearGradient(0, ly, 0, H + 200); g.addColorStop(0, '#2a3356'); g.addColorStop(1, '#141a33'); ctx.fillStyle = g; ctx.fillRect(-400, ly + 6, W + 800, H - ly + 400);
  ctx.strokeStyle = rgba('#ffffff', 0.05); ctx.lineWidth = 2; for (let x = -400; x < W + 400; x += 120) { ctx.beginPath(); ctx.moveTo(x, ly + 6); ctx.lineTo(W / 2 + (x - W / 2) * 2.4, H + 200); ctx.stroke(); }
  if (o.table !== false) { // snack table + speaker
    rr(ctx, 1380, ly - 70, 260, 18, 6); fs(ctx, '#7c4a2a', OUT, 4); ctx.fillStyle = '#5b3520'; ctx.fillRect(1400, ly - 52, 14, 70); ctx.fillRect(1606, ly - 52, 14, 70);
    for (let i = 0; i < 4; i++) { circ(ctx, 1420 + i * 60, ly - 82, 16); fs(ctx, ['#f97316', '#facc15', '#ef4444', '#a3e635'][i], OUT, 3); }
    rr(ctx, 1660, ly - 150, 90, 160, 12); fs(ctx, '#111827', '#334155', 4); circ(ctx, 1705, ly - 100, 26 + b.pulse * 5); fs(ctx, '#1f2937', '#475569', 4); circ(ctx, 1705, ly - 30, 16 + b.pulse * 3); fs(ctx, '#1f2937', '#475569', 4);
  }
}

// ---------- street festival (Jakarta-style shophouses, lanterns, food cart) ----------
function street(ctx, t, o = {}) {
  const gy = o.gy ?? 880, b = beat(t), r = mulberry32(21);
  const g = ctx.createLinearGradient(0, -300, 0, gy); g.addColorStop(0, '#0a0f2a'); g.addColorStop(1, '#2a1f4e'); ctx.fillStyle = g; ctx.fillRect(-500, -400, W + 1000, gy + 400);
  // shophouses (ruko)
  const cols = ['#3b3f6b', '#45315e', '#2f4a6b', '#4a3a5a', '#35406a'];
  for (let i = -2; i < 9; i++) { const x = i * 280 - 40, h = 520 + r() * 140, c = cols[(i + 5) % 5];
    rr(ctx, x, gy - h, 276, h, 4); fs(ctx, c, '#14183a', 4);
    for (let fl = 0; fl < 2; fl++) for (let k = 0; k < 3; k++) { const wx = x + 30 + k * 80, wy = gy - h + 50 + fl * 130, on = r() > 0.3; rr(ctx, wx, wy, 56, 80, 4); fs(ctx, on ? '#ffd58a' : '#1b1f3e', '#14183a', 3); if (on) glow(ctx, wx + 28, wy + 40, 60, '#ffb347', 0.25); }
    rr(ctx, x + 18, gy - 230, 240, 50, 6); fs(ctx, ['#ef4444', '#0ea5e9', '#f59e0b', '#22c55e', '#e11d48'][(i + 5) % 5], '#14183a', 3);
    text(ctx, ['TOKO JAYA', 'KOPI 27', 'MARTABAK', 'WARUNG', 'BAKSO'][(i + 5) % 5], x + 138, gy - 205, { size: 24, font: 'BG800', color: '#fff' });
    rr(ctx, x + 30, gy - 170, 216, 170, 4); fs(ctx, '#1b1f3e', '#14183a', 3); glow(ctx, x + 138, gy - 90, 120, '#ffcf7a', 0.25);
  }
  // lantern strings
  for (let s = 0; s < 3; s++) { const y0 = 120 + s * 90; ctx.beginPath(); for (let x = -200; x <= W + 200; x += 12) ctx.lineTo(x, y0 + Math.sin((x / W) * Math.PI * 2 + s) * 40); fs(ctx, null, '#0b1020', 2.5);
    for (let x = -160 + s * 40; x < W + 200; x += 130) { const y = y0 + Math.sin((x / W) * Math.PI * 2 + s) * 40 + 18, sw = Math.sin(t * 2 + x) * 0.1, col = ['#ef4444', '#f59e0b', '#f472b6'][(x / 130 + s) & 3 % 3] || '#ef4444';
      ctx.save(); ctx.translate(x, y); ctx.rotate(sw); glow(ctx, 0, 14, 60, col, 0.45 + 0.2 * b.pulse); ell(ctx, 0, 14, 22, 26); fs(ctx, col, '#4a0d0d', 2.5); line(ctx, -22, 14, 22, 14, rgba('#4a0d0d', 0.4), 2); rr(ctx, -10, -14, 20, 8, 2); fs(ctx, '#facc15'); ctx.restore(); } }
  // road + sidewalk
  ctx.fillStyle = '#272a4a'; ctx.fillRect(-500, gy, W + 1000, 50); ctx.fillStyle = '#1b1d36'; ctx.fillRect(-500, gy + 50, W + 1000, 600);
  ctx.strokeStyle = rgba('#ffffff', 0.25); ctx.lineWidth = 8; ctx.setLineDash([60, 50]); ctx.beginPath(); ctx.moveTo(-500, gy + 170); ctx.lineTo(W + 500, gy + 170); ctx.stroke(); ctx.setLineDash([]);
  // reflections of lanterns on the road
  ctx.save(); ctx.globalAlpha = 0.18; for (let x = 0; x < W; x += 130) glow(ctx, x, gy + 120, 70, '#ff8a4a', 0.6); ctx.restore();
}
// terompet / food cart (gerobak)
function cart(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circ(ctx, -90, 0, 34); fs(ctx, '#1f2937', OUT, 5); circ(ctx, -90, 0, 12); fs(ctx, '#9ca3af');
  rr(ctx, -160, -170, 320, 150, 10); fs(ctx, '#f59e0b', OUT, 5); rr(ctx, -150, -160, 300, 60, 8); fs(ctx, '#fff7e6', OUT, 3);
  text(ctx, o.label || 'TEROMPET 2027', 0, -128, { size: 26, font: 'BG800', color: '#b45309' });
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(-130 + i * 52, -190); ctx.rotate(-0.3 + i * 0.12 + Math.sin(t * 2 + i) * 0.05); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(16, -90); ctx.lineTo(-16, -90); ctx.closePath(); fs(ctx, ['#ef4444', '#22d3ee', '#facc15', '#a78bfa', '#f472b6', '#4ade80'][i], OUT, 3); ctx.restore(); }
  line(ctx, 160, -60, 240, -20, '#7c4a2a', 10);
  ctx.restore();
}
// background crowd silhouettes bobbing on the beat (cheap, for depth)
function crowdBack(ctx, t, o = {}) {
  const { y0 = 900, n = 26, col = '#0a0d22', a = 1, sc = 1, x0 = -100, x1 = W + 100, seed = 31, lights = 0.6 } = o; const r = mulberry32(seed); const b = beat(t);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = x0 + (i + r() * 0.6) * (x1 - x0) / n, h = (150 + r() * 70) * sc, bob = Math.abs(Math.sin((b.ph + r() * 0.3) * Math.PI)) * (8 + r() * 10) * sc * (o.bob ?? 1);
    const hy = y0 - h - bob; circ(ctx, x, hy, 30 * sc); ctx.fill(); rr(ctx, x - 44 * sc, hy + 24 * sc, 88 * sc, h, 34 * sc); ctx.fill();
    if (r() > 0.45) { const side = r() > 0.5 ? 1 : -1, up = Math.sin(t * 5 + i) * 0.25 - 1.0; ctx.save(); ctx.translate(x + side * 34 * sc, hy + 40 * sc); ctx.rotate(side * (0.3) + up * side * 0.4); rr(ctx, -10 * sc, -110 * sc, 20 * sc, 110 * sc, 10 * sc); ctx.fill();
      if (r() > 0.4 && lights) { glow(ctx, 0, -116 * sc, 26 * sc, r() > 0.5 ? '#ffe08a' : '#9fe8ff', lights * (0.6 + 0.4 * b.pulse)); ctx.fillStyle = col; } ctx.restore(); } }
  ctx.restore();
}

// ---------- bedroom desk at night ----------
function bedroomDesk(ctx, t, o = {}) {
  B.deskRoom(ctx, t, { tod: 0.97, dim: o.dim ?? 0.78 });
  B.desk(ctx, 260, 1500, 760, 0.6);
  // desk lamp
  const lx = o.lampX ?? 520; line(ctx, lx, 760, lx + 30, 600, '#334155', 12); line(ctx, lx + 30, 600, lx + 140, 560, '#334155', 12);
  ctx.save(); ctx.translate(lx + 150, 560); ctx.rotate(0.5); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(28, -60); ctx.lineTo(-28, -60); ctx.closePath(); fs(ctx, '#22d3ee', OUT, 4); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx + 200, 760, 10, lx + 200, 760, 520); g.addColorStop(0, rgba('#ffd9a0', 0.55)); g.addColorStop(1, rgba('#ffd9a0', 0)); ctx.fillStyle = g; ctx.fillRect(lx - 400, 300, 1100, 700); ctx.restore();
  // mug + plant
  U.mug(ctx, 1320, 740, 0.55, t); ctx.save(); ctx.translate(1430, 760); ctx.scale(0.3, 0.3); U.plant(ctx, 0, 0, 1, t); ctx.restore();
}

// ---------- small stage at the street festival ----------
function stageFest(ctx, t, o = {}) {
  const b = beat(t);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0f24'); g.addColorStop(1, '#241048'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  rr(ctx, 460, 120, 1000, 520, 18); fs(ctx, '#050914', '#334155', 8);
  ctx.save(); rr(ctx, 472, 132, 976, 496, 12); ctx.clip(); B.brandBg(ctx, t, { pulse: b.pulse * 0.6, cx: 960, cy: 380 }); if (o.logo !== false) U.mark(ctx, 960, 360, 300 + b.pulse * 20); if (o.screen) o.screen(ctx, t);
  ctx.fillStyle = rgba('#000', 0.2); for (let y = 132; y < 628; y += 6) ctx.fillRect(472, y, 976, 2); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [bx, col, ph] of [[220, P.cyan, 0.9], [760, P.purple, 1.7], [1160, P.pink, 2.3], [1700, P.cyan, 3.1]]) {
    const ang = Math.PI / 2 + Math.sin(t * 1.1 + ph) * 0.4, len = 1300, ex = bx + Math.cos(ang) * len, ey = 60 + Math.sin(ang) * len;
    const lg = ctx.createLinearGradient(bx, 60, ex, ey); lg.addColorStop(0, rgba(col, 0.36 + 0.25 * b.pulse)); lg.addColorStop(1, rgba(col, 0)); ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(bx - 10, 60); ctx.lineTo(bx + 10, 60); ctx.lineTo(ex + Math.sin(ang) * 170, ey - Math.cos(ang) * 170); ctx.lineTo(ex - Math.sin(ang) * 170, ey + Math.cos(ang) * 170); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const fg = ctx.createLinearGradient(0, 760, 0, H); fg.addColorStop(0, '#2a3466'); fg.addColorStop(1, '#0d1430'); ctx.fillStyle = fg; ctx.fillRect(-300, 760, W + 600, 600); line(ctx, -300, 762, W + 300, 762, P.cyan, 4);
  if (o.spot) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sx = o.spot[0]; const lg = ctx.createLinearGradient(sx, -100, sx, 900); lg.addColorStop(0, rgba('#fff4cf', 0.0)); lg.addColorStop(1, rgba('#fff4cf', 0.45 * o.spot[1])); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(sx - 40, -100); ctx.lineTo(sx + 40, -100); ctx.lineTo(sx + 230, 900); ctx.lineTo(sx - 230, 900); ctx.closePath(); ctx.fill(); ell(ctx, sx, 880, 240, 50); ctx.fillStyle = rgba('#fff4cf', 0.35 * o.spot[1]); ctx.fill(); ctx.restore(); }
}

// ---------- dawn / day sky with city ----------
function dawn(ctx, t, o = {}) {
  const tod = o.tod ?? 0.26;
  B.sky(ctx, -400, -400, W + 800, H + 500, tod, t, { cloudSpeed: 14 });
  B.city(ctx, t, { y0: o.y0 ?? 900, tod, layers: 2, lights: clamp((0.32 - tod) * 4) });
}
// ---------- abstract brand space ----------
function digital(ctx, t, o = {}) { const b = beat(t); B.brandBg(ctx, t, Object.assign({ pulse: b.pulse * 0.6 }, o)); }

// ---------- warm cafe interior ----------
function cafe(ctx, t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7c4a2a'); g.addColorStop(1, '#4a2a18'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let x = -300; x < W + 300; x += 90) { ctx.fillStyle = rgba('#000', x % 180 ? 0.06 : 0); ctx.fillRect(x, 0, 90, 760); }
  rr(ctx, 1240, 120, 520, 380, 14); ctx.save(); ctx.clip(); B.sky(ctx, 1240, 120, 520, 380, 0.4, t); B.city(ctx, t, { y0: 560, tod: 0.4, layers: 1 }); ctx.restore(); rr(ctx, 1240, 120, 520, 380, 14); fs(ctx, null, '#3a2010', 16); line(ctx, 1500, 120, 1500, 500, '#3a2010', 10);
  rr(ctx, 160, 160, 520, 220, 12); fs(ctx, '#1f2937', '#3a2010', 8); text(ctx, 'MENU', 420, 210, { size: 40, font: 'BG800', color: '#fde68a' }); for (let i = 0; i < 4; i++) line(ctx, 220, 260 + i * 30, 620, 260 + i * 30, rgba('#fde68a', 0.4), 4);
  for (const lx of [380, 960, 1500]) { line(ctx, lx, -10, lx, 120, '#2a160a', 4); ctx.beginPath(); ctx.moveTo(lx - 50, 160); ctx.lineTo(lx + 50, 160); ctx.lineTo(lx + 22, 110); ctx.lineTo(lx - 22, 110); ctx.closePath(); fs(ctx, '#1f2937', OUT, 3); glow(ctx, lx, 180, 200, '#ffcf7a', 0.5); }
  ctx.fillStyle = '#5b3520'; ctx.fillRect(-300, 760, W + 600, 600); line(ctx, -300, 760, W + 300, 760, '#2a160a', 6);
}

// ---------- tower top at sunrise (city far below) ----------
function towerTop(ctx, t, o = {}) {
  const tod = o.tod ?? 0.27;
  B.sky(ctx, -400, -400, W + 800, H + 600, tod, t, { cloudSpeed: 10 });
  ctx.save(); ctx.translate(0, 120); ctx.scale(1, 0.7); B.city(ctx, t, { y0: 1100, tod, layers: 2, lights: 0.4 }); ctx.restore();
  const g = ctx.createLinearGradient(0, 860, 0, H); g.addColorStop(0, '#3b4a7a'); g.addColorStop(1, '#1a2244'); ctx.fillStyle = g; ctx.fillRect(-300, 860, W + 600, 500);
  line(ctx, -300, 862, W + 300, 862, '#ffd59a', 4);
  for (let x = -300; x < W + 300; x += 60) line(ctx, x, 862, x, 820, '#2a3358', 6); line(ctx, -300, 820, W + 300, 820, '#2a3358', 8);
}

// ---------- stairs climbing up (for "menuju jenjang yang lebih tinggi") ----------
function stairs(ctx, t, o = {}) {
  const k = o.k ?? 0; // scroll 0..1
  const g = ctx.createLinearGradient(0, -300, 0, H); g.addColorStop(0, '#fde68a'); g.addColorStop(0.5, '#f9a8d4'); g.addColorStop(1, '#6d28d9'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  glow(ctx, 1600, 120, 600, '#fff7d0', 0.8);
  for (let i = -4; i < 16; i++) { const x = i * 160 - k * 160 * 8, y = 980 - i * 90 + k * 90 * 8; rr(ctx, x, y, 180, 1200, 4); fs(ctx, mixC('#312e81', '#a5b4fc', clamp(i / 14)), '#1e1b4b', 4); line(ctx, x, y, x + 180, y, rgba('#ffffff', 0.5), 4); }
}

module.exports = { night, fireworks, fwOnBeats, skyline, rooftop, street, cart, crowdBack, bedroomDesk, stageFest, dawn, digital, cafe, towerTop, stairs };
