'use strict';
// Bridge storyboard (02:01.96 – 02:14.66): "Kembang api hanya sesaat, tapi kepercayaan harus terjaga.
// Waktu terus berjalan, kesempatan tidak menunggu." Eight cinematic key frames, 1920x1080 each.
const K = require('./kit');
const { En, C, U, B, lit, act, nightSky, skyline, burst, rooftop, sparklerStick, heartFlame, skyClock, rushingCrowd, calendarPage, lightDoor, shootingStar } = K;
const { W, H, P, clamp, lerp, rgba, rr, fs, circ, line, glow, text, sparkle, mulberry32 } = En;

const toScreen = (pose, q) => ({ x: pose.x + pose.s * (pose.flip || 1) * q.x, y: pose.y + pose.s * q.y });
function handsOf(pose) { const g = C._geo(C.resolve(pose)); return { L: toScreen(pose, g.hL), R: toScreen(pose, g.hR), head: toScreen(pose, g.head), mouth: toScreen(pose, g.mouth) }; }
function bokeh(ctx, list) { for (const [x, y, r, c, a] of list) glow(ctx, x, y, r, c, a); }
function letterbox(ctx, h = 110) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }
function grade(ctx, col, a, mode = 'source-over') { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

const PANELS = [
  { id: 'P1', tc: '02:01.9', shot: 'WIDE · eye-level', lyric: 'Kembang api…', expr: 'awe',
    act: 'Duduk di tepi rooftop, sparkler di tangan, menengadah. Langit pecah warna.', cam: 'Static wide, karakter di sepertiga kiri bawah; langit = 2/3 frame.', light: 'Multi-warna dari kembang api (pink, emas, cyan) + lampu untai hangat.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { moon: [1700, 150] });
      burst(ctx, 520, 270, 200, '#ff5fa2', 0.04, 3); burst(ctx, 1190, 210, 240, '#ffd54a', 0.0, 7); burst(ctx, 1640, 360, 160, '#5fe3ff', 0.08, 11); burst(ctx, 880, 420, 90, '#b18cff', 0.12, 5);
      skyline(ctx, 760); rooftop(ctx, W, H, { ledgeY: 880 });
      const pose = { x: 520, y: 842 + 110 * 1.35, s: 1.35, t: 1, turn: 0.45, expr: 'awe', look: [0.7, -1], headTilt: -0.1, acc: { partyHat: true }, shadow: 0, blink: false,
        legL: { x: 30, y: -40, z: 46, pitch: -0.35, kneeUp: 0.9 }, legR: { x: 56, y: -52, z: 54, pitch: -0.2, kneeUp: 0.9 }, armL: { x: -40, y: 86, hand: 'open' }, armR: { x: 46, y: -14, hand: 'hold', handRot: -2.1 },
        hold: { R: K.heldSparkler(1, 1.3, 0.75) } };
      lit(ctx, W, H, c => act(c, pose), [{ fill: '#0b1030', a: 0.16 }, { r: [520, 270, 1000], color: '#ff5fa2', a: 0.38 }, { r: [1190, 210, 1100], color: '#ffd54a', a: 0.32 }, { r: [pose.x + 80, pose.y - 260, 320], color: '#ffd27a', a: 0.35 }]);
    } },
  { id: 'P2', tc: '02:03.5', shot: 'MCU · low angle', lyric: '…hanya sesaat', expr: 'awe > wistful',
    act: 'Takjub, lalu senyum melembut saat menyadari semua ini akan hilang. Kembang api terpantul di mata.', cam: 'Push-in pelan ke wajah; fokus mata.', light: 'Key pink dari kiri atas, emas kanan atas, rim cyan; bokeh kembang api.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { stars: 60 });
      bokeh(ctx, [[300, 260, 260, '#ff5fa2', 0.45], [1500, 220, 300, '#ffd54a', 0.4], [1720, 620, 220, '#5fe3ff', 0.35], [180, 760, 200, '#b18cff', 0.3], [1180, 120, 160, '#ff8a3d', 0.3]]);
      burst(ctx, 1500, 160, 260, '#ffd54a', 0.25, 9); burst(ctx, 330, 210, 220, '#ff5fa2', 0.3, 4);
      const pose = Object.assign(C.resolve({}), { x: 900, y: 440 + K.HEAD_Y * 3.0, s: 3.0, t: 1.2, turn: 0.28, expr: ['awe', 'wistful', 0.35], look: [0.45, -1], headTilt: -0.1, acc: { partyHat: true }, blink: false,
        armR: { x: 40, y: 10, hand: 'hold', handRot: -1.95 }, armL: { x: -16, y: 96 }, hold: { R: K.heldSparkler(0.55, 2.2, 0.55) } });
      lit(ctx, W, H, c => act(c, pose), [{ fill: '#0b1030', a: 0.14 }, { lin: [0, 0, 900, 700], color: '#ff5fa2', a: 0.36 }, { lin: [W, 0, 1000, 700], color: '#ffd54a', a: 0.32 }, { lin: [W, 500, 1250, 500], color: '#5fe3ff', a: 0.4 }]);
    } },
  { id: 'P3', tc: '02:05.0', shot: 'INSERT · CU tangan', lyric: '(sparkler padam)', expr: '—',
    act: 'Sparkler di tangannya padam; percikan terakhir jatuh, asap tipis naik. Metafora: euforia itu singkat.', cam: 'Close-up statis, kedalaman ruang dangkal; langit memudar di belakang.', light: 'Cahaya jatuh drastis: dari emas > biru dingin. Ujung kawat merah bara.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { stars: 40, top: '#05081a', mid: '#0f1433', bot: '#1d2147' });
      burst(ctx, 500, 260, 220, '#ff5fa2', 0.92, 4); burst(ctx, 1400, 200, 260, '#ffd54a', 0.95, 9);
      bokeh(ctx, [[1500, 700, 240, '#5f7bff', 0.18], [300, 780, 200, '#ff8a3d', 0.12]]);
      ctx.save(); ctx.translate(1150, 760); ctx.scale(1.75, 1.75); ctx.translate(-1190, -760); // insert close-up: push in on the hand
      const cast = C.CAST.chibi; ctx.save(); ctx.lineCap = 'round';
      line(ctx, W + 60, H + 160, 1200, 770, '#0a4fb0', 168); line(ctx, W + 60, H + 160, 1200, 770, '#1690f5', 146);
      line(ctx, W + 60, H + 160, 1200, 770, 'rgba(92,192,255,0.35)', 60);
      ctx.lineCap = 'butt'; line(ctx, 1290, 846, 1206, 774, '#0a4fb0', 152); line(ctx, 1290, 846, 1206, 774, '#1384ec', 136);
      for (const k of [0.25, 0.5, 0.75]) { const mx = 1290 + (1206 - 1290) * k, my = 846 + (774 - 846) * k; line(ctx, mx - 44, my + 52, mx + 44, my - 52, 'rgba(10,73,174,0.35)', 5); } ctx.lineCap = 'round';
      ctx.restore();
      // real grip: fingertips behind the stick, palm + knuckles + thumb in front
      const ha = Math.atan2(774 - 846, 1206 - 1290), HS = 6.2, hx = 1212, hy = 780; // wrist at the cuff end, along the sleeve
      const fc = { x: hx + Math.cos(ha) * 14 * 0.88 * HS, y: hy + Math.sin(ha) * 14 * 0.88 * HS }; // centre of the fist
      const sa = ha + Math.PI / 2 + 0.25; // stick crosses the fist, pointing up
      const s0 = { x: fc.x - Math.cos(sa) * 70, y: fc.y - Math.sin(sa) * 70 };
      ctx.save(); ctx.translate(hx, hy); ctx.scale(HS, HS); C.hand(ctx, 0, 0, ha, 'hold', cast, 1, 'back'); ctx.restore();
      sparklerStick(ctx, s0.x, s0.y, sa, 0, 0, 3.2);
      ctx.save(); ctx.translate(hx, hy); ctx.scale(HS, HS); C.hand(ctx, 0, 0, ha, 'hold', cast, 1, 'front'); ctx.restore();
      glow(ctx, s0.x + Math.cos(sa) * 60 * 3.2, s0.y + Math.sin(sa) * 60 * 3.2, 90, '#ff6a2a', 0.35);
      const r = mulberry32(5); for (let i = 0; i < 6; i++) { const x = s0.x + Math.cos(sa) * 192 - 40 + r() * 90, y = s0.y + Math.sin(sa) * 192 + 30 + i * 52 + r() * 24; ctx.globalAlpha = 0.9 - i * 0.12; line(ctx, x, y, x - 4, y + 18, '#ffb347', 3); circ(ctx, x - 4, y + 20, 3); fs(ctx, '#fff3c4'); } ctx.globalAlpha = 1; ctx.restore();
      grade(ctx, '#0a1840', 0.18);
    } },
  { id: 'P4', tc: '02:06.0', shot: 'MCU · 3/4', lyric: '(jeda — haru)', expr: 'tearSmile',
    act: 'Senyum getir; satu tetes air mata. Topi pesta sudah dilepas — pesta selesai, yang tersisa adalah tujuan.', cam: 'Static, karakter sedikit off-center kiri; ruang kosong ke kanan (ke masa depan).', light: 'Key biru bulan dari kiri, sisa pink tipis di kanan; asap kembang api memenuhi langit.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { moon: [300, 170], stars: 70, bot: '#272a55' });
      burst(ctx, 1300, 240, 260, '#ff5fa2', 0.97, 6); burst(ctx, 700, 160, 200, '#ffd54a', 0.99, 2);
      const pose = { x: 800, y: 450 + K.HEAD_Y * 3.0, s: 3.0, t: 2, turn: -0.22, expr: 'tearSmile', fx: { tear: 0.62, tearSide: 1 }, look: [-0.25, 0.25], headTilt: 0.1, blink: false, armL: { x: -16, y: 96 }, armR: { x: 16, y: 96 } };
      lit(ctx, W, H, c => act(c, pose), [{ fill: '#0b1838', a: 0.18 }, { lin: [0, 300, 900, 500], color: '#8fb6ff', a: 0.42 }, { lin: [W, 300, 1000, 400], color: '#ff7ab8', a: 0.22 }]);
      grade(ctx, '#0a1840', 0.12);
    } },
  { id: 'P5', tc: '02:07.7', shot: 'MS · eye-level', lyric: 'tapi kepercayaan harus terjaga', expr: 'sincere',
    act: 'Menangkup nyala kecil berbentuk hati, melindunginya dari angin. Tatapan tulus, rahang tenang — janji pada diri & pelanggan.', cam: 'Medium shot simetris; angin & asap bergerak kanan>kiri, nyala tetap.', light: 'Key hangat dari bawah (nyala), rim biru dari belakang; warna emas = kepercayaan.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { stars: 50, bot: '#22264f' }); burst(ctx, 1500, 200, 230, '#ff5fa2', 0.99, 8);
      skyline(ctx, 820); rooftop(ctx, W, H, { ledgeY: 960, lightA: 0.35 });
      ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 14; i++) { const y = 150 + i * 62, x = (i * 173) % W; line(ctx, x, y, x - 260, y + 18, '#c7d2fe', 3); } ctx.restore();
      const pose = { x: 960, y: 330 + K.HEAD_Y * 2.5, s: 2.5, t: 3, turn: 0, expr: 'sincere', look: [0, 0.65], headTilt: 0.06, blink: false, swingAdd: -0.35,
        armL: { x: 58, y: 62, hand: 'cup' }, armR: { x: -58, y: 62, hand: 'cup' } };
      const h = handsOf(pose); const fx = (h.L.x + h.R.x) / 2, fy = Math.min(h.L.y, h.R.y) - 40;
      lit(ctx, W, H, c => { act(c, pose); heartFlame(c, fx, fy, 1.35, 3); }, [{ fill: '#0b1030', a: 0.12 }, { r: [fx, fy - 40, 620], color: '#ffb44a', a: 0.26 }, { lin: [0, 0, 700, 400], color: '#7aa2ff', a: 0.22 }]);
      heartFlame(ctx, fx, fy, 1.35, 3);
    } },
  { id: 'P6', tc: '02:09.7', shot: 'WIDE · low angle', lyric: 'Waktu terus berjalan', expr: 'realize > urgent',
    act: 'Berdiri diam sementara orang-orang bergegas melewatinya; kalender berterbangan. Ia menengadah ke jam — tersentak.', cam: 'Low angle; karakter tajam, kerumunan blur (motion smear). Kontras: dia diam, dunia bergerak.', light: 'Rim cyan dingin dari jam di langit; bayangan pekat; rambut tertiup angin.',
    draw(ctx) {
      nightSky(ctx, 0, 0, W, H, { stars: 80, top: '#04131c', mid: '#0b2a3a', bot: '#123d4f' });
      skyClock(ctx, 960, 330, 290, { min: 0.083, hour: 0.003 });
      skyline(ctx, 820, { lights: 0.6 }); ctx.fillStyle = '#0a1420'; ctx.fillRect(0, 960, W, 120);
      [[300, 300, 0.9, -0.5, 1], [1500, 420, 0.8, 0.6, 2], [1700, 220, 0.7, -0.3, 3], [180, 560, 0.75, 0.4, 4], [1320, 640, 0.65, -0.8, 5]].forEach(([x, y, s, r, d]) => calendarPage(ctx, x, y, s, r, d));
      const pose = { x: 960, y: 1010, s: 1.6, t: 4, turn: 0.1, expr: 'urgent', fx: { sweat: 1 }, look: [0, -1], headTilt: -0.08, blink: false, swingAdd: 0.9,
        armL: { x: -30, y: 70, hand: 'fist' }, armR: { x: 30, y: 70, hand: 'fist' } };
      lit(ctx, W, H, c => act(c, pose), [{ fill: '#04131c', a: 0.3 }, { r: [960, 330, 820], color: '#7ff0ff', a: 0.45 }]);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 620, H); ctx.rect(1320, 0, 600, H); ctx.clip(); rushingCrowd(ctx, W, 1130, 0, { n: 12, dir: 1, col: '#02060c' }); ctx.restore();
      grade(ctx, '#06313f', 0.12);
    } },
  { id: 'P7', tc: '02:11.5', shot: 'ECU · mata', lyric: 'kesempatan…', expr: 'fiery',
    act: 'Keputusan diambil. Alis turun tajam, gigi terkatup, api di mata. (Pikiran > emosi > aksi.)', cam: 'Extreme close-up, letterbox 2.39:1; jeda satu ketukan sebelum aksi.', light: 'Key oranye hangat dari kanan bawah (cahaya pintu kesempatan), rim cyan kiri.',
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#071827'); g.addColorStop(1, '#2a1406'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const pose = { expr: 'fiery', t: 5, turn: 0.05, blink: false, swing: 0.3 };
      lit(ctx, W, H, c => C.drawHeadAt(c, 960, 540 - 16 * 6.4 + 30, 6.4, -0.03, pose), [{ fill: '#0b0d1a', a: 0.25 }, { lin: [W, H, 900, 300], color: '#ff9a3c', a: 0.55 }, { lin: [0, 200, 700, 400], color: '#3fe0ff', a: 0.45 }]);
      letterbox(ctx, 140);
    } },
  { id: 'P8', tc: '02:13.3', shot: 'ACTION · dutch angle', lyric: '…tidak menunggu', expr: 'fiery (lari)',
    act: 'Berlari sekuat tenaga ke arah pintu cahaya yang mulai menutup; tangan meraih ke depan. Bintang jatuh menandai momen.', cam: 'Dutch angle 6°, tracking dari samping; garis kecepatan; karakter memotong diagonal frame.', light: 'Key emas kuat dari pintu (kanan), rim cyan dari kiri; percikan api mengikuti langkah.',
    draw(ctx) {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.1); ctx.scale(1.12, 1.12); ctx.translate(-W / 2, -H / 2);
      nightSky(ctx, -200, -200, W + 400, H + 400, { stars: 90 });
      shootingStar(ctx, 1250, 170, 520, -2.75);
      skyline(ctx, 780); ctx.fillStyle = '#121a33'; ctx.fillRect(-200, 900, W + 400, 400);
      lightDoor(ctx, 1640, 900, 230, 420, 0.42);
      B.hSpeed(ctx, 2, { a: 0.35, dir: 1, n: 26 });
      const rp = C.runKey('push', { speed: 0.9 });
      const pose = Object.assign({ x: 760, y: 930, s: 1.6, t: 6, turn: 0.8, expr: 'fierce', blink: false, swingAdd: 0.8 }, rp, { armR: { x: 118, y: -36, hand: 'reach', z: 30 } });
      lit(ctx, W, H, c => act(c, pose), [{ fill: '#0b1030', a: 0.22 }, { lin: [W, 500, 900, 500], color: '#ffcf6b', a: 0.6 }, { lin: [0, 300, 700, 500], color: '#3fe0ff', a: 0.35 }]);
      const r = mulberry32(9); for (let i = 0; i < 18; i++) { const x = 520 + r() * 300, y = 860 + r() * 60; ctx.globalAlpha = 0.6 + r() * 0.4; line(ctx, x, y, x - 30 - r() * 40, y + 4, '#ffcf6b', 3); } ctx.globalAlpha = 1;
      ctx.restore();
      letterbox(ctx, 90);
    } },
];
module.exports = { PANELS, handsOf, letterbox, grade, bokeh };
