'use strict';
// Stand-alone scenes for "Semangat Tahun Baru".
// S1 · 00:42 "Resolusi kau tulis dengan penuh tekad" — first-person view of the hero's hand writing in the 2027
// journal. Only the journal, the hand (dynamic tripod grip) and the pen are shown, so the shot is about the act
// of writing. The journal is turned ~9° counter-clockwise (how right-handed writers angle the page) and the
// handwriting is clipped exactly at the nib: the current line is being written.
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const { En, C, lit } = require('./kit');
const CH = require(path.join(ROOT, 'src', 'chibi'));
const { createCanvas, lerp, rgba, mixC, rr, ell, circ, fs, line, glow, text, mulberry32 } = En;

const INK = '#1e3a8a';
const LINES = [
  ['Resolusi 2027', 'title'],
  ['1. Konsisten bikin konten tiap hari', 'done'],
  ['2. Jaga kepercayaan pelanggan', 'done'],
  ['3. Strategi yang terarah', 'done'],
  ['4. Tumbuh bersama Boosteryuk', 'writing'],
];

function desk(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7a4a26'); g.addColorStop(1, '#3f2412'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = mulberry32(11);
  for (let i = 0; i < 70; i++) { const y = r() * H, a = 0.05 + r() * 0.08; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 80) ctx.lineTo(x, y + Math.sin(x / 260 + i) * 6 + (r() - 0.5) * 2); ctx.strokeStyle = rgba(r() > 0.5 ? '#2a170b' : '#a26a3a', a); ctx.lineWidth = 1 + r() * 3; ctx.stroke(); }
}

// Journal in its own frame (x right along the lines, y down), drawn after the page transform.
function journalSpread(ctx, prog) {
  const PW = 640, PH = 860;
  // cover + page block
  rr(ctx, -PW - 22, -PH / 2 - 18, PW * 2 + 44, PH + 36, 22); fs(ctx, '#1e3a8a', '#0b1a4a', 3);
  for (let i = 4; i >= 1; i--) { rr(ctx, -PW - 4 + i, -PH / 2 + i * 1.6, PW * 2 + 8 - i * 2, PH, 10); fs(ctx, i % 2 ? '#e9e1cc' : '#f3ecd9'); }
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -PW : 0;
    rr(ctx, x0, -PH / 2, PW, PH, 8); fs(ctx, '#fbf6ea');
    ctx.save(); rr(ctx, x0, -PH / 2, PW, PH, 8); ctx.clip();
    const gs = ctx.createLinearGradient(0, 0, s * 90, 0); gs.addColorStop(0, 'rgba(120,90,50,0.35)'); gs.addColorStop(1, 'rgba(120,90,50,0)'); ctx.fillStyle = gs; ctx.fillRect(s < 0 ? -90 : 0, -PH / 2, 90, PH);
    for (let y = -PH / 2 + 150; y < PH / 2 - 30; y += 62) line(ctx, x0 + 24, y, x0 + PW - 24, y, '#c9dbf1', 2);
    line(ctx, s < 0 ? -PW + 92 : 92, -PH / 2 + 20, s < 0 ? -PW + 92 : 92, PH / 2 - 20, rgba('#ef9a9a', 0.7), 2);
    ctx.restore();
  }
  line(ctx, 0, -PH / 2, 0, PH / 2, rgba('#8a6a3a', 0.45), 3);
  // left page: date + a small doodle of the brand arrow
  text(ctx, '1 Januari 2027', -PW + 120, -PH / 2 + 112, { size: 46, font: 'CAV700', color: INK, align: 'left' });
  text(ctx, 'Tahun baru, semangat baru!', -PW + 120, -PH / 2 + 212, { size: 40, font: 'CAV500', color: rgba(INK, 0.75), align: 'left' });
  ctx.save(); ctx.translate(-PW + 300, 120); ctx.rotate(-0.08); ctx.strokeStyle = rgba(INK, 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(40, -40); ctx.lineTo(70, -10); ctx.lineTo(40, 20); ctx.lineTo(70, 50); ctx.lineTo(40, 80); ctx.lineTo(-60, 80); ctx.moveTo(-90, 20); ctx.lineTo(40, 20); ctx.stroke(); ctx.restore();
  // right page: resolutions, the last line clipped at the nib
  let nib = null;
  LINES.forEach(([str, kind], i) => {
    const x = 112, y = -PH / 2 + 124 + i * 124 + (i ? 0 : -14);
    const size = kind === 'title' ? 64 : 44, font = kind === 'title' ? 'CAV700' : 'CAV500';
    if (kind === 'writing') {
      ctx.save(); ctx.font = `${size}px ${font}`; const w = ctx.measureText(str).width * prog;
      ctx.beginPath(); ctx.rect(x - 6, y - 60, w + 6, 90); ctx.clip();
      text(ctx, str, x, y, { size, font, color: INK, align: 'left', base: 'alphabetic' }); ctx.restore();
      nib = { x: x + w, y: y - 6 };
      circ(ctx, nib.x, nib.y + 2, 4.2); fs(ctx, rgba(INK, 0.9)); // fresh ink at the nib
    } else {
      text(ctx, str, x, y, { size, font, color: INK, align: 'left', base: 'alphabetic' });
      if (kind === 'title') { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.bezierCurveTo(x + 120, y + 8, x + 260, y + 20, x + 380, y + 10); ctx.strokeStyle = rgba(INK, 0.85); ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke(); }
    }
  });
  return nib;
}

// Sleeve from off-frame into the wrist (blue hoodie, ribbed cuff).
function sleeve(ctx, from, wrist, w) {
  const o = CH.OUTFIT; const ang = Math.atan2(wrist.y - from.y, wrist.x - from.x);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  ctx.lineCap = 'butt';
  line(ctx, from.x, from.y, wrist.x, wrist.y, o.topLine, w + 10); line(ctx, from.x, from.y, wrist.x, wrist.y, o.top, w);
  line(ctx, from.x + nx * w * 0.22, from.y + ny * w * 0.22, wrist.x + nx * w * 0.22, wrist.y + ny * w * 0.22, rgba(o.topL, 0.4), w * 0.35);
  line(ctx, from.x - nx * w * 0.3, from.y - ny * w * 0.3, wrist.x - nx * w * 0.3, wrist.y - ny * w * 0.3, rgba(o.topD, 0.5), w * 0.25);
  const c0 = { x: wrist.x - Math.cos(ang) * w * 0.7, y: wrist.y - Math.sin(ang) * w * 0.7 };
  line(ctx, c0.x, c0.y, wrist.x, wrist.y, o.topLine, w * 0.9 + 10); line(ctx, c0.x, c0.y, wrist.x, wrist.y, o.rib, w * 0.9);
  for (let k = 1; k < 6; k++) { const m = { x: c0.x + (wrist.x - c0.x) * k / 6, y: c0.y + (wrist.y - c0.y) * k / 6 }; line(ctx, m.x + nx * w * 0.42, m.y + ny * w * 0.42, m.x - nx * w * 0.42, m.y - ny * w * 0.42, rgba(o.topDD, 0.35), 3); }
  ctx.lineCap = 'round';
}


// ---------- close-up writing hand (dorsal view, dynamic tripod grasp) ----------
// Hand frame: origin = wrist centre, u = wrist -> fingers, v = towards the thumb. Units ~ px at k = 1.
// Tripod (research): pen pinched between the pads of thumb and index, resting on the side of the middle
// finger's distal phalanx, barrel lying in the open web space; ring + little finger curled and quiet.
const HANDP = {
  index: [[200, 32], [282, 26], [332, 40], [364, 54]], idxW: [40, 36, 31],
  middle: [[205, 6], [286, 2], [334, 22], [352, 48]], midW: [40, 35, 30],
  ring: [[194, -22], [258, -30], [282, -12]], ringW: [37, 31],
  pinky: [[178, -46], [226, -54], [246, -36]], pinkyW: [32, 27],
  thumb: [[70, 66], [172, 104], [250, 100], [318, 84]], thW: [56, 42, 36],
  nib: [448, 58], tail: [-40, 40], grip: [262, 52], nibB: [420, 57],
};
function povHand(ctx, O, ang, k, stage) {
  const sk = CH.CAST ? null : null; const cast = C.CAST.chibi; const SK = cast.skin, SD = cast.skinD, LN = cast.skinL;
  const f = { x: Math.cos(ang), y: Math.sin(ang) }, l = { x: f.y, y: -f.x };
  const P = ([u, v]) => ({ x: O.x + (f.x * u + l.x * v) * k, y: O.y + (f.y * u + l.y * v) * k });
  const finger = (pts, ws, nail, shade) => {
    const q = pts.map(P);
    for (let i = 0; i < q.length - 1; i++) { ctx.lineCap = 'round'; line(ctx, q[i].x, q[i].y, q[i + 1].x, q[i + 1].y, LN, ws[i] * k + 9); }
    for (let i = 0; i < q.length - 1; i++) line(ctx, q[i].x, q[i].y, q[i + 1].x, q[i + 1].y, shade || SK, ws[i] * k);
    // joint creases on the back of the finger
    for (let i = 1; i < q.length - 1; i++) { const a = Math.atan2(q[i + 1].y - q[i].y, q[i + 1].x - q[i].x), w = ws[i] * k * 0.32;
      ctx.strokeStyle = rgba(LN, 0.55); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(q[i].x, q[i].y, w * 0.45, w, a, -1.1, 1.1); ctx.stroke(); }
    if (nail) { const a = q[q.length - 2], b = q[q.length - 1], an = Math.atan2(b.y - a.y, b.x - a.x), w = ws[ws.length - 1] * k;
      ctx.save(); ctx.translate(lerp(a.x, b.x, 0.72), lerp(a.y, b.y, 0.72)); ctx.rotate(an);
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.38, w * 0.3, 0, 0, Math.PI * 2); fs(ctx, '#fbe3d8', rgba(LN, 0.8), 2.4);
      ctx.beginPath(); ctx.ellipse(-w * 0.08, -w * 0.08, w * 0.16, w * 0.08, 0, 0, Math.PI * 2); fs(ctx, 'rgba(255,255,255,0.7)'); ctx.restore(); }
    return q;
  };
  if (stage === 'under') { finger(HANDP.pinky, HANDP.pinkyW, false, SD); finger(HANDP.ring, HANDP.ringW, false, SD); finger(HANDP.middle, HANDP.midW, true); return; }
  if (stage === 'body') {
    // back of the hand + thenar pad, one soft shape
    const B = [[-10, -58], [80, -66], [182, -64], [206, -40], [212, -8], [214, 30], [204, 54], [176, 74], [150, 98], [92, 96], [30, 74], [-10, 60]].map(P);
    ctx.beginPath(); ctx.moveTo(B[0].x, B[0].y);
    for (let i = 1; i < B.length; i++) { const m = { x: (B[i - 1].x + B[i].x) / 2, y: (B[i - 1].y + B[i].y) / 2 }; ctx.quadraticCurveTo(B[i - 1].x, B[i - 1].y, m.x, m.y); }
    ctx.lineTo(B[B.length - 1].x, B[B.length - 1].y); ctx.closePath();
    const c0 = P([110, 10]), g = ctx.createRadialGradient(c0.x - 60, c0.y - 60, 20, c0.x, c0.y, 240 * k); g.addColorStop(0, '#ffe6d2'); g.addColorStop(0.6, SK); g.addColorStop(1, SD);
    fs(ctx, g, LN, 4.5);
    // knuckle bumps + extensor tendons (dorsal hand landmarks)
    [[200, 32], [205, 6], [194, -22], [178, -46]].forEach(([u, v], i) => { const a = P([u - 6, v]); ctx.beginPath(); ctx.ellipse(a.x, a.y, 16 * k, 11 * k, ang, 0, Math.PI * 2); fs(ctx, rgba('#ffffff', 0.32)); const t0 = P([30, v * 0.55]); ctx.strokeStyle = rgba(LN, 0.22); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.lineTo(P([u - 26, v]).x, P([u - 26, v]).y); ctx.stroke(); });
    finger(HANDP.thumb.slice(0, 2), [HANDP.thW[0]], false);
    return;
  }
  if (stage === 'thumb') return finger(HANDP.thumb.slice(1), HANDP.thW.slice(1), true);
  if (stage === 'index') return finger(HANDP.index, HANDP.idxW, true);
}
function povPen(ctx, O, ang, k) {
  const f = { x: Math.cos(ang), y: Math.sin(ang) }, l = { x: f.y, y: -f.x };
  const P = ([u, v]) => ({ x: O.x + (f.x * u + l.x * v) * k, y: O.y + (f.y * u + l.y * v) * k });
  const ps = 6.2 * k; ctx.save(); ctx.scale(ps, ps);
  const D = q => { const p = P(q); return { x: p.x / ps, y: p.y / ps }; };
  CH.penShape(ctx, D(HANDP.tail), D(HANDP.grip), D(HANDP.nibB), D(HANDP.nib)); ctx.restore();
}

function writingPOV(ctx, W, H, o = {}) {
  const prog = o.progress ?? 0.62, S = o.handScale ?? 11.5;
  desk(ctx, W, H);
  // journal: turned counter-clockwise, slightly foreshortened (camera looks down at ~70°)
  const JX = W * 0.47, JY = H * 0.5, JR = -0.16, JK = 0.9;
  ctx.save(); ctx.translate(JX + 14, JY + 20); ctx.rotate(JR); ctx.scale(1, JK); rr(ctx, -680, -450, 1360, 900, 30); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(JX, JY); ctx.rotate(JR); ctx.scale(1, JK);
  const nibL = journalSpread(ctx, prog);
  ctx.restore();
  // nib in screen space
  const cr = Math.cos(JR), sr = Math.sin(JR); const nib = { x: JX + nibL.x * cr - nibL.y * JK * sr, y: JY + nibL.x * sr + nibL.y * JK * cr };
  // right hand from the bottom-right: fingers point up-left at the nib, thumb on the lower-left of the barrel
  const ang = o.handAng ?? -2.72, k = o.handK ?? 1.22;
  const fx = Math.cos(ang), fy = Math.sin(ang), lx = fy, ly = -fx, [nu, nv] = HANDP.nib;
  const hx = nib.x - (fx * nu + lx * nv) * k, hy = nib.y - (fy * nu + ly * nv) * k;
  const handDraw = c => { const O = { x: hx, y: hy }; povHand(c, O, ang, k, 'under'); povHand(c, O, ang, k, 'body'); povHand(c, O, ang, k, 'thumb'); povPen(c, O, ang, k); povHand(c, O, ang, k, 'index'); };
  const wrist = { x: hx - fx * 20 * k, y: hy - fy * 20 * k };
  const from = { x: hx - fx * 900, y: hy - fy * 900 };
  // soft cast shadow of hand + sleeve on the paper (lamp at the top-left)
  ctx.save(); ctx.filter = 'blur(14px)'; ctx.globalAlpha = 0.28; ctx.translate(26, 34);
  const sh = createCanvas(W, H), sx = sh.getContext('2d'); sleeve(sx, from, wrist, 175); handDraw(sx); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#1a0f05'; sx.fillRect(0, 0, W, H);
  ctx.drawImage(sh, 0, 0); ctx.restore();
  lit(ctx, W, H, c => { sleeve(c, from, wrist, 175); handDraw(c); }, [{ r: [W * 0.2, H * 0.05, 1500], color: '#ffd9a0', a: 0.35 }, { lin: [W, H, W * 0.6, H * 0.5], color: '#1b0f30', a: 0.25 }]);
  // lamp glow + vignette
  glow(ctx, W * 0.22, H * 0.08, 900, '#ffcf8a', 0.18);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,0,0.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  return { nib };
}

module.exports = { writingPOV };
