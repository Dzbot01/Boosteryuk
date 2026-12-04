'use strict';
// Chibi v2 hero check sheet: turnaround (front / left / back / right), skeleton overlay, expressions, poses.
// Usage: node tests/chibi_sheet.js out.png [ref.png]   (ref = the design reference sheet, shown for side-by-side checks)
const fs = require('fs');
const path = require('path');
const En = require('../src/engine');
const C = require('../src/character');
(async () => {
  await En.loadAssets();
  const out = process.argv[2] || 'chibi_sheet.png', ref = process.argv[3];
  const W = 1920, H = 1500; const cv = En.createCanvas(W, H), ctx = cv.getContext('2d');
  ctx.fillStyle = '#f4f6fb'; ctx.fillRect(0, 0, W, H);
  const base = { cast: 'chibi', t: 1, blink: false, shadow: 1 };
  const s = 0.82;
  // turnaround
  [['Depan', { turn: 0 }], ['Kiri', { turn: -1.95 }], ['Belakang', { back: true }], ['Kanan', { turn: 1.95 }]].forEach(([lab, o], i) => {
    const x = 170 + i * 250, y = 400;
    C.drawChar(ctx, Object.assign({}, base, { x, y, s, expr: 'grin' }, o));
    En.text(ctx, lab, x, y + 40, { size: 26, color: '#0f172a', font: 'PJS800' });
  });
  // skeleton overlay
  {
    const x = 1170, y = 400; C.drawChar(ctx, Object.assign({}, base, { x, y, s, expr: 'neutral' }));
    ctx.save(); ctx.globalAlpha = 0.85; const g = C._geo(C.resolve(Object.assign({}, base)));
    const P = q => [x + q.x * s, y + q.y * s];
    const bone = (a, b) => { ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(b)); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.stroke(); };
    for (const k of ['L', 'R']) { bone(g.arms[k].S, g.arms[k].E); bone(g.arms[k].E, g.arms[k].H); bone(g.legs[k].S, g.legs[k].E); bone(g.legs[k].E, g.legs[k].H); }
    bone(g.hip, g.neck); bone(g.neck, g.head); bone(g.shL, g.shR); bone(g.hpL, g.hpR);
    for (const q of [g.head, g.neck, g.hip, g.shL, g.shR, g.hpL, g.hpR, ...['L', 'R'].flatMap(k => [g.arms[k].E, g.arms[k].H, g.legs[k].E, g.legs[k].H])]) { ctx.beginPath(); ctx.arc(...P(q), 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore(); En.text(ctx, 'Rig', x, y + 40, { size: 26, color: '#0f172a', font: 'PJS800' });
  }
  // expressions (heads)
  const ex = ['grin', 'joy', 'surprised', 'worried', 'cry', 'sleepy', 'confused', 'shyProud', 'awe', 'wistful', 'tearSmile', 'sincere', 'urgent', 'fiery', 'grateful', 'wink'];
  ex.forEach((e, i) => {
    const cx = 110 + (i % 8) * 220, cy = 640 + Math.floor(i / 8) * 250;
    C.drawHeadAt(ctx, cx, cy, 0.95, 0, Object.assign({}, base, { expr: e, fx: e === 'cry' ? { tears: 1 } : e === 'tearSmile' ? { tear: 0.62 } : {} }));
    En.text(ctx, e, cx, cy + 112, { size: 20, color: '#334155', font: 'PJS700' });
  });
  // poses
  const poses = [
    { turn: 0.2, expr: 'smug', armL: { x: 20, y: 40, hand: 'fist' }, armR: { x: -20, y: 44, hand: 'fist' } },
    { turn: 0.15, expr: 'grin', armR: { x: 44, y: -10, hand: 'thumb' } },
    { turn: -0.2, expr: 'joy', armL: { x: -40, y: -84, hand: 'peace' } },
    { turn: 0, expr: 'euphoria', jump: 40, armL: { x: -60, y: -80, hand: 'open' }, armR: { x: 60, y: -80, hand: 'open' }, legL: { x: -30, y: -30, pitch: -0.4 }, legR: { x: 34, y: -10 } },
    { turn: 0.85, expr: 'grin', ...C.walkPose(40) },
    { turn: 0.85, expr: 'fierce', ...C.runPose(60) },
    { turn: 0.3, expr: 'hopeful', armL: { x: 30, y: -40, hand: 'cup' }, armR: { x: -30, y: -40, hand: 'cup' } },
    { turn: -0.1, expr: 'wink', armR: { x: 10, y: -110, hand: 'fist', elbowOut: 1.4 } },
  ];
  poses.forEach((o, i) => { const x = 130 + i * 235, y = 1440; C.drawChar(ctx, Object.assign({}, base, { x, y, s: 0.7 }, o)); });
  fs.writeFileSync(out, cv.toBuffer('image/png'));
  if (ref) { // side-by-side with the reference front/side/back crops
    const { loadImage } = require('@napi-rs/canvas'); const im = await loadImage(ref);
    const c2 = En.createCanvas(1920, 760), x2 = c2.getContext('2d'); x2.fillStyle = '#ffffff'; x2.fillRect(0, 0, 1920, 760);
    x2.drawImage(im, 330, 0, 690, 370, 0, 20, 690 * 1.95, 370 * 1.95);
    fs.writeFileSync(out.replace(/\.png$/, '_ref.png'), c2.toBuffer('image/png'));
  }
  console.log('ok', out);
})().catch(e => { console.error(e); process.exit(1); });
