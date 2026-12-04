'use strict';
// Chibi v2 hero renderer (design reference: 2026-12-04 character sheet: brown shaggy hair, big brown eyes,
// bright-blue hoodie with circuit-arrow logo, navy cargo pants with rolled cuffs, blue/white chunky sneakers).
// Re-uses the anatomical IK skeleton from character.js (geo); only proportions (BUILD) and rendering differ.
// Style: soft "3D-toy" shading, thin coloured outlines (a darker shade of each material, never black).
const { clamp, lerp, ell, circ, rr, fs, rgba, mixC, P, heartPath, starPath, sparkle, line, hash, ASSETS, mark } = require('./engine');

// Proportions measured from the reference turnaround (height ≈ 410 units): head (hair top..chin) ≈ 0.38 H,
// hoodie hem ≈ 0.34 H above the ground, ankle/cuff ≈ 0.08 H, chunky shoes ≈ 62 wide x 33 high.
const BUILD = { hipY: -122, hipW: 31, hipDY: -6, shW: 50, shY: -88, neckY: -102, headDY: -88, headS: 0.8, Lup: 48, Lfore: 46, Lthigh: 50, Lshin: 48, foot: { x: 1.3, xs: 1.5, y: 1.8 }, mouthX: 57, mouthY: 46, stance: 33 };
const CAST = {
  rig: 'chibi', style: 'chibi', outfit: 'bluehoodie', build: BUILD,
  skin: '#fcd6ba', skinD: '#f1ad8b', skinL: '#cc8668', blushC: '#f7907f',
  hair: '#5b2e1f', hairM: '#7a4330', hairH: '#b5764f', hairD: '#3a1a10', hairL: '#2a120a',
  iris: '#8a4a26', irisD: '#3a170a', irisL: '#d08a4c', pupilC: '#1d0d07', lash: '#1e110e', brow: '#3e1d12', lip: '#6a2a1c',
};
const OUTFIT = {
  top: '#1690f5', topL: '#5cc0ff', topD: '#0b67d6', topDD: '#0a49ae', topLine: '#0a4fb0', rib: '#1384ec',
  pants: '#26315a', pantsL: '#3a4a84', pantsD: '#161d3a', pantsLine: '#0e1430',
  shoe: '#1673ea', shoeL: '#4a98f7', shoeD: '#0b52c4', shoeW: '#f6f8fd', shoeWD: '#c7d0e6', shoeLine: '#0b3a8f',
  logo: '#f2fbff', logoGlow: '#8fdcff', string: '#d6efff',
};
const LW = 2.4; // base outline width (character units)
const HEAD_R = 70; // radius used to project facial features around the head

// ---------- helpers ----------
function segN(a, b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d; if (nx * -0.75 + ny * -0.66 < 0) { nx = -nx; ny = -ny; } return { nx, ny }; }
function jointPath(ctx, A, B, C, ext = 0) {
  const ab = Math.hypot(B.x - A.x, B.y - A.y) || 1, bc = Math.hypot(C.x - B.x, C.y - B.y) || 1;
  const r = Math.min(14, ab * 0.35, bc * 0.35);
  const p1 = { x: B.x + (A.x - B.x) * r / ab, y: B.y + (A.y - B.y) * r / ab }, p2 = { x: B.x + (C.x - B.x) * r / bc, y: B.y + (C.y - B.y) * r / bc };
  const Ce = { x: C.x + (C.x - B.x) / bc * ext, y: C.y + (C.y - B.y) / bc * ext };
  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(p1.x, p1.y); ctx.quadraticCurveTo(B.x, B.y, p2.x, p2.y); ctx.lineTo(Ce.x, Ce.y);
  return Ce;
}
// Soft tube: outline, base, light band toward the key light (upper-left), shade band opposite.
function tube(ctx, A, B, C, w, col, light, shade, lineC, cap = 'round', ext = 0) {
  ctx.lineCap = cap; ctx.lineJoin = 'round';
  jointPath(ctx, A, B, C, ext); ctx.strokeStyle = lineC; ctx.lineWidth = w + LW * 2; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  for (const [a, b] of [[A, B], [B, C]]) {
    const n = segN(a, b), L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 2) continue;
    const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
    const a2 = { x: a.x + ux * Math.min(6, L * 0.2), y: a.y + uy * Math.min(6, L * 0.2) }, b2 = { x: b.x - ux * Math.min(4, L * 0.15), y: b.y - uy * Math.min(4, L * 0.15) };
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a2.x + n.nx * w * 0.2, a2.y + n.ny * w * 0.2); ctx.lineTo(b2.x + n.nx * w * 0.2, b2.y + n.ny * w * 0.2); ctx.strokeStyle = rgba(light, 0.32); ctx.lineWidth = w * 0.46; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a2.x - n.nx * w * 0.28, a2.y - n.ny * w * 0.28); ctx.lineTo(b2.x - n.nx * w * 0.28, b2.y - n.ny * w * 0.28); ctx.strokeStyle = rgba(shade, 0.4); ctx.lineWidth = w * 0.3; ctx.stroke();
  }
  ctx.lineCap = 'round';
  return Math.atan2(C.y - B.y, C.x - B.x);
}
function ptOn(A, B, k) { return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }; }

// ---------- hoodie print: the "B" circuit-trident mark, white with a soft cyan glow ----------
function logo(ctx, x, y, s, o, a = 1) {
  if (o.noLogo) return;
  if (ASSETS.mark) { mark(ctx, x, y, 40 * s, { mono: o.logo, glow: o.logoGlow, alpha: a }); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; // vector fallback of the same mark
  ctx.strokeStyle = o.logo; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'miter';
  ctx.beginPath(); ctx.moveTo(-14, -11); ctx.lineTo(12, -11); ctx.lineTo(17, -4); ctx.lineTo(10, 3); ctx.lineTo(17, 9); ctx.lineTo(11, 15); ctx.lineTo(-15, 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(10, 2); ctx.stroke();
  for (const yy of [-11, 15]) { ctx.beginPath(); ctx.arc(-16, yy, 2.6, 0, Math.PI * 2); ctx.fillStyle = o.logo; ctx.fill(); }
  ctx.restore();
}

// ---------- hands: articulated skeleton ----------
// Palm + 4 fingers x 3 phalanges (proximal / middle / distal) + thumb (metacarpal / proximal / distal).
// Bones live in a small 3D hand space: x along the forearm, y across the knuckles (index on the thumb side),
// z toward the palm. Each pose sets per-joint flexion; fingers curl toward the palm, so a grip wraps
// around the held object. The hand is seen in a 3/4 dorsal view (roll ROLL): back of the hand toward camera,
// curled middle/distal phalanges and the thumb tip show on the palm side. Two layers let a held prop sit
// between the fingertips (back layer) and the palm/knuckles (front layer).
const ROLL = 0.55, CR = Math.cos(ROLL), SR = Math.sin(ROLL);
const FINGERS = [ // name, knuckle y, length per phalanx, width, splay
  ['index', 7.8, [8.0, 5.4, 4.4], 6.2, 0.16], ['middle', 2.7, [8.8, 6.0, 4.7], 6.4, 0.05],
  ['ring', -2.5, [8.2, 5.6, 4.4], 6.0, -0.07], ['pinky', -7.4, [6.6, 4.5, 3.8], 5.2, -0.2],
];
const FIST = [1.5, 1.7, 1.05], GRIP = [1.25, 1.45, 0.95], STRAIGHT = [0.04, 0.06, 0.04];
const HAND_POSES = {
  open: { f: [[0.22, 0.32, 0.2], [0.26, 0.36, 0.22], [0.32, 0.4, 0.25], [0.4, 0.45, 0.28]], spread: 0.7, thumb: 'rest' },
  reach: { f: [STRAIGHT, STRAIGHT, [0.06, 0.08, 0.05], [0.1, 0.1, 0.06]], spread: 1.9, thumb: 'out' },
  fist: { f: [FIST, FIST, FIST, FIST], spread: 0.15, thumb: 'across' },
  // cylindrical power grip: fingers wrap the object, flexion increases from index to little finger (object lies
  // obliquely across the palm, from the hypothenar to the index knuckle); thumb flexed around the far side.
  hold: { f: [[1.1, 1.3, 0.85], [1.2, 1.4, 0.92], [1.3, 1.48, 0.98], [1.42, 1.55, 1.05]], spread: 0.08, thumb: 'wrap', grip: { c: [13, 0.5, 6.5], axis: [0.55, 0.83] } },
  // dynamic tripod: pen pinched between thumb and index pads, resting on the side of the middle finger's last
  // joint and in the open web space; ring + little finger flexed and quiet as the stable base.
  pen: { f: [[0.3, 0.42, 0.22], [0.66, 0.88, 0.5], [1.2, 1.4, 0.95], [1.32, 1.48, 1.0]], spread: 0.15, thumb: 'pinch', pen: true },
  // flat object (phone, book): palm behind, fingers wrap the edge, thumb on the front face.
  flat: { f: [[0.55, 0.75, 0.45], [0.6, 0.8, 0.5], [0.66, 0.85, 0.5], [0.72, 0.9, 0.55]], spread: 0.15, thumb: 'rest', palmView: true, flat: true, grip: { c: [16, 0, 3], axis: [1, 0] } },
  point: { f: [STRAIGHT, FIST, FIST, FIST], spread: 0.3, thumb: 'across' },
  one: { f: [STRAIGHT, FIST, FIST, FIST], spread: 0.3, thumb: 'across' },
  thumb: { f: [FIST, FIST, FIST, FIST], spread: 0.15, thumb: 'up' },
  peace: { f: [STRAIGHT, STRAIGHT, FIST, FIST], spread: 1.7, thumb: 'across' },
  three: { f: [STRAIGHT, STRAIGHT, STRAIGHT, FIST], spread: 1.3, thumb: 'across' },
  ok: { f: [[0.75, 0.95, 0.65], [0.12, 0.1, 0.06], [0.16, 0.12, 0.08], [0.22, 0.16, 0.1]], spread: 1.2, thumb: 'pinch' },
  cup: { f: [[0.55, 0.5, 0.35], [0.55, 0.5, 0.35], [0.6, 0.55, 0.38], [0.66, 0.6, 0.4]], spread: 0.25, thumb: 'rest', palmView: true },
};
const proj = (q, sd) => ({ x: q.x, y: q.y * CR + sd * q.z * SR });
function fingerChain(base, splay, lens, flex) {
  const d0 = { x: Math.cos(splay), y: Math.sin(splay) }; const pts = [base]; let A = 0, p = base;
  for (let i = 0; i < 3; i++) { A += flex[i]; const d = { x: d0.x * Math.cos(A), y: d0.y * Math.cos(A), z: Math.sin(A) }; p = { x: p.x + d.x * lens[i], y: p.y + d.y * lens[i], z: p.z + d.z * lens[i] }; pts.push(p); }
  return pts;
}
function thumbChain(mode, sd, up, indexTip, indexDip) {
  const B = { x: 4, y: 8.4 * sd, z: 3 }; const L = [6.6, 5.4, 4.6];
  let dirs;
  if (mode === 'out') dirs = [[0.62, 0.78 * sd, 0.1], [0.7, 0.7 * sd, 0.15], [0.78, 0.58 * sd, 0.2]];
  else if (mode === 'rest') dirs = [[0.7, 0.55 * sd, 0.45], [0.82, 0.25 * sd, 0.52], [0.88, 0.05 * sd, 0.48]];
  else if (mode === 'across') dirs = [[0.6, 0.1 * sd, 0.8], [0.42, -0.62 * sd, 0.66], [0.15, -0.95 * sd, 0.28]];
  else if (mode === 'wrap') dirs = [[0.6, 0.15 * sd, 0.79], [0.55, -0.45 * sd, 0.7], [0.35, -0.8 * sd, 0.48]];
  else if (mode === 'up') { const ux = Math.cos(up), uy = Math.sin(up); dirs = [[0.45 + ux * 0.4, uy * 0.6 + 0.3 * sd, 0.2], [ux, uy, 0.05], [ux, uy, 0]]; }
  else if (mode === 'pinch') { // thumb tip meets the index fingertip
    const T0 = indexTip || { x: 24, y: 6 * sd, z: 10 }; const T = indexDip ? { x: lerp(indexDip.x, T0.x, 0.55), y: lerp(indexDip.y, T0.y, 0.55) + 1.5 * sd, z: lerp(indexDip.z, T0.z, 0.55) + 3 } : T0; const v = { x: T.x - B.x, y: T.y - B.y, z: T.z - B.z + 2 }; const d = Math.hypot(v.x, v.y, v.z) || 1;
    const k = Math.min(1, (L[0] + L[1] + L[2]) / d); const u = { x: v.x / d, y: v.y / d, z: v.z / d };
    dirs = [[u.x * 0.8, u.y + 0.35 * sd, u.z], [u.x, u.y, u.z], [u.x, u.y - 0.25 * sd, u.z]].map(q => q.map(c => c * k));
  }
  const pts = [B]; let p = B;
  dirs.forEach((dd, i) => { const n = Math.hypot(...dd) || 1; p = { x: p.x + dd[0] / n * L[i], y: p.y + dd[1] / n * L[i], z: p.z + dd[2] / n * L[i] }; pts.push(p); });
  return pts;
}
const HAND_S = 0.88;
// Joint positions (hand space, projected) for a pose: wrist -> MCP -> PIP -> DIP -> tip per finger, CMC -> MCP -> IP -> tip for the thumb.
function handBones(type, sd, ang) {
  const H = HAND_POSES[type] || HAND_POSES.open; const up = -Math.PI / 2 - ang;
  const fingers = FINGERS.map(([name, ky, lens, w, splay], i) => {
    const base = { x: 18, y: ky * sd, z: 1.5 }; const sp = splay * sd * H.spread;
    const pts3 = fingerChain(base, sp, lens, H.f[i]); return { name, w, pts3, pts: pts3.map(q => proj(q, sd)), flex: H.f[i] };
  });
  const thumb3 = thumbChain(H.thumb, sd, up, fingers[0].pts3[3], fingers[0].pts3[2]);
  return { fingers, thumb: thumb3.map(q => proj(q, sd)), thumb3 };
}
// Grip frame in the caller's space: centre of the grasp and the object's axis (pointing to the thumb side).
function gripFrame(x, y, ang, type, side) {
  const H = HAND_POSES[type] || HAND_POSES.hold; const G = H.grip || HAND_POSES.hold.grip; const sd = side < 0 ? -1 : 1;
  const c = proj({ x: G.c[0], y: G.c[1] * sd, z: G.c[2] }, sd), a = { x: G.axis[0], y: G.axis[1] * sd * CR };
  const ca = Math.cos(ang), sa = Math.sin(ang);
  return { x: x + (c.x * ca - c.y * sa) * HAND_S, y: y + (c.x * sa + c.y * ca) * HAND_S, axis: ang + Math.atan2(a.y, a.x) };
}
// Bone overlay for model sheets: metacarpals from the wrist, phalanges, joints as dots.
function handRig(ctx, x, y, ang, type, side, o = {}) {
  const sd = side < 0 ? -1 : 1; const { fingers, thumb } = handBones(type, sd, ang);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(HAND_S, HAND_S);
  const W0 = { x: 0, y: 0 }; const bone = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = o.dark || '#475569'; ctx.lineWidth = o.w || 2.6; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = o.light || '#f1f5f9'; ctx.lineWidth = (o.w || 2.6) * 0.45; ctx.stroke(); };
  const dot = q => { ctx.beginPath(); ctx.arc(q.x, q.y, o.r || 1.6, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = o.dark || '#475569'; ctx.lineWidth = 0.9; ctx.stroke(); };
  for (const f of fingers) { bone(W0, f.pts[0]); for (let i = 0; i < 3; i++) bone(f.pts[i], f.pts[i + 1]); }
  bone(W0, thumb[0]); for (let i = 0; i < 3; i++) bone(thumb[i], thumb[i + 1]);
  dot(W0); for (const f of fingers) f.pts.forEach(dot); thumb.forEach(dot);
  ctx.restore();
}
function hand(ctx, x, y, ang, type, cast, side, layer) {
  const sk = cast.skin, ln = cast.skinL, sd = side < 0 ? -1 : 1;
  const H = HAND_POSES[type] || HAND_POSES.open;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(HAND_S, HAND_S);
  const { fingers, thumb } = handBones(type, sd, ang);
  const palmView = !!H.palmView;
  const seg = (a, b, w, pass) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineCap = 'round'; ctx.strokeStyle = pass ? sk : ln; ctx.lineWidth = pass ? w : w + LW * 1.5; ctx.stroke(); };
  const TW = 6.6; // thumb width
  const drawSegs = (pts, w, from, to) => { for (const pass of [0, 1]) for (let i = from; i < to; i++) seg(pts[i], pts[i + 1], w * (1 - i * 0.06), pass); };
  const crease = (pts, i, w) => { const a = pts[i - 1], b = pts[i], c = pts[i + 1]; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1; const nx = -dy / d, ny = dx / d; line(ctx, b.x + nx * w * 0.32, b.y + ny * w * 0.32, b.x - nx * w * 0.1, b.y - ny * w * 0.1, rgba(ln, 0.55), 1.2); };
  const nail = (f) => { const a = f.pts[2], b = f.pts[3]; const A = f.flex[0] + f.flex[1] + f.flex[2]; if (A > 1.6 || palmView) return; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2.5) return; ctx.save(); ctx.translate(lerp(a.x, b.x, 0.62), lerp(a.y, b.y, 0.62)); ctx.rotate(Math.atan2(dy, dx)); rr(ctx, -d * 0.3, -f.w * 0.27, d * 0.6, f.w * 0.5, f.w * 0.22); fs(ctx, rgba('#fff3ea', 0.85), rgba(ln, 0.5), 0.9); ctx.restore(); };
  const palm = () => {
    const P0 = [{ x: 0, y: -7.2 * sd, z: 1 }, { x: 0, y: 7.4 * sd, z: 1 }, { x: 10, y: 10.6 * sd, z: 0 }, { x: 20, y: 10.4 * sd, z: 0.5 }, { x: 21, y: 0, z: 0 }, { x: 20, y: -9.8 * sd, z: 0.5 }, { x: 18, y: -10 * sd, z: 6 }, { x: 8, y: -9.4 * sd, z: 6 }].map(q => proj(q, sd));
    const pathP = () => { ctx.beginPath(); const n = P0.length; ctx.moveTo((P0[n - 1].x + P0[0].x) / 2, (P0[n - 1].y + P0[0].y) / 2); for (let i = 0; i < n; i++) { const a = P0[i], b = P0[(i + 1) % n]; ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); } ctx.closePath(); };
    pathP(); fs(ctx, sk, ln, LW * 1.5); pathP(); ctx.fillStyle = sk; ctx.fill();
    ctx.save(); pathP(); ctx.clip(); const g = ctx.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, rgba('#ffffff', 0.18)); g.addColorStop(1, rgba(cast.skinD, 0.45)); ctx.fillStyle = g; ctx.fillRect(-4, -16, 30, 32);
    if (!palmView) for (const f of fingers) { const b = f.pts[0]; line(ctx, 7, b.y * 0.7, 15, b.y * 0.92, rgba(cast.skinD, 0.35), 1.6); } // tendons on the back of the hand
    else { ctx.beginPath(); ctx.moveTo(6, 7 * sd); ctx.quadraticCurveTo(12, 0, 17, -6 * sd); fs(ctx, null, rgba(ln, 0.4), 1.4); } // palm crease
    ctx.restore();
  };
  // layer split: back = curled middle/distal phalanges (+ thumb when it wraps behind); front = palm, knuckles, rest
  const curled = f => f.flex[0] > 0.9;
  const wantBack = layer !== 'front', wantFront = layer !== 'back';
  if (H.pen) {
    const [ix, mid, rng, pk] = fingers; const { thumb3 } = handBones(type, sd, ang);
    for (const f of [pk, rng]) { drawSegs(f.pts, f.w, 1, 3); }
    palm();
    for (const f of [pk, rng]) { drawSegs(f.pts, f.w, 0, 1); circ(ctx, f.pts[1].x, f.pts[1].y, f.w * 0.42); fs(ctx, rgba('#ffffff', 0.18)); }
    drawSegs(mid.pts, mid.w, 0, 3); crease(mid.pts, 1, mid.w); crease(mid.pts, 2, mid.w);
    const { tail, gripA, nibB, tip } = penPoints(type, sd, ang);
    penShape(ctx, tail, gripA, nibB, tip);
    drawSegs(ix.pts, ix.w, 0, 3); crease(ix.pts, 1, ix.w); crease(ix.pts, 2, ix.w); nail(ix);
    drawSegs(thumb, TW, 0, 3); crease(thumb, 2, TW); nail({ pts: [thumb[1], thumb[1], thumb[2], thumb[3]], w: TW, flex: [0, 0, 0] });
    for (const f of fingers) { const b = f.pts[0]; circ(ctx, b.x - 1, b.y, f.w * 0.3); fs(ctx, rgba('#ffffff', 0.22)); }
    ctx.restore(); return;
  }
  if (!palmView) {
    if (wantBack) {
      if (H.thumb === 'wrap' || H.thumb === 'across' || H.thumb === 'pinch') { drawSegs(thumb, TW, 0, 3); }
      for (const f of [...fingers].reverse()) if (curled(f)) { drawSegs(f.pts, f.w, 1, 3); crease(f.pts, 2, f.w); }
    }
    if (wantFront) {
      if (H.thumb === 'out' || H.thumb === 'rest' || H.thumb === 'up') { drawSegs(thumb, TW, 0, 3); crease(thumb, 2, TW); }
      palm();
      for (const f of [...fingers].reverse()) {
        if (curled(f)) { drawSegs(f.pts, f.w, 0, 1); circ(ctx, f.pts[1].x, f.pts[1].y, f.w * 0.42); fs(ctx, rgba('#ffffff', 0.18)); }
        else { drawSegs(f.pts, f.w, 0, 3); crease(f.pts, 1, f.w); crease(f.pts, 2, f.w); nail(f); }
      }
      // knuckle bumps
      for (const f of fingers) { const b = f.pts[0]; circ(ctx, b.x - 1, b.y, f.w * 0.3); fs(ctx, rgba('#ffffff', 0.22)); }
      if (H.thumb === 'across' || H.thumb === 'wrap' || H.thumb === 'pinch') { // thumb tip peeks over the curled fingers
        const t2 = thumb[2], t3 = thumb[3]; for (const pass of [0, 1]) seg(t2, t3, TW * 0.92, pass); nail({ pts: [thumb[1], thumb[1], t2, t3], w: TW, flex: [0, 0, 0] });
      }
    }
  } else if (H.flat) { // phone / book: palm behind, fingertips wrap over the far edge, thumb on the front face
    if (wantBack) { palm(); for (const f of fingers) drawSegs(f.pts, f.w, 0, 2); }
    if (wantFront) { for (const f of fingers) { drawSegs(f.pts, f.w, 2, 3); } drawSegs(thumb, TW, 1, 3); crease(thumb, 2, TW); nail({ pts: [thumb[1], thumb[1], thumb[2], thumb[3]], w: TW, flex: [0, 0, 0] }); }
  } else { // palm toward camera (cupping): palm first, fingers curl toward the viewer
    if (wantBack) { palm(); }
    if (wantFront) { for (const f of fingers) { drawSegs(f.pts, f.w, 0, 3); crease(f.pts, 1, f.w); crease(f.pts, 2, f.w); } drawSegs(thumb, TW, 0, 3); crease(thumb, 2, TW); }
  }
  ctx.restore();
}
// Pen geometry (hand space, projected): rests in the web space, passes the thumb-index pinch, nib beyond the tips.
function penPoints(type, sd, ang) {
  const { fingers, thumb3 } = handBones(type, sd, ang); const ix = fingers[0];
  const W3 = { x: 5, y: 11.5 * sd, z: -5 }, Pt = { x: (ix.pts3[3].x + thumb3[3].x) / 2, y: (ix.pts3[3].y + thumb3[3].y) / 2, z: (ix.pts3[3].z + thumb3[3].z) / 2 };
  const dv = { x: Pt.x - W3.x, y: Pt.y - W3.y, z: Pt.z - W3.z }, dl = Math.hypot(dv.x, dv.y, dv.z) || 1; const u = { x: dv.x / dl, y: dv.y / dl, z: dv.z / dl };
  const at = k => proj({ x: Pt.x + u.x * k, y: Pt.y + u.y * k, z: Pt.z + u.z * k }, sd);
  return { tail: at(-dl - 22), gripA: at(-5), nibB: at(9), tip: at(17) };
}
// Nib position in the caller's space for a hand drawn at (x, y, ang) — used to put the nib on the paper.
function penNib(x, y, ang, side) { const sd = side < 0 ? -1 : 1; const t = penPoints('pen', sd, ang).tip; const c = Math.cos(ang), s = Math.sin(ang); return { x: x + (t.x * c - t.y * s) * HAND_S, y: y + (t.x * s + t.y * c) * HAND_S }; }
// Pen in hand space: barrel from the tail to the grip section, rubber grip, metal cone, nib point.
function penShape(ctx, tail, gripA, nibB, tip) {
  const seg = (a, b, w, col, lw = 1.4, lc = '#0b1222') => { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = lc; ctx.lineWidth = w + lw * 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  seg(tail, gripA, 3.9, '#1e3a8a'); // barrel (brand navy)
  ctx.beginPath(); ctx.moveTo(lerp(tail.x, gripA.x, 0.05), lerp(tail.y, gripA.y, 0.05) - 1); ctx.lineTo(lerp(tail.x, gripA.x, 0.95), lerp(tail.y, gripA.y, 0.95) - 1); ctx.strokeStyle = rgba('#93c5fd', 0.55); ctx.lineWidth = 1.2; ctx.stroke();
  seg(lerp2(tail, gripA, 0.02), lerp2(tail, gripA, 0.2), 4.2, '#22d3ee'); // cap / clip accent
  seg(gripA, nibB, 3.8, '#334155');
  ctx.beginPath(); const dx = tip.x - nibB.x, dy = tip.y - nibB.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * 1.7, ny = dx / d * 1.7;
  ctx.moveTo(nibB.x + nx, nibB.y + ny); ctx.lineTo(tip.x, tip.y); ctx.lineTo(nibB.x - nx, nibB.y - ny); ctx.closePath(); fs(ctx, '#cbd5e1', '#0b1222', 1);
}
function lerp2(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; }
const GRIP_TYPES = new Set(['hold', 'fist', 'pen', 'flat']);

// ---------- shoes: chunky blue sneaker, thick white sole, white toe cap / laces / side stripe ----------
function shoe(ctx, Lg, o, back) {
  const A = Lg.H, ca = Math.cos(Lg.a), sa = Math.sin(Lg.a);
  const pts = Lg.pts.map(q => ({ x: A.x + q.x * ca - q.y * sa, y: A.y + q.x * sa + q.y * ca }));
  const n = pts.length;
  const path = () => {
    ctx.beginPath(); const m0 = { x: (pts[n - 1].x + pts[0].x) / 2, y: (pts[n - 1].y + pts[0].y) / 2 }; ctx.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); }
    ctx.closePath();
  };
  const heel = pts[0], toe = pts[8]; const ang = Math.atan2(toe.y - heel.y, toe.x - heel.x); const len = Math.hypot(toe.x - heel.x, toe.y - heel.y);
  const prof = Math.abs(Lg.w || 0); // 0 front view .. 1 profile
  path(); fs(ctx, o.shoe, o.shoeLine, LW * 2);
  ctx.save(); path(); ctx.clip();
  ctx.save(); ctx.translate(heel.x, heel.y); ctx.rotate(ang); // x along heel->toe, y down (sole at y≈0)
  const gU = ctx.createLinearGradient(0, -46, 0, -8); gU.addColorStop(0, o.shoeL); gU.addColorStop(1, o.shoeD); ctx.fillStyle = gU; ctx.globalAlpha = 0.5; ctx.fillRect(-60, -70, len + 120, 62); ctx.globalAlpha = 1;
  if (!back) { // toe cap: front-centre when seen from the front, at the toe end in profile
    ell(ctx, len * lerp(0.5, 0.84, prof), -12, len * lerp(0.42, 0.24, prof), lerp(13, 12, prof)); fs(ctx, o.shoeW);
    ell(ctx, len * lerp(0.5, 0.84, prof), -12, len * lerp(0.42, 0.24, prof), lerp(13, 12, prof)); fs(ctx, null, o.shoeWD, 1.4);
  } else { ell(ctx, len * 0.5, -13, len * 0.36, 13); fs(ctx, o.shoeW); }
  if (prof > 0.25 && !back) { ctx.globalAlpha = clamp((prof - 0.25) * 2); ctx.beginPath(); ctx.moveTo(len * 0.16, -14); ctx.quadraticCurveTo(len * 0.42, -30, len * 0.62, -20); ctx.quadraticCurveTo(len * 0.42, -19, len * 0.24, -10); ctx.closePath(); fs(ctx, o.shoeW); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.shoeW; ctx.fillRect(-60, -11, len + 120, 30);
  line(ctx, -60, -11, len + 60, -11, o.shoeWD, 1.6);
  ctx.fillStyle = o.shoeWD; ctx.fillRect(-60, -3, len + 120, 30);
  ctx.restore(); ctx.restore();
  path(); fs(ctx, null, o.shoeLine, LW);
  if (!back) { // laces just below the trouser cuff
    const fwd = pts[8].x > pts[0].x ? 1 : -1;
    ctx.save(); ctx.translate(A.x + lerp(0, 12, prof) * fwd, A.y + 2); ctx.rotate(Lg.a);
    const wx = lerp(11, 7, prof);
    for (let i = 0; i < 3; i++) { const yy = i * 5, xx = i * prof * 6 * fwd; line(ctx, -wx + xx, yy, wx + xx, yy + 1.5, o.shoeW, 2.8); }
    ctx.restore();
  }
}

// ---------- legs & pelvis ----------
function leg(ctx, Lg, side, o, far, st, back) {
  const col = far ? mixC(o.pants, '#0b1222', 0.18) : o.pants;
  const w = 50;
  tube(ctx, Lg.S, Lg.E, Lg.H, w, col, o.pantsL, o.pantsD, o.pantsLine, 'butt', 0);
  const kn = Lg.E; ctx.beginPath(); ctx.arc(kn.x, kn.y + 4, 9, 0.35 * Math.PI, 0.75 * Math.PI); fs(ctx, null, rgba(o.pantsLine, 0.5), 2);
  // rolled cuff resting on the shoe
  const dxs = Lg.H.x - Lg.E.x, dys = Lg.H.y - Lg.E.y, dl = Math.hypot(dxs, dys) || 1;
  const c0 = { x: Lg.H.x - dxs / dl * 11, y: Lg.H.y - dys / dl * 11 }, c1 = { x: Lg.H.x + dxs / dl * 2, y: Lg.H.y + dys / dl * 2 };
  ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.strokeStyle = o.pantsLine; ctx.lineWidth = w + 4 + LW * 2; ctx.stroke();
  ctx.strokeStyle = mixC(col, o.pantsL, 0.45); ctx.lineWidth = w + 4; ctx.stroke();
  const cm = ptOn(c0, c1, 0.45); const nx = -dys / dl, ny = dxs / dl;
  ctx.beginPath(); ctx.moveTo(cm.x + nx * (w / 2 + 2), cm.y + ny * (w / 2 + 2)); ctx.lineTo(cm.x - nx * (w / 2 + 2), cm.y - ny * (w / 2 + 2)); fs(ctx, null, rgba(o.pantsLine, 0.55), 1.8);
  ctx.lineCap = 'round';
  // cargo pocket on the outer thigh (moves to the middle of the leg seen from the side)
  const prof = clamp(Math.abs(st) * 1.25);
  const outer = back ? -side : side;
  const m = ptOn(Lg.S, Lg.E, 0.66); const tx = Lg.E.x - Lg.S.x, ty = Lg.E.y - Lg.S.y, tl = Math.hypot(tx, ty) || 1;
  const pnx = -ty / tl, pny = tx / tl;
  const sgn = (pnx * outer) >= 0 ? 1 : -1; const off = w * 0.34 * (1 - prof) * sgn;
  ctx.save(); ctx.translate(m.x + pnx * off, m.y + pny * off); ctx.rotate(Math.atan2(ty, tx) - Math.PI / 2);
  const pw = 22 - 7 * (1 - prof), ph = 30;
  rr(ctx, -pw / 2, -ph / 2, pw, ph, 4); fs(ctx, mixC(col, o.pantsD, 0.3), o.pantsLine, 1.8);
  rr(ctx, -pw / 2 - 1, -ph / 2 - 2, pw + 2, 9, 3); fs(ctx, mixC(col, o.pantsL, 0.25), o.pantsLine, 1.8);
  circ(ctx, 0, -ph / 2 + 3, 1.8); fs(ctx, o.pantsLine);
  ctx.restore();
}
function pelvis(ctx, o, back) {
  const path = () => { ctx.beginPath(); ctx.moveTo(-57, -30); ctx.lineTo(57, -30); ctx.lineTo(57, 2); ctx.quadraticCurveTo(30, 16, 2, 13); ctx.quadraticCurveTo(-30, 16, -57, 2); ctx.closePath(); };
  path(); fs(ctx, o.pants, o.pantsLine, LW * 2); path(); fs(ctx, o.pants);
  if (!back) { line(ctx, 0, -14, 2, 11, rgba(o.pantsLine, 0.65), 2); ctx.beginPath(); ctx.moveTo(-46, -14); ctx.quadraticCurveTo(-36, -4, -38, 6); ctx.moveTo(46, -14); ctx.quadraticCurveTo(36, -4, 38, 6); fs(ctx, null, rgba(o.pantsLine, 0.55), 2); }
  else { for (const sx of [-1, 1]) { rr(ctx, sx * 26 - 15, -12, 30, 18, 5); fs(ctx, null, rgba(o.pantsLine, 0.7), 2); line(ctx, sx * 26 - 13, -8, sx * 26 + 13, -8, rgba(o.pantsLine, 0.45), 1.6); } line(ctx, 0, -14, 0, 11, rgba(o.pantsLine, 0.55), 2); }
}

// ---------- torso: hoodie ----------
function bodyPath(ctx) {
  ctx.beginPath(); ctx.moveTo(-54, -12);
  ctx.quadraticCurveTo(-63, -50, -61, -80); ctx.quadraticCurveTo(-58, -103, -30, -106);
  ctx.lineTo(30, -106); ctx.quadraticCurveTo(58, -103, 61, -80);
  ctx.quadraticCurveTo(63, -50, 54, -12); ctx.quadraticCurveTo(0, -6, -54, -12); ctx.closePath();
}
function torso(ctx, p, o, cast, swing, st, back) {
  const face = Math.sign(st) || 0, prof = clamp(Math.abs(st) * 1.25);
  if (!back && prof > 0.35) { const k = clamp((prof - 0.35) * 2.5); ell(ctx, -face * (44 + 20 * k), -92, 12 + 22 * k, 10 + 20 * k, -face * 0.4); fs(ctx, o.topD, o.topLine, LW * 2); ell(ctx, -face * (44 + 18 * k), -96, 6 + 12 * k, 5 + 11 * k, -face * 0.4); fs(ctx, rgba(o.topDD, 0.35)); }
  bodyPath(ctx); fs(ctx, o.top, o.topLine, LW * 2);
  ctx.save(); bodyPath(ctx); ctx.clip();
  const g = ctx.createLinearGradient(-64, 0, 64, 0); g.addColorStop(0, rgba(o.topL, 0.6)); g.addColorStop(0.42, rgba(o.topL, 0)); g.addColorStop(0.68, rgba(o.topD, 0)); g.addColorStop(1, rgba(o.topD, 0.75));
  ctx.fillStyle = g; ctx.fillRect(-70, -120, 140, 130);
  const gv = ctx.createLinearGradient(0, -106, 0, -12); gv.addColorStop(0, rgba(o.topDD, 0.25)); gv.addColorStop(0.25, rgba(o.topDD, 0)); gv.addColorStop(0.8, rgba(o.topDD, 0)); gv.addColorStop(1, rgba(o.topDD, 0.3));
  ctx.fillStyle = gv; ctx.fillRect(-70, -120, 140, 130);
  ctx.fillStyle = o.rib; ctx.fillRect(-70, -27, 140, 30);
  for (let x = -58; x <= 58; x += 6) line(ctx, x, -25, x, -9, rgba(o.topDD, 0.3), 1.3);
  line(ctx, -70, -27, 70, -27, rgba(o.topLine, 0.6), 1.8);
  ctx.beginPath(); ctx.moveTo(-48, -72); ctx.quadraticCurveTo(-40, -54, -46, -34); ctx.moveTo(50, -68); ctx.quadraticCurveTo(42, -50, 48, -34); fs(ctx, null, rgba(o.topDD, 0.3), 2);
  if (back) {
    logo(ctx, -1, -34, 1.3, o);
  }
  ctx.restore();
  bodyPath(ctx); fs(ctx, null, o.topLine, LW);
  if (back) { // hood draped over the upper back: rounded, with a centre seam and a soft cast shadow
    const hood = () => { ctx.beginPath(); ctx.moveTo(-50, -106); ctx.quadraticCurveTo(-66, -70, -26, -56); ctx.quadraticCurveTo(0, -50, 26, -56); ctx.quadraticCurveTo(66, -70, 50, -106); ctx.quadraticCurveTo(26, -124, 0, -124); ctx.quadraticCurveTo(-26, -124, -50, -106); ctx.closePath(); };
    ctx.save(); ctx.translate(0, 5); hood(); ctx.fillStyle = rgba(o.topDD, 0.35); ctx.fill(); ctx.restore();
    hood(); fs(ctx, o.top, o.topLine, LW * 2);
    ctx.save(); hood(); ctx.clip(); const gh = ctx.createLinearGradient(-55, 0, 55, 0); gh.addColorStop(0, rgba(o.topL, 0.6)); gh.addColorStop(0.5, rgba(o.topL, 0.1)); gh.addColorStop(1, rgba(o.topD, 0.65)); ctx.fillStyle = gh; ctx.fillRect(-70, -116, 140, 64);
    const gv = ctx.createLinearGradient(0, -112, 0, -60); gv.addColorStop(0, rgba(o.topDD, 0.35)); gv.addColorStop(1, rgba(o.topDD, 0)); ctx.fillStyle = gv; ctx.fillRect(-70, -116, 140, 64); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, -122); ctx.quadraticCurveTo(2, -84, 0, -54); fs(ctx, null, rgba(o.topLine, 0.55), 1.8);
    ctx.beginPath(); ctx.moveTo(-40, -104); ctx.quadraticCurveTo(0, -118, 40, -104); fs(ctx, null, rgba(o.topDD, 0.45), 2.2);
    return;
  }
  ctx.save(); ctx.translate(Math.sin(p.turn * 0.8) * 22, 0);
  const vis = clamp(1 - (prof - 0.55) * 3);
  ctx.globalAlpha = vis;
  ctx.beginPath(); ctx.moveTo(-36, -27); ctx.lineTo(-29, -55); ctx.lineTo(29, -55); ctx.lineTo(36, -27); ctx.closePath(); fs(ctx, rgba(o.topD, 0.16), rgba(o.topLine, 0.5), 1.8);
  ctx.beginPath(); ctx.moveTo(-29, -55); ctx.quadraticCurveTo(-38, -44, -36, -27); ctx.moveTo(29, -55); ctx.quadraticCurveTo(38, -44, 36, -27); fs(ctx, null, rgba(o.topDD, 0.55), 2.2);
  logo(ctx, 0, -67, 0.92, o);
  ctx.globalAlpha = 1;
  // thick hood bunched around the neck + V opening
  const hw = 54 * (1 - 0.45 * prof), vw = 1 - 0.75 * prof, ox = face * prof * 14;
  ctx.save(); ctx.globalAlpha = 1 - clamp((prof - 0.45) * 2);
  ell(ctx, ox, -100, hw, 18); fs(ctx, o.top, o.topLine, LW * 1.6);
  ctx.save(); ell(ctx, ox, -100, hw, 18); ctx.clip(); const gc = ctx.createLinearGradient(0, -122, 0, -80); gc.addColorStop(0, rgba(o.topL, 0.65)); gc.addColorStop(1, rgba(o.topD, 0.55)); ctx.fillStyle = gc; ctx.fillRect(-60 + ox, -124, 120, 46); ctx.restore();
  { const V = () => { ctx.beginPath(); ctx.moveTo(ox - 17 * vw, -110); ctx.quadraticCurveTo(ox - 8 * vw, -92, ox, -85); ctx.quadraticCurveTo(ox + 8 * vw, -92, ox + 17 * vw, -110); ctx.closePath(); };
    V(); fs(ctx, o.topDD, o.topLine, 1.8);
    ctx.save(); V(); ctx.clip(); ctx.beginPath(); ctx.moveTo(ox - 11 * vw, -112); ctx.quadraticCurveTo(ox - 5 * vw, -98, ox, -94); ctx.quadraticCurveTo(ox + 5 * vw, -98, ox + 11 * vw, -112); ctx.closePath(); // neck skin continues into the opening
    const gn = ctx.createLinearGradient(0, -112, 0, -94); gn.addColorStop(0, cast.skinD); gn.addColorStop(1, mixC(cast.skinD, '#7a4a3a', 0.35)); ctx.fillStyle = gn; ctx.fill(); ctx.restore(); }
  ctx.restore();
  ctx.globalAlpha = vis;
  for (const sx of [-10, 10]) {
    const ex = sx * 1.1 + swing * 6, ey = -82;
    ctx.beginPath(); ctx.moveTo(sx, -94); ctx.quadraticCurveTo(sx + swing * 3, -80, ex, ey); fs(ctx, null, o.topLine, 4.4); ctx.beginPath(); ctx.moveTo(sx, -94); ctx.quadraticCurveTo(sx + swing * 3, -80, ex, ey); fs(ctx, null, o.string, 2.5);
    rr(ctx, ex - 2.6, ey - 1, 5.2, 9, 2.4); fs(ctx, '#ffffff', o.topLine, 1.3);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---------- arms (puffy sleeves, ribbed cuffs) ----------
function arm(ctx, A, o, showLogo) {
  const w = 34;
  const ang = tube(ctx, A.S, A.E, A.H, w, o.top, o.topL, o.topD, o.topLine, 'round');
  const c0 = ptOn(A.E, A.H, 0.78), c1 = ptOn(A.E, A.H, 1.0);
  ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.strokeStyle = o.topLine; ctx.lineWidth = w * 0.86 + LW * 2; ctx.stroke();
  ctx.strokeStyle = o.rib; ctx.lineWidth = w * 0.86; ctx.stroke();
  const dx = c1.x - c0.x, dy = c1.y - c0.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
  for (const k of [0.25, 0.5, 0.75]) { const m = ptOn(c0, c1, k); line(ctx, m.x + nx * w * 0.38, m.y + ny * w * 0.38, m.x - nx * w * 0.38, m.y - ny * w * 0.38, rgba(o.topDD, 0.3), 1.2); }
  ctx.lineCap = 'round';
  if (showLogo > 0.05) { const m = ptOn(A.S, A.E, 0.55); ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(Math.atan2(A.E.y - A.S.y, A.E.x - A.S.x) - Math.PI / 2); logo(ctx, 0, 0, 0.5, o, showLogo); ctx.restore(); }
  return ang;
}

// ---------- hair ----------
// Messy, voluminous shaggy cut: scalloped crown made of rounded clumps with flicked tips, sides flaring outward
// at ear level, a few big bang locks swept from a part right of centre, glossy highlight ring, warm brown.
function crownPoints(cx, cy, rx, ry, n, seed, from = Math.PI, to = Math.PI * 2) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = lerp(from, to, i / n); const tip = i % 2 === 1;
    const r = tip ? 1.015 + 0.03 * hash(seed + i) : 0.96;
    const sweep = tip ? 0.04 + 0.03 * hash(seed + i * 3) : 0;
    pts.push({ x: cx + Math.cos(a + sweep) * rx * r, y: cy + Math.sin(a + sweep) * ry * r, tip });
  }
  return pts;
}
function curveThrough(ctx, pts, start) {
  for (let i = start; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (b.tip) ctx.quadraticCurveTo(lerp(a.x, b.x, 0.35) + (b.x - a.x) * 0.1, lerp(a.y, b.y, 0.95), b.x, b.y);
    else ctx.quadraticCurveTo(lerp(a.x, b.x, 0.75), lerp(a.y, b.y, 0.15), b.x, b.y);
  }
}
function sideLocks(cx, side, yb, k = 1) { // locks flaring outward around the ear, top to bottom (k < 1 pulls them in)
  const s = side;
  return [
    { x: cx + s * 110 * k, y: -6, tip: false }, { x: cx + s * 119 * k, y: 14 + yb, tip: true }, { x: cx + s * 101 * k, y: 10 + yb, tip: false },
    { x: cx + s * 107 * k, y: 36 + yb, tip: true }, { x: cx + s * 90 * k, y: 24 + yb, tip: false },
  ];
}
function hairBackMass(ctx, cast, th, back) {
  const st = Math.sin(th), cx = -st * 22; const yb = back ? 2 : 0;
  const top = crownPoints(cx, -14, 108, 104, 14, 11);
  const kf = s => (s * st > 0 ? 1 - 0.5 * Math.abs(st) : 1);
  const R = sideLocks(cx, 1, yb, kf(1)), L = sideLocks(cx, -1, yb, kf(-1)).reverse();
  const nape = (back ? [[84, 50], [68, 64], [48, 54], [28, 68], [8, 56], [-12, 70], [-32, 56], [-52, 68], [-70, 54], [-86, 48]] : [[84, 52], [70, 70], [50, 56], [30, 74], [10, 60], [-10, 76], [-30, 60], [-50, 74], [-70, 58], [-84, 50]]).map(([x, y], i) => ({ x: cx + x, y: y + yb, tip: i % 2 === 1 }));
  const all = [...top, ...R, ...nape, ...L];
  ctx.beginPath(); ctx.moveTo(all[0].x, all[0].y); curveThrough(ctx, all, 1); ctx.closePath();
}
function hairBack(ctx, cast, th) {
  hairBackMass(ctx, cast, th, false); fs(ctx, cast.hairD, cast.hairL, LW * 2);
  ctx.save(); hairBackMass(ctx, cast, th, false); ctx.clip(); const g = ctx.createLinearGradient(0, -120, 0, 80); g.addColorStop(0, rgba(cast.hair, 0.95)); g.addColorStop(1, rgba(cast.hairD, 0)); ctx.fillStyle = g; ctx.fillRect(-150, -130, 300, 230); ctx.restore();
}
// bang locks: [phi, y, tip]  (part right of centre; tips swept toward screen-left)
const BANGS = [[1.36, 30, 1], [1.22, 2, 0], [1.1, 20, 1], [0.96, -20, 0], [0.8, 0, 1], [0.62, -30, 0], [0.44, -8, 1], [0.3, -36, 0], [0.12, -4, 1], [-0.02, -24, 0], [-0.18, 8, 1], [-0.32, -24, 0], [-0.48, -6, 1], [-0.64, -28, 0], [-0.8, 2, 1], [-0.96, -16, 0], [-1.12, 20, 1], [-1.24, 2, 0], [-1.36, 30, 1]];
function bangPoints(th, swing) {
  const prof = clamp(Math.abs(Math.sin(th)) * 1.2); const R = 102 - 24 * prof; const sw = swing * 6;
  return BANGS.filter(([ph]) => Math.abs(ph + th) < 1.5).map(([ph, y, tip]) => ({ x: R * Math.sin(ph + th) + (tip ? sw - 5 : sw * 0.3), y: y - (Math.abs(ph) < 1.0 ? prof * (tip ? 16 : 30) : prof * 6) + (tip ? Math.abs(swing) * 2 : 0), tip: !!tip, ph }));
}
function hairFrontPath(ctx, cast, th, swing) {
  const cx = -Math.sin(th) * 42; const P0 = bangPoints(th, swing);
  const top = crownPoints(cx, -18, 107, 100, 14, 3);
  ctx.beginPath(); ctx.moveTo(top[0].x, top[0].y); curveThrough(ctx, top, 1);
  const last = top[top.length - 1];
  const rightSide = [{ x: cx + 110, y: 2, tip: false }, { x: cx + 116, y: 22, tip: true }, { x: cx + 99, y: 14, tip: false }];
  const leftSide = [{ x: cx - 99, y: 14, tip: false }, { x: cx - 116, y: 22, tip: true }, { x: cx - 110, y: 2, tip: false }, { x: top[0].x, y: top[0].y, tip: false }];
  const st = Math.sin(th), earK = clamp((Math.abs(st) - 0.45) * 2.2);
  const xe = 70 * Math.sin(-Math.sign(st || 1) * 1.57 + th); // visible ear x
  const F = Math.sign(st) || 1;
  const gap = earK > 0 ? [[36, 20, 1], [22, -6, 0], [8, 4, 1], [-10, -10, 0], [-28, 8, 1], [-44, -4, 0]].map(([dx, y, tip]) => ({ x: xe + F * dx, y: lerp(18, y, earK), tip: !!tip })) : [];
  if (st < 0) gap.reverse();
  const seq = st >= 0
    ? [last, ...(st < 0.75 ? rightSide : []), ...P0, ...gap, ...(st > -0.75 ? leftSide : [{ x: top[0].x, y: top[0].y, tip: false }])]
    : [last, ...rightSide, ...gap, ...P0, ...(st > -0.75 ? leftSide : [{ x: top[0].x, y: top[0].y, tip: false }])];
  curveThrough(ctx, seq, 1); ctx.closePath();
  return { cx, P0 };
}
function hairFront(ctx, cast, th, swing) {
  // flyaway flicks on the crown, behind the main mass
  const cx0 = -Math.sin(th) * 42;
  const fly = [[232, 16, -0.4], [266, 22, 0.1], [300, 18, 0.55]];
  for (const [deg, len, bend] of fly) {
    const a = deg * Math.PI / 180, bx = cx0 + Math.cos(a) * 101, by = -18 + Math.sin(a) * 96;
    const ta = a + bend * 0.5 + swing * 0.3, tx = bx + Math.cos(ta) * len, ty = by + Math.sin(ta) * len;
    ctx.beginPath(); ctx.moveTo(cx0 + Math.cos(a - 0.1) * 98, -18 + Math.sin(a - 0.1) * 88); ctx.quadraticCurveTo(bx + Math.cos(ta - 0.7) * len * 0.6, by + Math.sin(ta - 0.7) * len * 0.6, tx, ty); ctx.quadraticCurveTo(bx + Math.cos(ta + 0.5) * len * 0.2, by + Math.sin(ta + 0.5) * len * 0.2, cx0 + Math.cos(a + 0.12) * 98, -18 + Math.sin(a + 0.12) * 88); ctx.closePath();
    fs(ctx, cast.hairM, cast.hairL, LW * 1.4);
  }
  const { cx, P0 } = hairFrontPath(ctx, cast, th, swing); fs(ctx, cast.hair, cast.hairL, LW * 1.8);
  ctx.save(); hairFrontPath(ctx, cast, th, swing); ctx.clip();
  const g = ctx.createLinearGradient(0, -125, 0, 30); g.addColorStop(0, rgba(cast.hairM, 1)); g.addColorStop(0.5, rgba(cast.hairM, 0.25)); g.addColorStop(1, rgba(cast.hairD, 0.7));
  ctx.fillStyle = g; ctx.fillRect(cx - 140, -130, 280, 175);
  // big clumps from the crown to each bang tip: alternate tone, dark separation, lit ridge
  const crown = { x: cx + 26, y: -100 };
  P0.filter(q => q.tip).forEach((t, i) => {
    const c1 = { x: lerp(crown.x, t.x, 0.5) + (t.x - crown.x) * 0.22, y: lerp(crown.y, t.y, 0.3) };
    ctx.beginPath(); ctx.moveTo(lerp(crown.x, t.x, 0.1) - 14, lerp(crown.y, t.y, 0.08)); ctx.quadraticCurveTo(c1.x - 16, c1.y, t.x, t.y); ctx.quadraticCurveTo(c1.x + 10, c1.y + 4, lerp(crown.x, t.x, 0.1) + 14, lerp(crown.y, t.y, 0.08)); ctx.closePath();
    ctx.fillStyle = rgba(i % 2 ? cast.hairM : cast.hair, 0.55); ctx.fill();
    ctx.beginPath(); ctx.moveTo(lerp(crown.x, t.x, 0.2) + 12, lerp(crown.y, t.y, 0.15)); ctx.quadraticCurveTo(c1.x + 10, c1.y + 4, t.x + 1, t.y - 2); fs(ctx, null, rgba(cast.hairD, 0.8), 2.6);
    ctx.beginPath(); ctx.moveTo(lerp(crown.x, t.x, 0.3) - 6, lerp(crown.y, t.y, 0.22)); ctx.quadraticCurveTo(c1.x - 8, c1.y + 2, t.x - 4, t.y - 16); fs(ctx, null, rgba(cast.hairH, 0.55), 4.2);
  });
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); ctx.beginPath(); ctx.moveTo(crown.x, crown.y + 6); ctx.quadraticCurveTo(cx + Math.cos(a) * 70, -18 + Math.sin(a) * 62, cx + Math.cos(a + 0.08) * 108, -18 + Math.sin(a + 0.08) * 98); fs(ctx, null, rgba(cast.hairD, 0.25), 2); }
  ctx.strokeStyle = rgba(cast.hairH, 0.6); ctx.lineCap = 'round';
  const d = Math.PI / 180;
  for (const [a0, a1, w, dy] of [[200, 210, 4, 4], [222, 234, 5.5, -2], [246, 256, 6, 3], [268, 282, 6.5, -3], [294, 304, 5.5, 2], [316, 326, 4, -2]]) { ctx.beginPath(); ctx.ellipse(cx - 4, -38 + dy, 82, 60, -0.06, a0 * d, a1 * d); ctx.lineWidth = w; ctx.stroke(); }
  ctx.strokeStyle = rgba('#f6d0b0', 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx - 4, -40, 82, 60, -0.06, 236 * d, 282 * d); ctx.stroke();
  ctx.restore();
  hairFrontPath(ctx, cast, th, swing); fs(ctx, null, cast.hairL, LW);
}
function hairBackView(ctx, cast) {
  const path = () => hairBackMass(ctx, cast, 0, true);
  for (const [deg, len, bend] of [[236, 20, -0.3], [268, 26, 0.05], [300, 20, 0.4]]) {
    const a = deg * Math.PI / 180, bx = Math.cos(a) * 110, by = -14 + Math.sin(a) * 100, ta = a + bend * 0.5, tx = bx + Math.cos(ta) * len, ty = by + Math.sin(ta) * len;
    ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.1) * 100, -14 + Math.sin(a - 0.1) * 90); ctx.quadraticCurveTo(bx + Math.cos(ta - 0.7) * len * 0.6, by + Math.sin(ta - 0.7) * len * 0.6, tx, ty); ctx.quadraticCurveTo(bx, by, Math.cos(a + 0.12) * 100, -14 + Math.sin(a + 0.12) * 90); ctx.closePath(); fs(ctx, cast.hairM, cast.hairL, LW * 1.4);
  }
  path(); fs(ctx, cast.hairD, cast.hairL, LW * 1.8);
  ctx.save(); path(); ctx.clip();
  // long locks fanning from the crown whorl down to the nape/sides, drawn in two layers (outer first)
  const crown = { x: 8, y: -92 };
  const lock = (sx, sy, tx, ty, w, seed, tone) => {
    const mx = lerp(sx, tx, 0.45) + (hash(seed) - 0.5) * 10, my = lerp(sy, ty, 0.42);
    const ang = Math.atan2(ty - sy, tx - sx), nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.beginPath(); ctx.moveTo(sx - nx * w * 0.4, sy - ny * w * 0.4); ctx.quadraticCurveTo(mx - nx * w, my - ny * w, tx, ty); ctx.quadraticCurveTo(mx + nx * w * 0.8, my + ny * w * 0.8, sx + nx * w * 0.4, sy + ny * w * 0.4); ctx.closePath();
    const gl = ctx.createLinearGradient(sx, sy, tx, ty); gl.addColorStop(0, tone); gl.addColorStop(0.6, cast.hair); gl.addColorStop(1, cast.hairD);
    fs(ctx, gl, rgba(cast.hairL, 0.8), 1.8);
    ctx.beginPath(); ctx.moveTo(lerp(sx, tx, 0.12) - nx * w * 0.2, lerp(sy, ty, 0.12) - ny * w * 0.2); ctx.quadraticCurveTo(mx - nx * w * 0.45, my - ny * w * 0.45, lerp(sx, tx, 0.8), lerp(sy, ty, 0.8)); fs(ctx, null, rgba(cast.hairH, 0.55), 3);
  };
  const outer = [[-124, 6], [-118, 34], [-104, 56], [-82, 70], [-58, 78], [-34, 70], [-10, 82], [14, 72], [38, 84], [62, 74], [86, 68], [106, 54], [120, 32], [126, 6]];
  outer.forEach(([tx, ty], i) => lock(crown.x + (tx > 0 ? 8 : -8), crown.y, tx, ty + 6, 26, i * 5 + 1, i % 3 === 0 ? cast.hairH : cast.hairM));
  const inner = [[-86, 30], [-56, 46], [-26, 40], [4, 54], [32, 42], [62, 48], [90, 28]];
  inner.forEach(([tx, ty], i) => lock(crown.x + tx * 0.12, crown.y + 26, tx, ty + 8, 22, i * 7 + 3, i % 2 ? cast.hairH : cast.hairM));
  // crown whorl
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(crown.x, crown.y + 8, 6 + k * 5, Math.PI * (1.1 + k * 0.1), Math.PI * (1.9 + k * 0.1)); fs(ctx, null, rgba(cast.hairD, 0.45), 1.8); }
  ctx.strokeStyle = rgba('#f6d0b0', 0.35); ctx.lineCap = 'round';
  for (const [a0, a1] of [[215, 238], [250, 290], [302, 325]]) { ctx.beginPath(); ctx.ellipse(-2, -46, 84, 56, 0, a0 * Math.PI / 180, a1 * Math.PI / 180); ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
  path(); fs(ctx, null, cast.hairL, LW);
}

// ---------- face ----------
function eye(ctx, x, y, side, f, E, look, blinkK, cast, t) {
  const rx = 20.5 * E.eyeS * (0.42 + 0.58 * f), ry = 23.5 * E.eyeS;
  let mode = E.eye;
  if (mode === 'wink') mode = side > 0 ? 'happy' : 'normal';
  if ((mode === 'normal' || mode === 'wide') && blinkK > 0.8) mode = 'closed';
  const L = cast.lash;
  ctx.save(); ctx.translate(x, y);
  if (mode === 'happy') {
    ctx.beginPath(); ctx.moveTo(-rx, 7); ctx.quadraticCurveTo(0, -ry * 1.25, rx, 7); fs(ctx, null, L, 6);
    line(ctx, side * rx * 0.95, 5, side * (rx + 6), 1, L, 3.4);
  } else if (mode === 'closed') {
    ctx.beginPath(); ctx.moveTo(-rx, 1); ctx.quadraticCurveTo(0, 15, rx, 1); fs(ctx, null, L, 5.5);
    line(ctx, side * rx * 0.92, 3, side * (rx + 6), -2, L, 3.4); line(ctx, side * rx * 0.6, 9, side * (rx * 0.75), 15, L, 2.4);
  } else if (mode === 'squeeze') {
    const d = side < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(-rx * d * 0.8, -12); ctx.lineTo(rx * d * 0.8, 0); ctx.lineTo(-rx * d * 0.8, 12); fs(ctx, null, L, 6);
  } else if (mode === 'star') {
    starPath(ctx, 0, 0, 24, Math.sin(t * 6) * 0.25); fs(ctx, P.yellow, L, 3.5); sparkle(ctx, 6, -8, 6, '#fff');
  } else if (mode === 'heart') {
    const s = 34 * (1 + 0.12 * Math.sin(t * 14)); heartPath(ctx, 0, 2, s); fs(ctx, '#ff4d6d', L, 3); circ(ctx, -6, -6, 4); fs(ctx, '#fff');
  } else {
    const wide = mode === 'wide';
    const erx = rx * (wide ? 1.08 : 1), ery = ry * (wide ? 1.1 : 1);
    // chibi eye: flatter upper lid, round bottom
    const shape = () => { ctx.beginPath(); ctx.moveTo(-erx, -ery * 0.15); ctx.quadraticCurveTo(-erx * 0.95, -ery * 1.02, 0, -ery); ctx.quadraticCurveTo(erx * 0.95, -ery * 1.02, erx, -ery * 0.15); ctx.bezierCurveTo(erx * 1.02, ery * 0.75, erx * 0.5, ery, 0, ery); ctx.bezierCurveTo(-erx * 0.5, ery, -erx * 1.02, ery * 0.75, -erx, -ery * 0.15); ctx.closePath(); };
    shape(); fs(ctx, '#ffffff');
    ctx.save(); shape(); ctx.clip();
    const gs = ctx.createLinearGradient(0, -ery, 0, 0); gs.addColorStop(0, '#c2cde3'); gs.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gs; ctx.fillRect(-erx, -ery, erx * 2, ery);
    const ir = ery * (wide ? 0.66 : 0.9);
    const px = clamp(look[0], -1, 1) * erx * 0.3, py = clamp(look[1], -1, 1) * ery * 0.26 + 3;
    const gi = ctx.createLinearGradient(0, py - ir, 0, py + ir); gi.addColorStop(0, cast.irisD); gi.addColorStop(0.42, cast.iris); gi.addColorStop(1, cast.irisL);
    ell(ctx, px, py, ir * 0.94 * (0.55 + 0.45 * f), ir); fs(ctx, gi, cast.irisD, 1.6);
    const pr = ir * 0.44 * E.pupil * (wide ? 0.8 : 1);
    ell(ctx, px, py + 2, pr * 0.9 * (0.6 + 0.4 * f), pr); fs(ctx, cast.pupilC);
    ctx.beginPath(); ctx.ellipse(px, py, ir * 0.72 * (0.55 + 0.45 * f), ir * 0.76, 0, 0.18 * Math.PI, 0.82 * Math.PI); fs(ctx, null, rgba('#f0b072', 0.6), 2.4);
    ell(ctx, px - ir * 0.32, py - ir * 0.38, ir * 0.3 * (1 + E.wet * 0.2), ir * 0.38 * (1 + E.wet * 0.2), -0.3); fs(ctx, '#ffffff');
    circ(ctx, px + ir * 0.36, py + ir * 0.34, ir * 0.13 * (1 + E.wet * 0.8)); fs(ctx, '#ffffff');
    circ(ctx, px - ir * 0.05, py + ir * 0.55, ir * 0.06); fs(ctx, rgba('#ffffff', 0.8));
    if (E.wet > 0.05) { circ(ctx, px + ir * 0.18, py - ir * 0.62, ir * 0.1); fs(ctx, rgba('#ffffff', E.wet)); }
    if (E.shine === 'fireworks') {
      [['#ff5fa2', -0.15, 0.35], ['#ffd54a', 0.42, -0.05], ['#5fe3ff', 0.05, 0.55]].forEach(([c, ox, oy], i) => { const cx2 = px + ox * ir, cy2 = py + oy * ir; for (let k = 0; k < 6; k++) { const a = k * 1.047 + i; line(ctx, cx2 + Math.cos(a) * 1.5, cy2 + Math.sin(a) * 1.5, cx2 + Math.cos(a) * 4.6, cy2 + Math.sin(a) * 4.6, c, 1.7); } });
    } else if (E.shine === 'fire') {
      ctx.beginPath(); ctx.moveTo(px + ir * 0.2, py + ir * 0.75); ctx.quadraticCurveTo(px + ir * 0.75, py + ir * 0.2, px + ir * 0.35, py - ir * 0.45); ctx.quadraticCurveTo(px + ir * 0.15, py + ir * 0.1, px + ir * 0.2, py + ir * 0.75); fs(ctx, rgba('#ff9a3c', 0.95)); circ(ctx, px + ir * 0.38, py + ir * 0.25, ir * 0.12); fs(ctx, '#fff3b0');
    } else if (E.shine === 'warm') { ctx.beginPath(); ctx.arc(px, py + 1, ir * 0.8, 0.5, 2.4); fs(ctx, null, rgba('#ffc46b', 0.85), 2.4); }
    if (E.wet > 0.05) {
      ctx.beginPath(); ctx.ellipse(0, ery * 0.68, erx * 0.78, ery * 0.2, 0, Math.PI * 0.05, Math.PI * 0.95); fs(ctx, null, rgba('#e0f6ff', 0.85 * E.wet), 3);
      ell(ctx, px, py + ir * 0.1, ir, ir); fs(ctx, rgba('#bfe9ff', 0.14 * E.wet));
    }
    const lt = Math.max(wide ? 0 : E.lidTop, blinkK);
    let yE = -ery, slope = 0;
    if (lt > 0.01) {
      yE = -ery + 2 * ery * lt; slope = E.lidAng * 0.55 * -side;
      ctx.beginPath(); ctx.moveTo(-erx - 4, yE - slope * (erx + 4)); ctx.lineTo(erx + 4, yE + slope * (erx + 4)); ctx.lineTo(erx + 4, -ery - 4); ctx.lineTo(-erx - 4, -ery - 4); ctx.closePath(); fs(ctx, cast.skin);
    }
    if (E.lidBot > 0.01 && blinkK < 0.9) {
      const yb = ery - 2 * ery * E.lidBot * 0.7;
      ctx.beginPath(); ctx.moveTo(-erx - 4, ery + 4); ctx.lineTo(-erx - 4, yb + 6); ctx.quadraticCurveTo(0, yb - 8, erx + 4, yb + 6); ctx.lineTo(erx + 4, ery + 4); ctx.closePath(); fs(ctx, cast.skin);
      ctx.beginPath(); ctx.moveTo(-erx * 0.8, yb + 4); ctx.quadraticCurveTo(0, yb - 7, erx * 0.8, yb + 4); fs(ctx, null, rgba(cast.skinL, 0.7), 1.8);
    }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-erx * 0.75, ery * 0.6); ctx.bezierCurveTo(-erx * 0.4, ery * 1.02, erx * 0.4, ery * 1.02, erx * 0.75, ery * 0.6); fs(ctx, null, rgba('#8a4a35', 0.7), 1.7);
    if (lt > 0.01) {
      ctx.beginPath(); ctx.moveTo(-erx - 1, yE - slope * (erx + 1)); ctx.lineTo(erx + 1, yE + slope * (erx + 1)); fs(ctx, null, L, 5.5);
      line(ctx, side * (erx + 1), yE + slope * side * (erx + 1), side * (erx + 7), yE + slope * side * (erx + 1) - 5, L, 3.4);
    } else {
      ctx.beginPath(); ctx.moveTo(-erx - 1, -ery * 0.12); ctx.quadraticCurveTo(-erx * 0.95, -ery * 1.06, 0, -ery - 1); ctx.quadraticCurveTo(erx * 0.95, -ery * 1.06, erx + 1, -ery * 0.12); fs(ctx, null, L, 5.6);
      const ox = side * (erx + 1), oy = -ery * 0.12;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox + side * 5, oy - 3, ox + side * 8, oy - 9); fs(ctx, null, L, 3.6);
      ctx.beginPath(); ctx.moveTo(-erx * 0.7, -ery - 6); ctx.quadraticCurveTo(0, -ery - 10, erx * 0.8, -ery - 5); fs(ctx, null, rgba(cast.skinL, 0.55), 1.6);
    }
  }
  ctx.restore();
}

function mouth(ctx, x, y, f, E, cast) {
  const w = 15 * E.mW * (0.5 + 0.5 * f); const open = E.mOpen, sm = E.smile; const C = cast.lip;
  const cy = -sm * 6;
  ctx.save(); ctx.translate(x, y);
  if (E.clench > 0.3) {
    const cw = w * 1.05, ch = 7 + 6 * E.clench;
    rr(ctx, -cw, -ch / 2 + cy * 0.3, cw * 2, ch, ch / 2); fs(ctx, '#ffffff', C, 2.6);
    line(ctx, -cw + 3, cy * 0.3, cw - 3, cy * 0.3, rgba(C, 0.5), 1.8);
    for (const tx of [-cw * 0.45, 0, cw * 0.45]) line(ctx, tx, -ch / 2 + cy * 0.3 + 2, tx, ch / 2 + cy * 0.3 - 2, rgba(C, 0.3), 1.5);
  } else if (open < 0.06) {
    ctx.beginPath(); ctx.moveTo(-w, cy); ctx.quadraticCurveTo(0, 2 * (sm * 5) - cy, w, cy); fs(ctx, null, C, 3 + E.press * 1.2);
    if (E.press > 0.2) {
      ctx.beginPath(); ctx.moveTo(-w * 0.35, cy + 6 + sm * 2); ctx.quadraticCurveTo(0, cy + 10 + sm * 3, w * 0.35, cy + 6 + sm * 2); fs(ctx, null, rgba(C, 0.4 * E.press), 2);
      line(ctx, -w - 2, cy - 2, -w - 1, cy + 3, rgba(C, 0.55 * E.press), 2); line(ctx, w + 2, cy - 2, w + 1, cy + 3, rgba(C, 0.55 * E.press), 2);
    }
    if (sm > 0.5) { line(ctx, -w - 2, cy - 3, -w + 1, cy + 2, C, 2.2); line(ctx, w + 2, cy - 3, w - 1, cy + 2, C, 2.2); }
  } else {
    const mTop = -open * (2 + 8 * Math.max(0, -sm));
    const mBot = 5 * open + open * (18 + 14 * sm);
    const path = () => { ctx.beginPath(); ctx.moveTo(-w, cy); ctx.quadraticCurveTo(0, 2 * mTop - cy, w, cy); ctx.quadraticCurveTo(0, 2 * mBot - cy, -w, cy); ctx.closePath(); };
    path(); fs(ctx, '#7a1f2a');
    ctx.save(); path(); ctx.clip();
    if (open > 0.3 || sm < 0.1) { ell(ctx, 0, mBot + 1, w * 0.72, 7 + open * 8); fs(ctx, '#ef6f7f'); }
    if (sm > -0.2 && open > 0.2) { ctx.fillStyle = '#fff'; ctx.fillRect(-w - 4, mTop - 30, w * 2 + 8, 30 + 5 + open * 2); }
    ctx.restore();
    path(); fs(ctx, null, C, 2.4);
  }
  ctx.restore();
}

function drawHead(ctx, p, cast, swing, blinkAmt) {
  const E = p.E; const th = p.turn * 0.8; const t = p.t;
  const back = !!p.back;
  const prof = clamp(Math.abs(Math.sin(th)) * 1.2);
  const HR = HEAD_R - 6 * prof, fcx = Math.sin(th) * 12;
  const fx = phi => HR * Math.sin(phi + th) + fcx * 0.25, fz = phi => Math.cos(phi + th);
  const drawEar = (side, bx) => { if (cast.hairStyle === 'hijab') return; const ex = (bx || 70) * Math.sin(side * 1.57 + th); ell(ctx, ex, 26, 13, 17); fs(ctx, cast.skin, cast.skinL, LW * 1.5); ell(ctx, ex + side * 1.5, 27, 6, 9); fs(ctx, rgba(cast.skinD, 0.9)); };
  if (back) {
    for (const side of [-1, 1]) drawEar(side, 74);
    if (cast.hairStyle && cast.hairStyle !== 'shaggy') altHair(ctx, cast, th, swing, 'backview', t); else hairBackView(ctx, cast);
    headAcc(ctx, p, th, swing, true);
    return;
  }
  if (cast.hairStyle && cast.hairStyle !== 'shaggy') altHair(ctx, cast, th, swing, 'back', t); else hairBack(ctx, cast, th);
  const earBehind = [], earFront = [];
  for (const side of [-1, 1]) { const z = fz(side * 1.57); (z > 0.22 ? earFront : earBehind).push(side); }
  earBehind.forEach(s => drawEar(s));
  const facePath = () => { ctx.beginPath(); ctx.moveTo(fcx - 69, 6); ctx.ellipse(fcx, 6, 69, 71, 0, Math.PI, Math.PI * 2, false); ctx.bezierCurveTo(fcx + 69, 56, fcx + 48, 77, fcx, 77); ctx.bezierCurveTo(fcx - 48, 77, fcx - 69, 56, fcx - 69, 6); ctx.closePath(); };
  const edgeX = (y, side) => { // face silhouette x at height y (approx.), on the given side
    if (y <= 6) return fcx + side * 69 * Math.sqrt(Math.max(0, 1 - ((y - 6) / 71) ** 2));
    const k = clamp((y - 6) / 71); return fcx + side * 69 * Math.sqrt(Math.max(0, 1 - k ** 3.2)); };
  const inFace = (x, y, m) => clamp(x, edgeX(y, -1) + m, edgeX(y, 1) - m);
  facePath(); fs(ctx, cast.skin, cast.skinL, LW * 2);
  ctx.save(); facePath(); ctx.clip();
  const gf = ctx.createLinearGradient(0, -60, 0, 80); gf.addColorStop(0, rgba(cast.skinD, 0.8)); gf.addColorStop(0.32, rgba(cast.skinD, 0)); gf.addColorStop(1, rgba(cast.skinD, 0.22)); ctx.fillStyle = gf; ctx.fillRect(-90, -70, 180, 160);
  ctx.globalAlpha = 0.3; ell(ctx, -Math.sign(th || 1) * 80, 24, 28, 80); fs(ctx, cast.skinD); ctx.globalAlpha = 1;
  ctx.restore();
  facePath(); fs(ctx, null, cast.skinL, LW);
  earFront.forEach(s => drawEar(s));
  for (const side of [-1, 1]) { const phi = side * 0.84, z = fz(phi); if (z > 0.1) { const bx = inFace(fx(phi), 46, 14 * z), g = ctx.createRadialGradient(bx, 46, 1, bx, 46, 17); g.addColorStop(0, rgba(cast.blushC, 0.28 + 0.45 * E.blush)); g.addColorStop(1, rgba(cast.blushC, 0)); ctx.fillStyle = g; ell(ctx, bx, 46, 18 * z, 12); ctx.fill(); } }
  const bk = p.blink && (E.eye === 'normal') ? blinkAmt(t + (p.blinkOff || 0)) : 0;
  for (const side of [-1, 1]) { const phi = side * 0.47, z = fz(phi); if (z > 0.05) eye(ctx, inFace(fx(phi), 20, 20.5 * (0.42 + 0.58 * z) * 0.7), 20, side, z, E, p.look, bk, cast, t); }
  { const nx = inFace(fx(0) * 1.02, 45, 5), z = fz(0); ell(ctx, nx + 1, 45, 4 * (0.5 + 0.5 * z), 3); fs(ctx, rgba(cast.skinL, 0.45)); circ(ctx, nx - 1, 43, 1.4); fs(ctx, rgba('#ffffff', 0.7)); }
  { const z = fz(0), mw = 15 * E.mW * (0.5 + 0.5 * z); mouth(ctx, inFace(fx(0) * 0.95, 58, mw + 4), 58, z, E, cast); }
  if (cast.hairStyle && cast.hairStyle !== 'shaggy') altHair(ctx, cast, th, swing, 'front', t); else hairFront(ctx, cast, th, swing);
  for (const side of [-1, 1]) {
    const phi = side * 0.5, z = fz(phi); if (z < 0.08) continue;
    const bx = fx(phi), by = -12 + E.browY * 0.9; const L = 16 * (0.45 + 0.55 * z);
    const inner = by - E.browAng * 11, outer = by + E.browAng * 11 * 0.6 + 2;
    ctx.beginPath(); ctx.moveTo(bx + side * L, outer); ctx.quadraticCurveTo(bx, by - 5, bx - side * L, inner);
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(cast.hairM, 0.55); ctx.lineWidth = 10.5; ctx.stroke(); ctx.strokeStyle = cast.brow; ctx.lineWidth = 6.6; ctx.stroke();
  }
  headAcc(ctx, p, th, swing, false);
  const fx2 = p.fx;
  if (fx2.tears) {
    const a = fx2.tears;
    for (const side of [-1, 1]) {
      const phi = side * 0.47, z = fz(phi); if (z < 0.1) continue; const ex = fx(phi);
      ctx.beginPath(); ctx.moveTo(ex - 5, 40); ctx.quadraticCurveTo(ex + side * 4 + Math.sin(t * 9) * 3, 68, ex + side * 2, 96); ctx.lineTo(ex + side * 2 + 10, 96); ctx.quadraticCurveTo(ex + side * 8 + 7, 68, ex + 7, 40); ctx.closePath();
      fs(ctx, rgba('#7dd3fc', 0.85 * a), rgba('#38bdf8', a), 2.2);
    }
  }
  if (fx2.tear !== undefined && fx2.tear !== null && fx2.tear !== false) {
    const k = typeof fx2.tear === 'number' ? fx2.tear : 0.6, side = fx2.tearSide || 1, phi = side * 0.47, z = fz(phi);
    if (z > 0.1) {
      const ex = fx(phi) + side * 9, y0 = 38;
      if (k > 0.25) { const yy = y0 + (k - 0.25) / 0.75 * 58; ctx.beginPath(); ctx.moveTo(ex, y0); ctx.quadraticCurveTo(ex + side * 5, (y0 + yy) / 2, ex + side * 3, yy); fs(ctx, null, rgba('#d8f3ff', 0.75), 3); ctx.save(); ctx.translate(ex + side * 3, yy + 4); ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(6, 3, 0, 6); ctx.quadraticCurveTo(-6, 3, 0, -8); fs(ctx, rgba('#aee6ff', 0.95), '#38bdf8', 1.8); circ(ctx, -1.5, 1, 1.6); fs(ctx, '#fff'); ctx.restore(); }
      else { const r = 3 + k * 14; ell(ctx, ex, y0, r, r * 0.7); fs(ctx, rgba('#bfeaff', 0.9), '#38bdf8', 1.4); }
    }
  }
  if (fx2.sweat) { const ph = (t * 0.8) % 1; ctx.save(); ctx.translate(fx(1.0) + 22, -30 + ph * 24); ctx.globalAlpha = fx2.sweat * (1 - ph * 0.6); ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(11, 4, 0, 9); ctx.quadraticCurveTo(-11, 4, 0, -15); fs(ctx, '#bae6fd', '#38bdf8', 2.4); ctx.restore(); }
}

// ---------- NPC hair styles (v3: supporting cast). The hero keeps the shaggy cut above. ----------
// Head space: face ellipse centre (fcx, 6), rx 69, ry 71, chin y 77; skull top ~ y -66.
function altHair(ctx, cast, th, swing, part, t = 0) {
  const st = Math.sin(th), fcx = st * 12, cx = -st * 10, HS = cast.hairStyle, LWh = LW * 1.8;
  const H = cast.hair, HD = cast.hairD, HL = cast.hairL, HH = cast.hairH;
  const cap = (rx, ry, y0 = -6, bottom = 40) => { ctx.beginPath(); ctx.ellipse(cx, y0, rx, ry, 0, Math.PI, Math.PI * 2); ctx.lineTo(cx + rx, bottom); ctx.quadraticCurveTo(cx, bottom + 20, cx - rx, bottom); ctx.closePath(); };
  const shine = (y) => { ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(cx - 18 - st * 10, y, 34, 9, -0.25, Math.PI * 1.1, Math.PI * 1.9); fs(ctx, null, HH, 5); ctx.restore(); };
  if (HS === 'hijab') {
    const c1 = cast.hijab || '#f9a8d4', c2 = cast.hijabD || mixC(c1, '#7a2950', 0.35), cl = cast.hijabL || mixC(c1, '#4a1030', 0.6);
    if (part === 'back' || part === 'backview') { // dome + drape over the shoulders (behind the face)
      ctx.beginPath(); ctx.moveTo(cx - 88, -4); ctx.ellipse(cx, -6, 88, 92, 0, Math.PI, Math.PI * 2); ctx.bezierCurveTo(cx + 96, 60, cx + 124, 120, cx + 132, 178);
      ctx.quadraticCurveTo(cx + 40 * Math.sin(swing), 196, cx - 132, 178); ctx.bezierCurveTo(cx - 124, 120, cx - 96, 60, cx - 88, -4); ctx.closePath(); fs(ctx, c1, cl, LWh);
      ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, -100, 0, 190); g.addColorStop(0, rgba('#ffffff', 0.18)); g.addColorStop(0.6, rgba(c2, 0.15)); g.addColorStop(1, rgba(c2, 0.55)); ctx.fillStyle = g; ctx.fillRect(-160, -110, 320, 320);
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 70, 70); ctx.quadraticCurveTo(cx + k * 100, 120, cx + k * 96, 176); fs(ctx, null, rgba(c2, 0.6), 3); }
      ctx.restore();
      if (part === 'backview') { ctx.beginPath(); ctx.moveTo(cx, -96); ctx.quadraticCurveTo(cx + 8, 40, cx - 4, 170); fs(ctx, null, rgba(c2, 0.5), 3); }
      return;
    }
    // front: band framing the face (forehead + temples), folded edge under the chin
    ctx.beginPath(); ctx.ellipse(fcx, 2, 86, 90, 0, Math.PI * 0.98, Math.PI * 2.02); ctx.ellipse(fcx, 10, 70, 60, 0, Math.PI * 2.02, Math.PI * 0.98, true); ctx.closePath(); fs(ctx, c1, cl, LWh);
    ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(fcx, 10, 74, 64, 0, Math.PI * 1.05, Math.PI * 1.95); fs(ctx, null, c2, 4); ctx.restore();
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fcx + k * 72, 10); ctx.quadraticCurveTo(fcx + k * 78, 56, fcx + k * 50, 84); ctx.quadraticCurveTo(fcx + k * 86, 70, fcx + k * 88, 8); ctx.closePath(); fs(ctx, c1, cl, LW * 1.4); }
    ctx.beginPath(); ctx.moveTo(fcx - 50, 84); ctx.quadraticCurveTo(fcx, 104, fcx + 50, 84); ctx.quadraticCurveTo(fcx, 96, fcx - 50, 84); fs(ctx, c2, cl, LW);
    if (cast.hijabPin) { circ(ctx, fcx + 46, 84, 5); fs(ctx, cast.hijabPin, cl, 1.4); }
    return;
  }
  if (part === 'back' || part === 'backview') {
    if (HS === 'long') { // long straight hair falling behind the shoulders
      const sw = swing * 10;
      ctx.beginPath(); ctx.moveTo(cx - 84, -10); ctx.ellipse(cx, -10, 84, 86, 0, Math.PI, Math.PI * 2);
      ctx.bezierCurveTo(cx + 94, 50, cx + 94 + sw, 100, cx + 84 + sw, 126); ctx.quadraticCurveTo(cx + sw, 112, cx - 84 + sw, 126); ctx.bezierCurveTo(cx - 94 + sw, 100, cx - 94, 50, cx - 84, -10); ctx.closePath();
      fs(ctx, HD, HL, LWh); ctx.save(); ctx.clip(); for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 16, -60); ctx.quadraticCurveTo(cx + i * 22 + sw * 0.6, 60, cx + i * 20 + sw, 124); fs(ctx, null, rgba(i % 2 ? H : HH, 0.35), 3); } ctx.restore();
    } else if (HS === 'ponytail') {
      cap(84, 84, -8, part === 'backview' ? 60 : 30); fs(ctx, HD, HL, LWh);
      const sw = swing * 0.6 + Math.sin(t * 5) * 0.08, ox = cx + (part === 'backview' ? 0 : 66 - st * 30), oy = part === 'backview' ? -50 : -56;
      ctx.save(); ctx.translate(ox, oy); ctx.rotate((part === 'backview' ? 0 : -0.35) + sw);
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.bezierCurveTo(-46, 40, -30, 120, 6, 150); ctx.bezierCurveTo(30, 110, 34, 40, 14, 0); ctx.closePath(); fs(ctx, H, HL, LWh);
      ctx.beginPath(); ctx.moveTo(-4, 20); ctx.quadraticCurveTo(-10, 80, 4, 136); fs(ctx, null, rgba(HH, 0.6), 3);
      rr(ctx, -16, -8, 32, 14, 6); fs(ctx, cast.tie || '#f472b6', HL, LW); ctx.restore();
    } else { // short / buzz / neat: hugs the skull
      cap(HS === 'buzz' ? 76 : 80, HS === 'buzz' ? 76 : 82, -6, part === 'backview' ? 56 : 30); fs(ctx, HS === 'buzz' ? H : HD, HL, LWh);
      if (HS === 'buzz') { ctx.save(); cap(76, 76, -6, 30); ctx.clip(); ctx.globalAlpha = 0.25; for (let i = 0; i < 40; i++) { const a = Math.PI + (i / 40) * Math.PI, r = 60 + (i % 3) * 6; circ(ctx, cx + Math.cos(a) * r, -6 + Math.sin(a) * r, 1.6); fs(ctx, HL); } ctx.restore(); }
    }
    if (part === 'backview') shine(-60);
    return;
  }
  // front pieces (drawn over the forehead)
  if (HS === 'buzz') { ctx.beginPath(); ctx.ellipse(cx, -6, 76, 76, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.quadraticCurveTo(fcx + 40, -40, fcx, -44); ctx.quadraticCurveTo(fcx - 40, -40, cx - 74, -20); ctx.closePath(); fs(ctx, H, HL, LWh); shine(-52); return; }
  if (HS === 'short') { // neat side-swept fringe
    ctx.beginPath(); ctx.ellipse(cx, -6, 80, 82, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(cx + 78, 10);
    ctx.quadraticCurveTo(fcx + 56, -22, fcx + 30, -26); ctx.quadraticCurveTo(fcx - 10, -14 + swing * 4, fcx - 52, -6); ctx.quadraticCurveTo(fcx - 66, -2, cx - 80, 14); ctx.closePath(); fs(ctx, H, HL, LWh);
    ctx.beginPath(); ctx.moveTo(fcx + 30, -62); ctx.quadraticCurveTo(fcx - 4, -40, fcx - 40, -14); fs(ctx, null, rgba(HD, 0.7), 2.6); shine(-56); return;
  }
  // long / ponytail: soft curtain bangs with a centre part
  ctx.beginPath(); ctx.ellipse(cx, -8, 84, 86, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.lineTo(cx + 84, 30);
  ctx.quadraticCurveTo(fcx + 62, -10, fcx + 26, -30 + swing * 3); ctx.quadraticCurveTo(fcx + 6, -40, fcx + 2, -54); ctx.quadraticCurveTo(fcx - 4, -40, fcx - 26, -30 - swing * 3); ctx.quadraticCurveTo(fcx - 62, -10, cx - 84, 30); ctx.closePath(); fs(ctx, H, HL, LWh);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fcx + k * 10, -50); ctx.quadraticCurveTo(fcx + k * 50, -30, fcx + k * 70, 20); fs(ctx, null, rgba(HD, 0.6), 2.4); }
  shine(-58);
}
function headAcc(ctx, p, th, swing, back) {
  const acc = p.acc; const OUTL = '#3a2a40';
  const st0 = Math.sin(th);
  if (acc.peci) { // black peci (songkok), sits level on the crown
    ctx.save(); ctx.translate(-st0 * 8, -50); rr(ctx, -62, -40, 124, 44, 10); fs(ctx, acc.peci === true ? '#1b1b22' : acc.peci, OUTL, LW * 1.6);
    ctx.globalAlpha = 0.35; line(ctx, -60, -30, 58, -30, '#ffffff', 2); ctx.restore();
  }
  if (acc.cap) { // baseball cap worn backwards
    const col = acc.cap === true ? '#ef4444' : acc.cap;
    ctx.save(); ctx.translate(-st0 * 8, -40);
    ctx.beginPath(); ctx.ellipse(0, 0, 82, 64, 0, Math.PI, Math.PI * 2); ctx.closePath(); fs(ctx, col, OUTL, LW * 1.8);
    if (!back) { rr(ctx, -30, -10, 60, 12, 6); fs(ctx, mixC(col, '#000000', 0.25), OUTL, LW); }
    ell(ctx, st0 * 60 + (back ? 0 : 0), back ? -2 : -66, back ? 70 : 20, back ? 14 : 8); fs(ctx, mixC(col, '#000000', 0.2), OUTL, LW);
    circ(ctx, 0, -64, 6); fs(ctx, mixC(col, '#ffffff', 0.3), OUTL, LW); ctx.restore();
  }
  if (acc.glasses && !back) {
    const col = acc.glasses === true ? '#1f2937' : acc.glasses;
    for (const side of [-1, 1]) { const ph = side * 0.47, z = Math.cos(ph + th); if (z < 0.05) continue; const x = (HEAD_R) * Math.sin(ph + th) + st0 * 3; rr(ctx, x - 22 * (0.5 + 0.5 * z), 2, 44 * (0.5 + 0.5 * z), 34, 12); fs(ctx, rgba('#bfe3ff', 0.18), col, 3.4); }
    const xl = HEAD_R * Math.sin(-0.47 + th) + 22, xr = HEAD_R * Math.sin(0.47 + th) - 22; line(ctx, xl, 12, xr, 12, col, 3);
  }
  if (acc.partyHat) {
    const cx = -Math.sin(th) * 6 + (back ? -14 : 20), tilt = (back ? -0.28 : 0.28) + swing * 0.2;
    ctx.save(); ctx.translate(cx, -110); ctx.rotate(tilt);
    const cone = () => { ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(0, -116); ctx.lineTo(40, 0); ctx.quadraticCurveTo(0, 12, -40, 0); ctx.closePath(); };
    cone(); fs(ctx, typeof acc.partyHat === 'string' ? acc.partyHat : P.cyan5, OUTL, LW * 2);
    ctx.save(); cone(); ctx.clip();
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(0, -18 - i * 24); ctx.rotate(-0.35); ctx.fillStyle = i % 2 ? '#fde047' : '#ffffff'; ctx.fillRect(-60, -5, 120, 9); ctx.restore(); }
    for (let i = 0; i < 6; i++) { circ(ctx, -26 + i * 11, -8 - (i % 2) * 30 - 20, 3); fs(ctx, '#f472b6'); }
    const g = ctx.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(0,0,40,0.25)'); ctx.fillStyle = g; ctx.fillRect(-45, -120, 90, 140);
    ctx.restore();
    cone(); fs(ctx, null, OUTL, LW);
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + swing; ell(ctx, Math.cos(a) * 9, -120 + Math.sin(a) * 9, 9, 6, a); fs(ctx, i % 2 ? '#fde047' : '#f472b6', OUTL, 1.8); }
    circ(ctx, 0, -120, 8); fs(ctx, '#fff7cc', OUTL, 1.8);
    ctx.restore();
  }
}

// ---------- neck: short, tapered, follows the head ----------
// Base sits inside the hood collar (wide, flows into the trapezius); top tucks under the jaw, slightly
// behind the chin (the neck joins the skull behind the face), and bends with head tilt / lean so it never
// reads as a rigid post. Chin casts a soft shadow; a faint sternocleidomastoid line on the near side.
function neck(ctx, p, g, cast) {
  const hs = g.B.headS, th = p.turn * 0.8, st = Math.sin(th);
  const ha = p.lean + p.headTilt;
  const rotH = (x, y) => ({ x: g.head.x + (x * Math.cos(ha) - y * Math.sin(ha)) * hs, y: g.head.y + (x * Math.sin(ha) + y * Math.cos(ha)) * hs });
  const topC = rotH(-st * 14, 58), base = { x: g.neck.x + Math.sin(p.lean) * 4, y: g.neck.y + 6 };
  const wT = 21 * (1 - 0.12 * Math.abs(st)), wB = 30 * (1 - 0.1 * Math.abs(st));
  const dx = topC.x - base.x, dy = topC.y - base.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const TL = { x: topC.x - nx * wT / 2, y: topC.y - ny * wT / 2 }, TR = { x: topC.x + nx * wT / 2, y: topC.y + ny * wT / 2 };
  const BL = { x: base.x - nx * wB / 2, y: base.y - ny * wB / 2 }, BR = { x: base.x + nx * wB / 2, y: base.y + ny * wB / 2 };
  const mid = { x: (topC.x + base.x) / 2, y: (topC.y + base.y) / 2 };
  const path = () => { // concave sides: a waisted, organic column
    ctx.beginPath(); ctx.moveTo(BL.x, BL.y);
    ctx.quadraticCurveTo(mid.x - nx * wT * 0.42, mid.y - ny * wT * 0.42, TL.x, TL.y);
    ctx.quadraticCurveTo(topC.x - ny * 4, topC.y + nx * 4, TR.x, TR.y);
    ctx.quadraticCurveTo(mid.x + nx * wT * 0.42, mid.y + ny * wT * 0.42, BR.x, BR.y);
    ctx.closePath();
  };
  path(); fs(ctx, cast.skin, cast.skinL, LW * 1.4); path(); ctx.fillStyle = cast.skin; ctx.fill();
  ctx.save(); path(); ctx.clip();
  const gs = ctx.createLinearGradient(topC.x, topC.y, base.x, base.y); gs.addColorStop(0, rgba(mixC(cast.skinD, '#8a4a3a', 0.35), 0.95)); gs.addColorStop(0.55, rgba(cast.skinD, 0.25)); gs.addColorStop(1, rgba(cast.skinD, 0.1));
  ctx.fillStyle = gs; ctx.fillRect(Math.min(BL.x, TL.x) - 20, Math.min(TL.y, TR.y) - 10, 80, L + 30);
  const sideK = -Math.sign(st || 1); // shade on the side turned away from the light
  const gx = ctx.createLinearGradient(mid.x - nx * wB / 2 * sideK, mid.y - ny * wB / 2 * sideK, mid.x + nx * wB / 2 * sideK, mid.y + ny * wB / 2 * sideK); gx.addColorStop(0, rgba('#ffffff', 0.14)); gx.addColorStop(0.65, rgba('#ffffff', 0)); gx.addColorStop(1, rgba(cast.skinD, 0.5));
  ctx.fillStyle = gx; ctx.fillRect(Math.min(BL.x, TL.x) - 20, Math.min(TL.y, TR.y) - 10, 80, L + 30);
  ctx.beginPath(); ctx.moveTo(lerp(TL.x, BL.x, 0.15) + nx * 3, lerp(TL.y, BL.y, 0.15) + ny * 3); ctx.quadraticCurveTo(mid.x + nx * 1, mid.y + ny * 1, base.x + nx * 2, base.y + ny * 2 - 2); fs(ctx, null, rgba(cast.skinL, 0.28), 1.3);
  ctx.restore();
}

// ---------- full body (called from character.drawChar inside the character transform) ----------
function drawBody(ctx, p, g, swing, cast, extra) {
  const o = cast.outfitC ? Object.assign({}, OUTFIT, cast.outfitC) : OUTFIT; const back = !!p.back; const prof = clamp(Math.abs(g.st) * 1.25);
  if (!p.hideLegs) {
    const order = ['L', 'R'].sort((a, b) => g.legs[a].z - g.legs[b].z);
    for (const k of order) {
      const Lg = g.legs[k]; const far = Math.abs(g.st) > 0.2 && Lg.z < 0;
      Lg.w = prof;
      shoe(ctx, Lg, o, back);
      leg(ctx, Lg, k === 'L' ? -1 : 1, o, far, g.st, back);
    }
    ctx.save(); ctx.translate(g.hip.x, g.hip.y); ctx.rotate(p.lean); ctx.scale(g.sx * g.bw, g.sy); pelvis(ctx, o, back); ctx.restore();
  }
  const armList = [[-1, p.armL, g.shL, 'L'], [1, p.armR, g.shR, 'R']];
  const drawArm = ([side, armP, sh, k]) => {
    const A = g.arms[k], hp = A.H;
    const near = (k === 'L' ? -1 : 1) * Math.sign(g.st) < 0 ? 1 : 0;
    const ang = arm(ctx, A, o, prof > 0.45 && near && !back ? clamp((prof - 0.45) * 3) : 0);
    const prop = p.hold[k];
    const htype = p.mic === k || p.horn === k ? 'hold' : armP.hand, sdh = side * p.flip;
    const holding = !!(prop || p.mic === k || p.horn === k);
    // power grip: wrist in slight ulnar deviation (toward the little finger)
    const hang = armP.handRot !== undefined ? armP.handRot : ang + (holding && (htype === 'hold' || htype === 'fist') ? -0.2 * (sdh < 0 ? -1 : 1) : 0);
    const layered = holding && GRIP_TYPES.has(htype) && htype !== 'pen';
    const grip = gripFrame(hp.x, hp.y, hang, htype, sdh);
    if (layered) hand(ctx, hp.x, hp.y, hang, htype, cast, sdh, 'back'); // fingertips behind the held object
    if (prop) prop(ctx, hp.x, hp.y, ang, p, grip);
    if (p.mic === k) extra.drawMic(ctx, hp, g.mouth, side);
    if (p.horn === k) extra.drawHorn(ctx, g.mouth, side, p.t, p.hornBlow !== undefined ? p.hornBlow : 1);
    hand(ctx, hp.x, hp.y, hang, htype, cast, sdh, layered ? 'front' : undefined);
    if (p.hold[k + 'front']) p.hold[k + 'front'](ctx, hp.x, hp.y, ang, p);
  };
  const isBehind = a => a[1].behind || (Math.abs(g.st) > 0.3 && g.arms[a[3]].z < 0 && !a[1].front && p.mic !== a[3]);
  armList.filter(isBehind).forEach(drawArm);
  neck(ctx, p, g, cast);
  ctx.save(); ctx.translate(g.hip.x, g.hip.y); ctx.rotate(p.lean); ctx.scale(g.sx * g.bw, g.sy); torso(ctx, p, o, cast, swing, g.st, back); ctx.restore();
  armList.filter(a => !isBehind(a) && a[1].underHead).forEach(drawArm);
  ctx.save(); ctx.translate(g.head.x, g.head.y); ctx.rotate(p.lean + p.headTilt); ctx.scale(g.B.headS * (1 + p.squash * 0.15), g.B.headS * (1 - p.squash * 0.1));
  drawHead(ctx, p, cast, swing, extra.blinkAmt);
  ctx.restore();
  armList.filter(a => !isBehind(a) && !a[1].underHead).forEach(drawArm);
}

module.exports = { BUILD, CAST, OUTFIT, drawBody, drawHead, hand, handRig, handBones, gripFrame, penShape, penNib, logo, HAND_POSES, HAND_S };
