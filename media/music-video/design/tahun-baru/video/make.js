'use strict';
// Full build: parallel shot render -> concat (-c copy) -> mux audio (-c:v copy) -> SRT. Usage: node video/make.js [--workers 2] [--only i,j]
const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const { shots, FRAMES, DURATION } = require('./timeline'); const { srt } = require('./subs');
const BASE = path.join(__dirname, '..'), OUT = path.join(BASE, 'out', 'video');
const args = process.argv.slice(2), workers = Number(args[args.indexOf('--workers') + 1]) || 2;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',').map(Number) : null;
const run = (cmd, a) => new Promise((res, rej) => { const p = spawn(cmd, a, { stdio: 'inherit' }); p.on('close', c => (c === 0 ? res() : rej(new Error(cmd + ' exit ' + c)))); });
(async () => {
  const t0 = Date.now(); const todo = only || shots.map(s => s.idx);
  const bins = Array.from({ length: workers }, () => ({ n: 0, ids: [] }));
  [...todo].sort((a, b) => (shots[b].f1 - shots[b].f0) - (shots[a].f1 - shots[a].f0)).forEach(i => { const b = bins.reduce((m, x) => (x.n < m.n ? x : m)); b.ids.push(i); b.n += shots[i].f1 - shots[i].f0; });
  await Promise.all(bins.filter(b => b.ids.length).map(b => run('node', [path.join(__dirname, 'render.js'), ...b.ids.sort((x, y) => x - y).map(String)])));
  console.log(`render done in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  fs.writeFileSync(path.join(OUT, 'concat.txt'), shots.map(s => `file '${path.join(OUT, 'shots', String(s.idx).padStart(3, '0') + '.mp4')}'`).join('\n') + '\n');
  const silent = path.join(OUT, 'video_silent.mp4');
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'concat.txt'), '-c', 'copy', silent]);
  const final = path.join(OUT, 'Semangat_Tahun_Baru_Boosteryuk_1080p.mp4'), tmp = final.replace('.mp4', '.part.mp4');
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', path.join(BASE, 'assets', 'semangat_tahun_baru.mp3'), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', '-metadata', 'title=Semangat Tahun Baru - Boosteryuk', '-f', 'mp4', tmp]);
  fs.renameSync(tmp, final);
  fs.writeFileSync(path.join(OUT, 'Semangat_Tahun_Baru_lirik_ID.srt'), srt());
  console.log('final:', final, `frames ${FRAMES}, ${DURATION}s, total ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})().catch(e => { console.error(e); process.exit(1); });
