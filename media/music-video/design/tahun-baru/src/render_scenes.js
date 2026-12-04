'use strict';
// Renders standalone close-up scenes at 1920x1080 into design/tahun-baru/out/scenes/.
const fs = require('fs');
const path = require('path');
const { En } = require('./kit');
const SC = require('./scenes');
(async () => {
  await En.loadAssets();
  const out = path.join(__dirname, '..', 'out', 'scenes'); fs.mkdirSync(out, { recursive: true });
  const cv = En.createCanvas(1920, 1080), ctx = cv.getContext('2d');
  SC.writingPOV(ctx, 1920, 1080);
  fs.writeFileSync(path.join(out, 'S1_menulis_resolusi.png'), cv.toBuffer('image/png'));
  console.log('S1 ok');
})().catch(e => { console.error(e); process.exit(1); });
