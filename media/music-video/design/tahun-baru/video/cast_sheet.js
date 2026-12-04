'use strict';
// Visual check of the supporting cast: front, 3/4 and back views. Usage: node video/cast_sheet.js out.png
const path = require('path'); const fs = require('fs');
const K = require('../src/kit'); const { NPC, ACC, crowdKeys } = require('./cast');
(async () => {
  await K.En.loadAssets();
  const W = 1920, H = 1080, cv = K.En.createCanvas(W, H), ctx = cv.getContext('2d');
  ctx.fillStyle = '#16203d'; ctx.fillRect(0, 0, W, H);
  const keys = ['chibi', ...Object.keys(NPC)];
  keys.forEach((k, i) => { const x = 110 + i * 200; for (const [row, turn, back] of [[0, 0, false], [1, 0.7, false], [2, 0, true]]) {
    K.act(ctx, { cast: k, x, y: 330 + row * 350, s: 0.5, turn, back, expr: 'happy', acc: ACC[k] || {}, t: 1 }); }
    K.En.text(ctx, k, x, 30, { size: 22, color: '#fff', font: 'PJS800' }); });
  fs.writeFileSync(process.argv[2] || 'cast.png', cv.toBuffer('image/png'));
  const cv2 = K.En.createCanvas(W, 600), c2 = cv2.getContext('2d'); c2.fillStyle = '#16203d'; c2.fillRect(0, 0, W, 600);
  crowdKeys.forEach((k, i) => K.act(c2, { cast: k, x: 60 + i * 105, y: 560, s: 0.4, turn: (i % 3 - 1) * 0.4, expr: ['happy', 'grin', 'excited', 'neutral'][i % 4], acc: ACC[k] || {}, t: i }));
  fs.writeFileSync((process.argv[2] || 'cast.png').replace('.png', '_crowd.png'), cv2.toBuffer('image/png'));
})();
