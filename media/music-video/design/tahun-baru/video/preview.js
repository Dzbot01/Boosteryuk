'use strict';
// Preview frames. node video/preview.js out.png t1 t2 ... -> contact sheet (3 columns, 640x360 cells)
const fs = require('fs'); const L = require('./lib'); const { W, H, En } = L; const { drawFrame, shotAt } = require('./timeline');
(async () => {
  await En.loadAssets(); const [out, ...ts] = process.argv.slice(2); const times = ts.map(Number);
  const cv = En.createCanvas(W, H), ctx = cv.getContext('2d'); const cols = 3, rows = Math.ceil(times.length / cols);
  const sheet = En.createCanvas(cols * 640, rows * 360), sc = sheet.getContext('2d');
  times.forEach((t, i) => { drawFrame(ctx, t); sc.drawImage(cv, (i % cols) * 640, Math.floor(i / cols) * 360, 640, 360); En.text(sc, `${t.toFixed(2)}s ${shotAt(t).name}`, (i % cols) * 640 + 8, Math.floor(i / cols) * 360 + 22, { size: 18, color: '#fff', font: 'PJS800', align: 'left', stroke: '#000', lw: 4 }); });
  fs.writeFileSync(out, (times.length === 1 ? cv : sheet).toBuffer('image/png'));
})().catch(e => { console.error(e); process.exit(1); });
