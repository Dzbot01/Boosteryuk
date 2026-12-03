'use strict';
// Renders the 8 bridge key frames at 1920x1080 into design/tahun-baru/out/bridge/.
const fs = require('fs');
const path = require('path');
const { En } = require('./kit');
const { PANELS } = require('./bridge');
(async () => {
  await En.loadAssets();
  const out = path.join(__dirname, '..', 'out', 'bridge'); fs.mkdirSync(out, { recursive: true });
  const only = process.argv.slice(2);
  const cv = En.createCanvas(En.W, En.H), ctx = cv.getContext('2d');
  for (const p of PANELS) {
    if (only.length && !only.includes(p.id)) continue;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, En.W, En.H);
    p.draw(ctx);
    fs.writeFileSync(path.join(out, `${p.id}.png`), cv.toBuffer('image/png'));
    console.log(p.id, 'ok');
  }
})().catch(e => { console.error(e); process.exit(1); });
