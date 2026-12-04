'use strict';
// Shot list -> frame. Shot boundaries are authored on lyric changes and snapped to the nearest beat (±0.12 s).
const L = require('./lib');
const { En, W, H, FPS } = L;
const { drawSubs } = require('./subs');
const DURATION = 187.224; // ffprobe of assets/semangat_tahun_baru.mp3
const FRAMES = Math.ceil(DURATION * FPS);
const raw = [...require('./shots_a'), ...require('./shots_b'), ...require('./shots_c')].sort((a, b) => a.at - b.at);
const shots = raw.map((s, i) => Object.assign({}, s, { idx: i, start: i === 0 ? 0 : (s.exact ? s.at : L.snap(s.at)) }));
shots.forEach((s, i) => { s.end = i < shots.length - 1 ? shots[i + 1].start : DURATION; s.f0 = Math.round(s.start * FPS); s.f1 = Math.round(s.end * FPS); });
shots[shots.length - 1].f1 = FRAMES;
function shotAt(t) { let lo = 0; for (let i = 0; i < shots.length; i++) if (shots[i].start <= t + 1e-6) lo = i; return shots[lo]; }
function drawFrame(ctx, t, o = {}) {
  const s = shotAt(t), lt = t - s.start, len = s.end - s.start;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, lt, t, len); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  if (s.whipIn && lt < 0.2) L.whip(ctx, 1 - lt / 0.2, s.whipIn);
  if (s.whipOut && lt > len - 0.2) L.whip(ctx, (lt - (len - 0.2)) / 0.2, s.whipOut);
  En.vignette(ctx, s.vign ?? 0.3);
  if (o.subs !== false) drawSubs(ctx, t);
}
module.exports = { shots, drawFrame, DURATION, FRAMES, shotAt };
