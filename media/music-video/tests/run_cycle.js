'use strict';
// Biomechanical run cycle check (chibi hero): 10 frames over one stride + key poses, ground line,
// planted-foot slip / reach gap. Usage: node tests/run_cycle.js out.png [speed 0..1]
const fs = require('fs');
const En = require('../src/engine');
const C = require('../src/character');
(async () => {
  await En.loadAssets(); C.setDefaults({ cast: 'chibi' });
  const out = process.argv[2] || 'run_cycle.png', speed = +(process.argv[3] || 0.75);
  const R = C.runParams({ speed });
  const W = 1920, H = 1000; const cv = En.createCanvas(W, H), ctx = cv.getContext('2d');
  ctx.fillStyle = '#f4f6fb'; ctx.fillRect(0, 0, W, H);
  En.text(ctx, `Siklus lari biomekanis · speed ${speed} · langkah ${R.step.toFixed(0)} · stance ${(R.duty * 100).toFixed(0)}% (melayang ${(100 - 2 * R.duty * 100).toFixed(0)}%)`, 40, 40, { size: 26, color: '#0f172a', font: 'PJS800', align: 'left' });
  const N = 10;
  for (let i = 0; i < N; i++) {
    const d = (i / N) * R.D, pose = C.runCycle(d, { speed });
    const x = 110 + i * 185, y = 420;
    line(ctx, x - 90, y, x + 90, y, '#94a3b8', 2);
    C.drawChar(ctx, Object.assign({ x, y, s: 0.62, turn: 1.9, t: 1, blink: false, expr: 'fierce', shadow: 0.6 }, pose));
    const u = pose.phase; const lab = u < R.duty * 0.1 ? 'contact' : Math.abs(u - R.duty / 2) < 0.05 ? 'down' : Math.abs(u - R.duty) < 0.05 ? 'push' : (u > R.duty && u < 0.5) ? 'melayang' : '';
    En.text(ctx, `${(u * 100).toFixed(0)}%  ${lab}`, x, y + 30, { size: 17, color: '#334155', font: 'PJS700' });
  }
  ['contact', 'down', 'push', 'flight'].forEach((k, i) => {
    const pose = C.runKey(k, { speed }); const x = 300 + i * 440, y = 900;
    line(ctx, x - 160, y, x + 160, y, '#94a3b8', 2);
    C.drawChar(ctx, Object.assign({ x, y, s: 0.95, turn: 1.9, t: 1, blink: false, expr: 'fierce', shadow: 0.6 }, pose));
    En.text(ctx, k.toUpperCase(), x, y + 34, { size: 22, color: '#0f172a', font: 'BG800' });
  });
  // planted-foot check
  let gap = 0, slip = 0; const prev = {};
  for (let i = 0; i <= 600; i++) {
    const d = i * 0.8, pose = C.runCycle(d, { speed }), g = C._geo(C.resolve(Object.assign({ turn: 1.9 }, pose)));
    for (const k of ['L', 'R']) { const L = pose[k === 'L' ? 'legL' : 'legR']; if (L.y >= -0.5) { gap = Math.max(gap, g.legs[k].gap); if (prev[k] !== undefined && Math.abs(L.pitch) < 0.01) slip = Math.max(slip, Math.abs((L.x + d) - prev[k])); prev[k] = L.x + d; } else delete prev[k]; }
  }
  En.text(ctx, `cek kaki menapak: celah jangkauan maks ${gap.toFixed(2)} · geser maks ${slip.toFixed(3)} unit`, 40, 975, { size: 20, color: gap < 0.5 && slip < 0.5 ? '#15803d' : '#b91c1c', font: 'PJS800', align: 'left' });
  fs.writeFileSync(out, cv.toBuffer('image/png')); console.log('gap', gap.toFixed(2), 'slip', slip.toFixed(3));
})().catch(e => { console.error(e); process.exit(1); });
function line(ctx, x1, y1, x2, y2, c, w) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
