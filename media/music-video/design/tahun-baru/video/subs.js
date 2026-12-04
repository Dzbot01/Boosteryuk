'use strict';
// Lyric cues (cleaned from assets/lirik_original.srt, auto-transcribed): "Busteryuk" -> brand spelling "Boosteryuk",
// re-segmented at sentence boundaries (split times interpolated by syllables), music descriptors removed.
const L = require('./lib');
const { En } = L;
const { rr, fs, text, tw, rgba, clamp } = En;
const CUES = [
  [5.80, 7.40, 'Tiga…'], [7.96, 9.40, 'dua…'], [9.76, 11.20, 'satu…'], [11.36, 13.40, 'Selamat tahun baruuu!'],
  [33.94, 36.80, 'Lembar baru telah terbuka.'], [37.68, 41.30, 'Setiap langkah dimulai dari keyakinan.'],
  [41.30, 45.00, 'Resolusi kau tulis dengan penuh tekad.'], [45.00, 48.34, 'Tahun ini saatnya kau dilirik dunia.'],
  [50.38, 53.30, 'Perjalanan tidak selalu mudah.'], [54.00, 56.88, 'Butuh strategi yang terarah.'],
  [57.58, 60.60, 'Jangan hanya menunggu keajaiban.'], [60.60, 64.10, 'Pilih solusi yang tepat dan stabil.'],
  [66.36, 67.44, 'Boosteryuk!'], [67.96, 72.90, 'Awali tahun baru dengan semangat baru.'], [72.90, 74.84, 'Boosteryuk!'],
  [74.84, 77.00, 'Tingkatkan performa akunmu.'], [77.00, 80.60, 'Proses tercepat bergaransi hasil pasti.'],
  [80.60, 83.26, 'Tahun baru, semangat baru,'], [83.26, 85.46, 'tumbuh lebih berarti.'],
  [91.64, 95.20, 'Boosteryuk hadir sebagai solusi.'], [95.86, 99.00, 'SMM panel dengan layanan lengkap.'],
  [99.00, 103.94, 'Dari interaksi sampai pertumbuhan.'], [103.94, 107.20, 'Konsisten melangkah sepanjang masa.'],
  [107.20, 109.60, 'Keamanan jadi prioritas.'], [109.60, 112.00, 'Kecepatan jadi kualitas.'],
  [112.00, 115.38, 'Untuk kreator, pelaku usaha,'], [115.82, 118.88, 'semua bisa tumbuh bersama.'],
  [121.96, 125.90, 'Kembang api hanya sesaat,'], [125.90, 130.00, 'tapi kepercayaan harus terjaga.'],
  [130.00, 133.30, 'Waktu terus berjalan,'], [133.30, 135.40, 'kesempatan tidak menunggu.'],
  [138.58, 140.18, 'Boosteryuk!'], [140.18, 144.60, 'Awali tahun baru dengan semangat baru.'], [144.60, 146.42, 'Boosteryuk!'],
  [146.56, 149.00, 'Tingkatkan performa akunmu.'], [149.00, 152.86, 'Proses tercepat bergaransi hasil pasti.'],
  [155.26, 157.60, 'Menuju jenjang yang lebih tinggi.'], [157.60, 158.90, 'Boosteryuk!'],
  [160.84, 163.20, 'Selalu menjadi pilihan.'], [163.20, 169.20, 'Saatnya bertumbuh dengan\narah yang jelas bersama.'],
  [171.38, 172.60, 'Boosteryuk!'], [174.80, 176.00, 'Boosteryuk!'], [178.22, 179.50, 'Boosteryuk!'], [181.70, 182.80, 'Boosteryuk!'],
];
const SIZE = 34, LINE_H = 44, BOTTOM = 1080 - 54;
function drawSubs(ctx, t) {
  for (const [a, b, str] of CUES) {
    if (t < a - 0.01 || t > b + 0.01) continue;
    const fade = Math.min(clamp((t - a) / 0.14), clamp((b - t) / 0.14)), rise = (1 - clamp((t - a) / 0.14)) * 8;
    const lines = str.split('\n');
    ctx.save(); ctx.globalAlpha = fade;
    lines.forEach((ln, i) => { const y = BOTTOM - (lines.length - 1 - i) * LINE_H + rise, w = tw(ctx, ln, SIZE, 'PJS700');
      rr(ctx, 960 - w / 2 - 18, y - SIZE * 0.78, w + 36, SIZE * 1.42, 12); fs(ctx, rgba('#0b1222', 0.5));
      text(ctx, ln, 960, y, { size: SIZE, font: 'PJS700', color: '#ffffff', stroke: rgba('#0b1222', 0.85), lw: 6, base: 'middle' }); });
    ctx.restore();
  }
}
function srt() {
  const f = s => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(r).padStart(3, '0')}`; };
  return CUES.map(([a, b, s], i) => `${i + 1}\n${f(a)} --> ${f(b)}\n${s}\n`).join('\n');
}
module.exports = { CUES, drawSubs, srt };
