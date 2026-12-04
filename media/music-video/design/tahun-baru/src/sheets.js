'use strict';
// Character design sheets for "Semangat Tahun Baru" (no video): model sheet, expression sheet, key-pose sheet, bridge storyboard.
const fs = require('fs');
const path = require('path');
const K = require('./kit');
const { En, C, U, B, lit, silhouette, act, nightSky, burst, sparklerStick, heartFlame, journal, countdownScreen, logoScreen, sheetBg, card, wrap } = K;
const { createCanvas, P, clamp, lerp, rgba, mixC, rr, ell, circ, fs: fsh, line, glow, text, tw, sparkle, starPath } = En;
const { PANELS } = require('./bridge');
const SC = require('./scenes');
const CH = require(require('path').join(__dirname, '..', '..', '..', 'src', 'chibi'));
const OUTDIR = path.join(__dirname, '..', 'out'); fs.mkdirSync(OUTDIR, { recursive: true });
const save = (cv, name) => { const f = path.join(OUTDIR, name); fs.writeFileSync(f, cv.toBuffer('image/png')); console.log(f); };

// skeleton overlay (same IK skeleton the renderer uses)
function drawRig(ctx, pose) {
  const p = C.resolve(pose), g = C._geo(p), s = p.s;
  const Q = q => [p.x + q.x * s, p.y + q.y * s];
  const bone = (a, b) => { ctx.beginPath(); ctx.moveTo(...Q(a)); ctx.lineTo(...Q(b)); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.5; ctx.stroke(); };
  for (const k of ['L', 'R']) { bone(g.arms[k].S, g.arms[k].E); bone(g.arms[k].E, g.arms[k].H); bone(g.legs[k].S, g.legs[k].E); bone(g.legs[k].E, g.legs[k].H); }
  bone(g.hip, g.neck); bone(g.neck, g.head); bone(g.shL, g.shR); bone(g.hpL, g.hpR);
  ctx.beginPath(); ctx.arc(...Q(g.head), 58 * s, 0, 7); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  for (const q of [g.head, g.neck, g.hip, g.shL, g.shR, g.hpL, g.hpR, ...['L', 'R'].flatMap(k => [g.arms[k].E, g.arms[k].H, g.legs[k].E, g.legs[k].H])]) { ctx.beginPath(); ctx.arc(...Q(q), 6, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5; ctx.stroke(); }
  // finger bones at each wrist
  for (const [k, armP, side] of [['L', p.armL, -1], ['R', p.armR, 1]]) { const A = g.arms[k]; const ang = Math.atan2(A.H.y - A.E.y, A.H.x - A.E.x); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s * p.flip, s); CH.handRig(ctx, A.H.x, A.H.y, ang, armP.hand, side * p.flip, { w: 2.4 / s, r: 1.6 / s }); ctx.restore(); }
}
// hand skeleton strip: same rig, four grips, bones overlaid on the hand (x-ray view)
function handStrip(ctx, x, y, w) {
  const cast = C.CAST.chibi; const items = [['Rileks', 'open', 1.35], ['Genggam', 'hold', 0.25], ['Kepal', 'fist', 0.25], ['Tunjuk', 'point', 0.1]];
  const cw = w / items.length;
  items.forEach(([lab, t, ang], i) => {
    const bx = x + i * cw + 6, cx = bx + cw / 2 - 30 - (t === 'open' ? -24 : 0) - (t === 'point' ? 12 : 0), cy = y + (t === 'open' ? 24 : 62), sc = 3.0;
    rr(ctx, bx, y, cw - 12, 132, 10); fsh(ctx, '#111a33', '#1f2b4d', 1.5);
    ctx.save(); rr(ctx, bx, y, cw - 12, 132, 10); ctx.clip();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.globalAlpha = 0.6;
    if (t === 'hold') { C.hand(ctx, 0, 0, ang, t, cast, 1, 'back'); ctx.save(); ctx.globalAlpha = 1; ctx.rotate(ang); rr(ctx, 13, -40, 6, 80, 3); fsh(ctx, '#b45309', '#3a1d06', 1); ctx.restore(); C.hand(ctx, 0, 0, ang, t, cast, 1, 'front'); }
    else C.hand(ctx, 0, 0, ang, t, cast, 1);
    ctx.globalAlpha = 1; CH.handRig(ctx, 0, 0, ang, t, 1, { w: 0.9, r: 0.85, dark: '#1e293b', light: '#ffffff' });
    ctx.restore(); ctx.restore();
    text(ctx, lab, bx + (cw - 12) / 2, y + 148, { size: 15, font: 'PJS800', color: '#e2e8f0' });
  });
}

// ---------- 1. MODEL SHEET ----------
function modelSheet() {
  const W = 1920, H = 1080, cv = createCanvas(W, H), ctx = cv.getContext('2d');
  sheetBg(ctx, W, H, 'Model Sheet — Karakter Utama · Edisi Tahun Baru', 'Turnaround, proporsi, palet warna & aksesori. Dasar semua scene "Semangat Tahun Baru".', '01 / 04');
  // turnaround card
  const cx0 = 40, cy0 = 120, cw = 1190, ch = 700; rr(ctx, cx0, cy0, cw, ch, 18); const g = ctx.createLinearGradient(0, cy0, 0, cy0 + ch); g.addColorStop(0, '#eef3fb'); g.addColorStop(1, '#dbe5f4'); fsh(ctx, g, '#1f2b4d', 2);
  const s = 1.1, gy = cy0 + ch - 72;
  const guides = [['puncak kepala', -414], ['garis mata', -296], ['dagu', -250], ['ujung hoodie', -134], ['lutut', -79], ['tanah', 0]];
  for (const [lab, yy] of guides) { const y = gy + yy * s; ctx.setLineDash([8, 8]); line(ctx, cx0 + 150, y, cx0 + cw - 20, y, rgba('#64748b', 0.45), 2); ctx.setLineDash([]); text(ctx, lab, cx0 + 140, y, { size: 15, font: 'PJS700', color: '#475569', align: 'right' }); }
  const views = [['DEPAN', { turn: 0 }], ['KIRI', { turn: -1.95 }], ['BELAKANG', { back: true }], ['KANAN', { turn: 1.95 }], ['RANGKA (RIG)', { turn: 0, rig: true }]];
  views.forEach(([lab, o], i) => {
    const x = cx0 + 252 + i * 209, pose = Object.assign({ x, y: gy, s, t: 1, expr: 'grin', blink: false, shadow: 0.7 }, o);
    if (o.rig) { ctx.save(); ctx.globalAlpha = 0.28; act(ctx, pose); ctx.restore(); drawRig(ctx, pose); } else act(ctx, pose);
    text(ctx, lab, x, gy + 40, { size: 19, font: 'BG800', color: P.navy });
  });
  text(ctx, 'Chibi ±2,6 kepala · garis luar tipis berwarna (bukan hitam) · rambut shaggy cokelat bervolume · mata besar cokelat', cx0 + cw / 2, cy0 + 30, { size: 17, font: 'PJS700', color: '#334155' });
  // palette
  const px = 1250, py = 120; card(ctx, px, py, 630, 290, { fill: '#0f1730' });
  text(ctx, 'PALET WARNA', px + 24, py + 32, { size: 20, font: 'BG800', color: P.cyan, align: 'left' });
  const CC = C.CAST.chibi, CO = require(require('path').join(__dirname, '..', '..', '..', 'src', 'chibi')).OUTFIT;
  const sw = [['Kulit', CC.skin], ['Kulit bayangan', CC.skinD], ['Rambut', CC.hair], ['Rambut kilau', CC.hairH], ['Iris mata', CC.iris], ['Hoodie', CO.top], ['Hoodie bayangan', CO.topD], ['Logo hoodie', CO.logoGlow], ['Celana cargo', CO.pants], ['Sepatu', CO.shoe], ['Sol & toe cap', CO.shoeW], ['Topi pesta', '#06b6d4'], ['Emas · percaya', '#ffb44a'], ['Cyan · peluang', '#3fe0ff']];
  sw.forEach(([n, c], i) => { const col = i % 3, row = Math.floor(i / 3); const x = px + 20 + col * 204, y = py + 56 + row * 44; rr(ctx, x, y, 40, 32, 8); fsh(ctx, c, '#ffffff', 1.5); text(ctx, n, x + 52, y + 10, { size: 16, font: 'PJS700', color: '#e2e8f0', align: 'left' }); text(ctx, c.toUpperCase(), x + 52, y + 27, { size: 13, font: 'PJS600', color: '#94a3b8', align: 'left' }); });
  // personality & rules
  card(ctx, px, 424, 630, 396, { fill: '#0f1730' });
  text(ctx, 'KEPRIBADIAN & ATURAN', px + 24, 456, { size: 20, font: 'BG800', color: P.cyan, align: 'left' });
  let y = 478;
  y = wrap(ctx, 'Kreator muda yang optimis dan gigih, sedikit pemalu. Emosinya terbaca dari alis & mata dulu, baru mulut.', px + 24, y, 590, { size: 16, color: '#e2e8f0' }) + 6;
  y = wrap(ctx, 'Gestur khas: garuk belakang kepala saat malu · kepal tangan setinggi kepala saat bertekad · menangkup tangan saat tulus · siku selalu menekuk ke bawah/luar (IK anatomis).', px + 24, y, 590, { size: 15, color: '#cbd5e1' }) + 6;
  y = wrap(ctx, 'Kontinuitas cerita: topi pesta & terompet hanya dipakai 00:00–01:30. Topi dilepas di bridge 02:01 (pesta selesai, tujuan dimulai).', px + 24, y, 590, { size: 15, color: '#fde68a' });
  text(ctx, 'RANGKA JARI', px + 24, 642, { size: 20, font: 'BG800', color: P.cyan, align: 'left' });
  text(ctx, '4 jari × 3 ruas + ibu jari · jari membungkus benda saat menggenggam', px + 160, 643, { size: 14, font: 'PJS700', color: '#94a3b8', align: 'left' });
  handStrip(ctx, px + 10, 664, 610);
  // props row
  const props = [
    ['Topi pesta', c => C.drawHeadAt(c, 0, 22, 0.5, -0.06, { expr: 'euphoria', acc: { partyHat: true }, t: 1, blink: false })],
    ['Terompet', c => act(c, { x: -10, y: 84, s: 0.4, t: 1.3, expr: { eye: 'happy', browY: -10, smile: 0.4, blush: 0.8 }, horn: 'R', shadow: 0, blink: false, armL: { x: -16, y: 96 } })],
    ['Sparkler (menyala)', c => sparklerStick(c, -40, 60, -1.1, 1, 0.7, 0.9)],
    ['Sparkler (padam)', c => sparklerStick(c, -40, 60, -1.1, 0, 0, 0.9)],
    ['Jurnal resolusi', c => journal(c, 0, 10, 0.75, { lines: 4 })],
    ['HP hitung mundur', c => U.phone(c, 0, 8, 80, 160, 0.06, { screen: countdownScreen('23:59:57') })],
    ['Nyala kepercayaan', c => heartFlame(c, 0, 30, 0.75, 1)],
  ];
  const bw = (W - 80 - 6 * 12) / 7;
  props.forEach(([lab, draw], i) => {
    const x = 40 + i * (bw + 12), y0 = 838; rr(ctx, x, y0, bw, 200, 14); fsh(ctx, '#111a33', '#1f2b4d', 2);
    ctx.save(); rr(ctx, x, y0, bw, 200, 14); ctx.clip(); ctx.translate(x + bw / 2, y0 + 88); draw(ctx); ctx.restore();
    text(ctx, lab, x + bw / 2, y0 + 184, { size: 15, font: 'PJS800', color: '#e2e8f0' });
  });
  save(cv, '01_model_sheet.png');
}

// ---------- 2. EXPRESSION SHEET ----------
const EXPRS = [
  ['anticipate', 'Antisipasi', '00:02', '"Tiga, dua, satu…"', 'Menahan napas; bibir terkatup menahan senyum, pupil membesar.', { acc: { partyHat: true }, look: [0.2, -0.3] }, ['#1b1640', '#3b1d5e'], [{ lin: [0, 0, 300, 300], color: '#b18cff', a: 0.3 }]],
  ['euphoria', 'Euforia', '00:11', '"Selamat tahun baruuu!"', 'Lepas total: mata menyipit bahagia, mulut terbuka lebar, pipi merah.', { acc: { partyHat: true }, headTilt: -0.12 }, ['#3b1d5e', '#7a1e5a'], [{ r: [0, 0, 600], color: '#ffd54a', a: 0.35 }]],
  ['awe', 'Takjub', '00:13', 'melihat kembang api', 'Menengadah, mulut "o" kecil; kembang api terpantul di mata.', { acc: { partyHat: true }, look: [0.4, -1], headTilt: -0.1 }, ['#0b1030', '#2a1f5c'], [{ lin: [0, 0, 400, 400], color: '#ff5fa2', a: 0.35 }, { lin: [460, 0, 100, 300], color: '#ffd54a', a: 0.3 }]],
  ['serene', 'Tenang penuh harap', '00:34', '"Lembar baru telah terbuka"', 'Kelopak rileks, senyum tipis; bahu turun, napas panjang.', { look: [0, 0.6], headTilt: 0.06 }, ['#ffe7c4', '#f7c99b'], [{ lin: [460, 0, 0, 300], color: '#fff1c2', a: 0.35 }]],
  ['resolve', 'Tekad', '00:42', '"Resolusi kau tulis dengan penuh tekad"', 'Bibir terkatup rapat, alis turun ke tengah, tatapan ke satu titik.', { look: [0.3, 0.5], turn: 0.25 }, ['#dbe7ff', '#a9c2f0'], []],
  ['shyProud', 'Malu tapi bangga', '00:46', '"…saatnya kau dilirik dunia"', 'Melirik ke samping, pipi merona; senyum yang ditahan.', { look: [-0.9, 0.2], turn: 0.3, headTilt: 0.1 }, ['#2b1a3a', '#5b2a55'], [{ r: [230, -40, 400], color: '#fff3b0', a: 0.35 }]],
  ['tired', 'Lelah', '00:50', '"Perjalanan tidak selalu mudah"', 'Kelopak berat, napas lewat mulut, keringat; kepala sedikit turun.', { fx: { sweat: 1 }, headTilt: 0.12, look: [0, 0.4] }, ['#5b6b9a', '#2a3356'], [{ fill: '#1e2a4a', a: 0.25 }]],
  ['anxious', 'Gelisah', '00:54', '"Butuh strategi yang terarah"', 'Alis naik di tengah; mata melirik mencari jalan keluar.', { look: [0.8, -0.2], turn: -0.25 }, ['#3a4566', '#1e2747'], []],
  ['realize', 'Tersentak sadar', '00:57', '"Jangan hanya menunggu keajaiban"', 'Mata terbuka lebar, pupil mengecil: berhenti berharap, mulai bergerak.', { headTilt: -0.05 }, ['#0e3a4a', '#0b1e33'], [{ lin: [0, 0, 460, 0], color: '#5fe3ff', a: 0.3 }]],
  ['grin', 'Semangat baru', '01:07', '"Awali tahun baru dengan semangat baru"', 'Senyum lebar penuh energi; alis terangkat, badan condong ke depan.', { acc: { partyHat: true }, turn: 0.3 }, ['#0b4a5a', '#06b6d4'], [{ r: [400, 0, 500], color: '#fde047', a: 0.3 }]],
  ['wistful', 'Rindu manis-getir', '02:01', '"Kembang api hanya sesaat"', 'Alis dalam naik, senyum tipis, mata berkaca — senang sekaligus kehilangan.', { look: [0.4, -0.8], headTilt: -0.06 }, ['#0b1030', '#2a1f5c'], [{ lin: [0, 0, 460, 300], color: '#ff7ab8', a: 0.25 }, { lin: [460, 0, 0, 300], color: '#8fb6ff', a: 0.3 }]],
  ['tearSmile', 'Haru menahan tangis', '02:04', '(sparkler padam)', 'Bibir terkatup menahan haru, satu tetes air mata — tetap tersenyum.', { fx: { tear: 0.62, tearSide: 1 }, look: [-0.25, 0.3], turn: -0.2, headTilt: 0.08 }, ['#0b1838', '#1d2a55'], [{ lin: [0, 100, 300, 200], color: '#8fb6ff', a: 0.4 }]],
  ['sincere', 'Tulus & teguh', '02:07', '"tapi kepercayaan harus terjaga"', 'Tatap lurus ke kamera; cahaya hangat di mata — sebuah janji.', {}, ['#2a1606', '#4a2a0e'], [{ r: [230, 260, 300], color: '#ffb44a', a: 0.45 }]],
  ['urgent', 'Cemas mendesak', '02:09', '"Waktu terus berjalan"', 'Alis naik-tengah, pupil kecil, mulut tegang; keringat dingin.', { fx: { sweat: 1 }, look: [0, -1], swing: 0.6 }, ['#04131c', '#0b2a3a'], [{ lin: [230, -50, 230, 200], color: '#7ff0ff', a: 0.4 }]],
  ['fiery', 'Tekad membara', '02:11', '"kesempatan tidak menunggu"', 'Gigi terkatup, alis turun tajam, api di mata: keputusan diambil.', { turn: 0.1 }, ['#071827', '#2a1406'], [{ lin: [460, 232, 150, 50], color: '#ff9a3c', a: 0.5 }, { lin: [0, 50, 200, 120], color: '#3fe0ff', a: 0.35 }]],
  ['grateful', 'Lega & bersyukur', '02:51', '"Boosteryuk!" (outro)', 'Mata terpejam bahagia, pipi merona; beban terangkat.', { headTilt: -0.08 }, ['#0b4a5a', '#123a6a'], [{ r: [230, 0, 400], color: '#fff1c2', a: 0.35 }]],
];
function exprSheet() {
  const W = 1920, H = 1080, cv = createCanvas(W, H), ctx = cv.getContext('2d');
  sheetBg(ctx, W, H, 'Lembar Ekspresi — Menjiwai Lagu', '16 ekspresi berurutan mengikuti alur lirik. Baca dari kiri-atas > kanan-bawah: euforia > rindu > haru > tekad.', '02 / 04');
  const x0 = 40, y0 = 116, cw = (W - 80 - 3 * 16) / 4, ch = (H - y0 - 40 - 3 * 12) / 4;
  EXPRS.forEach(([id, name, tc, lyric, note, extra, bgc, lights], i) => {
    const col = i % 4, row = Math.floor(i / 4), x = x0 + col * (cw + 16), y = y0 + row * (ch + 12);
    const hi = i >= 10 && i <= 14; // bridge emphasis
    rr(ctx, x, y, cw, ch, 14); fsh(ctx, '#111a33', hi ? '#fbbf24' : '#1f2b4d', hi ? 3 : 2);
    const bx = x + 6, by = y + 6, bwid = 214, bh = ch - 12;
    ctx.save(); rr(ctx, bx, by, bwid, bh, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); ctx.fillStyle = g; ctx.fillRect(bx, by, bwid, bh);
    if (id === 'awe' || id === 'wistful') { glow(ctx, bx + 40, by + 30, 90, '#ff5fa2', 0.5); glow(ctx, bx + 180, by + 20, 90, '#ffd54a', 0.45); }
    if (id === 'sincere') glow(ctx, bx + 107, by + bh + 10, 120, '#ffb44a', 0.6);
    const hat = !!(extra.acc && extra.acc.partyHat); const s = hat ? 0.72 : 0.86, pose = Object.assign({ x: bx + bwid / 2, y: by + (hat ? 146 : 122) + K.HEAD_Y * s, s, t: 1.3, expr: id, blink: false, shadow: 0, armL: { x: -16, y: 96 }, armR: { x: 16, y: 96 } }, extra);
    const shifted = lights.map(L => L.r ? { r: [bx + L.r[0] * bwid / 460, by + L.r[1], L.r[2]], color: L.color, a: L.a } : L.lin ? { lin: [bx + L.lin[0] * bwid / 460, by + L.lin[1], bx + L.lin[2] * bwid / 460, by + L.lin[3]], color: L.color, a: L.a } : L);
    lit(ctx, W, H, c => { c.save(); rr(c, bx, by, bwid, bh, 10); c.clip(); act(c, pose); c.restore(); }, shifted);
    ctx.restore();
    const tx = bx + bwid + 14, tW = cw - bwid - 30;
    text(ctx, `${String(i + 1).padStart(2, '0')}`, tx, y + 26, { size: 15, font: 'PJS800', color: hi ? '#fbbf24' : P.cyan, align: 'left' });
    text(ctx, tc, x + cw - 12, y + 26, { size: 14, font: 'PJS700', color: '#64748b', align: 'right' });
    let yy = wrap(ctx, name, tx, y + 40, tW, { size: 20, font: 'BG800', color: '#ffffff', lh: 22 });
    yy = wrap(ctx, lyric, tx, yy + 2, tW, { size: 14, font: 'PJS700', color: hi ? '#fde68a' : P.cyan3, lh: 17 });
    wrap(ctx, note, tx, yy + 4, tW, { size: 13, font: 'PJS600', color: '#cbd5e1', lh: 16 });
  });
  save(cv, '02_expression_sheet.png');
}

// ---------- 3. KEY POSE SHEET ----------
const book = (lines) => (c, x, y) => journal(c, x + 62, y - 16, 0.62, { lines, rot: 0.04 });
const POSES = [
  ['00:02', 'Hitung mundur', '"Tiga, dua, satu"', 'Satu tangan tiga jari, tangan lain HP 23:59:57.', { expr: 'anticipate', acc: { partyHat: true }, armR: { x: 66, y: -92, hand: 'three' }, armL: { x: 44, y: 70, hand: 'flat' }, hold: { L: (c, x, y) => U.phone(c, x + 22, y - 30, 56, 104, 0.06, { screen: countdownScreen('23:59:57') }) }, look: [0.4, -0.2] }, ['#1b1640', '#3b1d5e']],
  ['00:11', 'Selamat tahun baru!', '"Selamat tahun baruuu!"', 'Lompat, tiup terompet, tangan lain meninju udara.', { expr: { eye: 'happy', browY: -14, smile: 0.5, blush: 0.9 }, acc: { partyHat: true }, horn: 'R', jump: 70, squash: 0.06, armL: { x: -44, y: -78, hand: 'fist' }, legL: { x: -34, y: -18, pitch: -0.4 }, legR: { x: 30, y: -6, pitch: -0.3 } }, ['#3b1d5e', '#7a1e5a']],
  ['00:34', 'Lembar baru', '"Lembar baru telah terbuka"', 'Membuka jurnal 2027 perlahan, menunduk tenang.', { expr: 'serene', look: [0, 0.8], headTilt: 0.1, armL: { x: 28, y: 64, hand: 'flat' }, armR: { x: -6, y: 66, hand: 'flat' }, hold: { L: book(0) } }, ['#ffe7c4', '#f7c99b']],
  ['00:42', 'Menulis resolusi', '"Resolusi kau tulis…"', 'POV: tangan menulis di jurnal 2027, pegangan pena tripod; hanya tangan, pena, dan buku.', { scene: 'writing' }, ['#3f2412', '#7a4a26']],
  ['00:46', 'Dilirik dunia', '"…saatnya kau dilirik dunia"', 'Di bawah sorot lampu: garuk kepala, senyum malu-bangga.', { expr: 'shyProud', look: [-0.9, 0.1], turn: 0.25, headTilt: 0.1, armR: C.GEST.scratch(1), armL: { x: -16, y: 96 } }, ['#2b1a3a', '#5b2a55']],
  ['00:50', 'Melawan angin', '"Perjalanan tidak selalu mudah"', 'Langkah berat, badan condong, lengan melindungi wajah.', Object.assign({ expr: 'tired', turn: 0.75, fx: { sweat: 1 }, swingAdd: -0.7 }, C.walkPose(18, { step: 54 }), { lean: 0.2, armR: { x: 66, y: -48, hand: 'fist' } }), ['#5b6b9a', '#2a3356']],
  ['00:57', 'Berhenti berharap', '"Jangan hanya menunggu keajaiban"', 'Tangan menangkup di dada menatap bintang jatuh… lalu sadar.', { expr: 'hopeful', look: [0.3, -1], headTilt: -0.08, armL: { x: 56, y: 34, hand: 'cup' }, armR: { x: -56, y: 34, hand: 'cup' } }, ['#0e3a4a', '#0b1e33']],
  ['01:07', 'Semangat baru', '"Awali tahun baru…"', 'Lompat, HP Boosteryuk diangkat tinggi, kepal tangan.', { expr: 'grin', acc: { partyHat: true }, jump: 60, armR: { x: 34, y: -104, hand: 'flat' }, armL: C.GEST.pump(-1), hold: { R: (c, x, y) => U.phone(c, x + 4, y - 64, 60, 112, -0.1, { screen: logoScreen() }) }, legL: { x: -30, y: -20, pitch: -0.4 }, legR: { x: 34, y: -4 } }, ['#0b4a5a', '#06b6d4']],
  ['01:31', 'Solusi hadir', '"Boosteryuk hadir sebagai solusi"', 'Telapak terbuka mempersilakan; tangan lain di pinggang.', { expr: 'smug', turn: 0.35, armR: { x: 108, y: -12, hand: 'open' }, armL: { x: 8, y: 82, hand: 'fist', elbowOut: 1.6 } }, ['#0f1730', '#1e3a5f']],
  ['01:55', 'Tumbuh bersama', '"…semua bisa tumbuh bersama"', 'Kedua lengan terbuka lebar menyambut.', { expr: 'happy', armL: { x: -104, y: -26, hand: 'open' }, armR: { x: 104, y: -26, hand: 'open' } }, ['#0b4a5a', '#123a6a']],
  ['02:26', 'Tingkatkan performa', '"Tingkatkan performa akunmu"', 'Lari: kaki mendarat di bawah badan, lutut terdorong, condong dari pergelangan kaki, siku 90°.', Object.assign({ expr: 'fierce', turn: 1.25, swingAdd: 0.5 }, C.runKey('push', { speed: 0.85 })), ['#123a6a', '#06b6d4']],
  ['02:46', 'Arah yang jelas', '"…bertumbuh dengan arah yang jelas"', 'Menunjuk cakrawala, tangan lain kepal; berdiri kokoh.', { expr: 'determined', turn: 0.4, armR: { x: 116, y: -50, hand: 'point' }, armL: { x: -22, y: 90, hand: 'fist' }, legL: { x: -34, y: 0 }, legR: { x: 36, y: 0 } }, ['#1e3a5f', '#ff9a3c']],
];
function poseSheet() {
  const W = 1920, H = 1080, cv = createCanvas(W, H), ctx = cv.getContext('2d');
  sheetBg(ctx, W, H, 'Pose Kunci — Mengikuti Alur Lagu', '12 pose utama dengan timecode lirik. Kotak kecil = cek siluet (pose harus terbaca tanpa detail).', '03 / 04');
  const x0 = 40, y0 = 116, cw = (W - 80 - 5 * 14) / 6, ch = (H - y0 - 40 - 14) / 2;
  POSES.forEach(([tc, name, lyric, note, pose, bgc], i) => {
    const col = i % 6, row = Math.floor(i / 6), x = x0 + col * (cw + 14), y = y0 + row * (ch + 14);
    rr(ctx, x, y, cw, ch, 14); fsh(ctx, '#111a33', '#1f2b4d', 2);
    const ix = x + 6, iy = y + 52, iw = cw - 12, ih = ch - 150;
    ctx.save(); rr(ctx, ix, iy, iw, ih, 10); ctx.clip();
    const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = rgba('#000000', 0.18); ctx.fillRect(ix, iy + ih - 40, iw, 40);
    if (pose.scene === 'writing') { // close-up shot instead of a full-body pose
      const sc = createCanvas(1920, 1080), sx2 = sc.getContext('2d'); const { nib } = SC.writingPOV(sx2, 1920, 1080);
      const k = ih / 640, cx2 = clamp(nib.x + 120, iw / k / 2, 1920 - iw / k / 2);
      ctx.drawImage(sc, cx2 - iw / k / 2, 1080 / 2 - 320, iw / k, 640, ix, iy, iw, ih);
      rr(ctx, ix + 8, iy + 8, 74, 26, 8); fsh(ctx, rgba('#0b1222', 0.75)); text(ctx, 'POV', ix + 45, iy + 21, { size: 14, font: 'PJS800', color: '#fde68a' });
    } else {
    const s = pose.jump ? 0.5 : 0.56; const p = Object.assign({ x: ix + iw / 2 - 10, y: iy + ih - 30, s, t: 1.1, blink: false }, pose);
    act(ctx, p);
    // silhouette check
    const sx = ix + iw - 64, sy = iy + 8; rr(ctx, sx, sy, 56, 72, 6); fsh(ctx, '#f8fafc');
    silhouette(ctx, W, H, c => { c.save(); rr(c, sx, sy, 56, 72, 6); c.clip(); act(c, Object.assign({}, p, { x: sx + 28, y: sy + 66, s: 0.15, shadow: 0 })); c.restore(); });
    }
    ctx.restore();
    text(ctx, tc, x + 14, y + 22, { size: 14, font: 'PJS800', color: P.cyan, align: 'left' });
    wrap(ctx, name, x + 14, y + 30, cw - 28, { size: 18, font: 'BG800', color: '#ffffff', lh: 20 });
    let yy = wrap(ctx, lyric, x + 14, iy + ih + 10, cw - 28, { size: 13, font: 'PJS700', color: P.cyan3, lh: 16 });
    wrap(ctx, note, x + 14, yy + 2, cw - 28, { size: 13, font: 'PJS600', color: '#cbd5e1', lh: 16 });
  });
  save(cv, '03_pose_sheet.png');
}

// ---------- 4. BRIDGE STORYBOARD ----------
function storyboard() {
  const W = 1920, H = 1300, cv = createCanvas(W, H), ctx = cv.getContext('2d');
  sheetBg(ctx, W, H, 'Storyboard Bridge 02:01–02:15 — "Kembang api hanya sesaat…"', 'Kembang api hanya sesaat, tapi kepercayaan harus terjaga. Waktu terus berjalan, kesempatan tidak menunggu.', '04 / 04');
  const frame = createCanvas(En.W, En.H), fctx = frame.getContext('2d');
  const x0 = 40, y0 = 118, pw = (W - 80 - 3 * 16) / 4, ph = pw * 9 / 16, rowH = ph + 250;
  PANELS.forEach((p, i) => {
    fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.globalAlpha = 1; fctx.globalCompositeOperation = 'source-over'; fctx.fillStyle = '#000'; fctx.fillRect(0, 0, En.W, En.H); p.draw(fctx);
    const col = i % 4, row = Math.floor(i / 4), x = x0 + col * (pw + 16), y = y0 + row * (rowH + 8);
    rr(ctx, x - 2, y - 2, pw + 4, rowH, 14); fsh(ctx, '#111a33', '#1f2b4d', 2);
    ctx.save(); rr(ctx, x + 6, y + 6, pw - 12, ph - 12 * 9 / 16, 8); ctx.clip(); ctx.drawImage(frame, x + 6, y + 6, pw - 12, (pw - 12) * 9 / 16); ctx.restore();
    const ty = y + (pw - 12) * 9 / 16 + 30;
    text(ctx, `${p.id} · ${p.tc}`, x + 14, ty, { size: 17, font: 'PJS800', color: '#fbbf24', align: 'left' });
    text(ctx, p.shot, x + pw - 14, ty, { size: 14, font: 'PJS700', color: '#94a3b8', align: 'right' });
    let yy = wrap(ctx, p.lyric, x + 14, ty + 14, pw - 28, { size: 17, font: 'BG800', color: '#ffffff', lh: 20 });
    yy = wrap(ctx, `Ekspresi: ${p.expr}`, x + 14, yy + 2, pw - 28, { size: 13, font: 'PJS700', color: P.cyan3, lh: 16 });
    yy = wrap(ctx, `Akting: ${p.act}`, x + 14, yy + 2, pw - 28, { size: 13, font: 'PJS600', color: '#e2e8f0', lh: 16 });
    yy = wrap(ctx, `Kamera: ${p.cam}`, x + 14, yy + 2, pw - 28, { size: 12, font: 'PJS600', color: '#94a3b8', lh: 15 });
    wrap(ctx, `Cahaya: ${p.light}`, x + 14, yy + 2, pw - 28, { size: 12, font: 'PJS600', color: '#94a3b8', lh: 15 });
  });
  // color script strip for the bridge
  const sy = H - 142; text(ctx, 'COLOR SCRIPT BRIDGE', 40, sy - 14, { size: 16, font: 'PJS800', color: P.cyan, align: 'left' });
  const cols = [['#ff5fa2', '#ffd54a'], ['#ff5fa2', '#5fe3ff'], ['#1d2147', '#ff6a2a'], ['#8fb6ff', '#272a55'], ['#ffb44a', '#7aa2ff'], ['#7ff0ff', '#04131c'], ['#ff9a3c', '#3fe0ff'], ['#ffcf6b', '#3fe0ff']];
  const beats = ['Euforia', 'Takjub', 'Padam', 'Haru', 'Janji', 'Sadar', 'Putuskan', 'Bergerak'];
  const sw = (W - 80) / 8;
  cols.forEach(([a, b], i) => { const g = ctx.createLinearGradient(40 + i * sw, 0, 40 + (i + 1) * sw, 0); g.addColorStop(0, a); g.addColorStop(1, b); rr(ctx, 40 + i * sw + 2, sy, sw - 4, 44, 8); fsh(ctx, g); text(ctx, beats[i], 40 + i * sw + sw / 2, sy + 62, { size: 14, font: 'PJS700', color: '#cbd5e1' }); });
  text(ctx, 'PIKIRAN (P1–P3)  >  EMOSI (P4–P5)  >  AKSI (P6–P8)   ·   warna: festive > biru dingin > emas hangat > cyan tegang > oranye-cyan tekad', W / 2, H - 46, { size: 15, font: 'PJS700', color: '#fde68a' });
  save(cv, '04_storyboard_bridge.png');
}

(async () => {
  await En.loadAssets();
  const which = process.argv.slice(2);
  const all = { model: modelSheet, expr: exprSheet, pose: poseSheet, board: storyboard };
  for (const [k, f] of Object.entries(all)) if (!which.length || which.includes(k)) f();
})().catch(e => { console.error(e); process.exit(1); });
