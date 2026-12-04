'use strict';
// Supporting cast (NPCs) for the "Semangat Tahun Baru" music video. All share the chibi v2 rig and proportions
// with the hero; they differ by hair style, skin, outfit colours and accessories (no Boosteryuk print on NPCs).
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const C = require(path.join(ROOT, 'src', 'character'));
const CH = require(path.join(ROOT, 'src', 'chibi'));
const H = CH.CAST;
const fit = (top, pants, shoe, extra) => Object.assign({
  top, topL: mix(top, '#ffffff', 0.35), topD: mix(top, '#000000', 0.18), topDD: mix(top, '#000000', 0.32), topLine: mix(top, '#0b1020', 0.5), rib: mix(top, '#000000', 0.08),
  pants, pantsL: mix(pants, '#ffffff', 0.18), pantsD: mix(pants, '#000000', 0.3), pantsLine: mix(pants, '#000000', 0.55),
  shoe, shoeL: mix(shoe, '#ffffff', 0.3), shoeD: mix(shoe, '#000000', 0.25), shoeLine: mix(shoe, '#0b1020', 0.55), shoeW: '#f6f8fd', shoeWD: '#c7d0e6',
  noLogo: true, string: mix(top, '#ffffff', 0.6),
}, extra);
function mix(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const SKIN = {
  light: { skin: '#fcd6ba', skinD: '#f1ad8b', skinL: '#cc8668', blushC: '#f7907f' },
  tan: { skin: '#e8b48c', skinD: '#cf8f66', skinL: '#a86a48', blushC: '#e9806b' },
  brown: { skin: '#c88a5e', skinD: '#a96c45', skinL: '#7e4a2c', blushC: '#d4705a' },
  deep: { skin: '#9c6640', skinD: '#7e4d2d', skinL: '#57321b', blushC: '#b85b45' },
};
const HAIR = {
  black: { hair: '#1f1a1c', hairM: '#2f282b', hairH: '#5a5058', hairD: '#120e10', hairL: '#0a0708', brow: '#1a1416' },
  brown: { hair: '#4a2a1c', hairM: '#62382a', hairH: '#9a6a4a', hairD: '#2e170e', hairL: '#1e0e08', brow: '#2e170e' },
  grey: { hair: '#8d8a90', hairM: '#a6a3a9', hairH: '#d4d2d6', hairD: '#5c5a60', hairL: '#3a383e', brow: '#5c5a60' },
  auburn: { hair: '#7a3420', hairM: '#93432a', hairH: '#c9764e', hairD: '#4d1e12', hairL: '#2e1009', brow: '#4d1e12' },
};
const EYES = { brown: { iris: '#6a3a1e', irisD: '#2e1408', irisL: '#b8773f' }, dark: { iris: '#3a2416', irisD: '#160a05', irisL: '#7a5232' } };
function mk(key, o) { C.CAST[key] = Object.assign({}, H, SKIN[o.skin || 'light'], HAIR[o.hair || 'black'], EYES[o.eyes || 'dark'], { hairStyle: o.style, outfitC: o.fit }, o.extra || {}); return key; }

// Named friends (recurring) + community (verse 2) + crowd templates
const NPC = {
  sari: mk('sari', { skin: 'light', style: 'hijab', fit: fit('#f59e0b', '#1e3a5f', '#f8fafc'), extra: { hijab: '#f9a8d4', hijabPin: '#fde047' } }),
  budi: mk('budi', { skin: 'brown', hair: 'black', style: 'buzz', fit: fit('#ef4444', '#334155', '#111827') }),
  nara: mk('nara', { skin: 'tan', hair: 'black', style: 'ponytail', fit: fit('#a855f7', '#1f2937', '#f472b6'), extra: { tie: '#22d3ee' } }),
  dimas: mk('dimas', { skin: 'light', hair: 'brown', style: 'short', fit: fit('#16a34a', '#3f3f46', '#f97316') }),
  joko: mk('joko', { skin: 'deep', hair: 'grey', style: 'short', fit: fit('#92400e', '#3f2a1a', '#3f2a1a') }), // street-food seller (UMKM)
  rina: mk('rina', { skin: 'tan', style: 'hijab', fit: fit('#0d9488', '#334155', '#f8fafc'), extra: { hijab: '#34d399', hijabD: '#0f766e' } }), // shop owner
  kid1: mk('kid1', { skin: 'tan', hair: 'black', style: 'short', fit: fit('#facc15', '#2563eb', '#ef4444') }),
  kid2: mk('kid2', { skin: 'brown', hair: 'auburn', style: 'ponytail', fit: fit('#fb7185', '#7c3aed', '#f8fafc'), extra: { tie: '#fde047' } }),
};
// NPC accessory defaults (merged into pose.acc by the actor helper)
const ACC = { budi: { cap: '#ef4444' }, dimas: { glasses: '#1f2937' }, joko: { peci: true }, kid1: {}, kid2: {} };

// Crowd: deterministic variety from a seed
const CROWD_TOPS = ['#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b', '#0ea5e9', '#84cc16', '#e11d48'];
const CROWD_PANTS = ['#1e293b', '#334155', '#1e3a8a', '#3f3f46', '#44403c', '#0f172a'];
const STYLES = ['short', 'buzz', 'long', 'ponytail', 'hijab', 'short', 'long'];
const crowdKeys = [];
for (let i = 0; i < 18; i++) {
  const r = k => { const x = Math.sin((i + 1) * 91.7 + k * 13.3) * 43758.5453; return x - Math.floor(x); };
  const style = STYLES[Math.floor(r(1) * STYLES.length)];
  const extra = style === 'hijab' ? { hijab: CROWD_TOPS[Math.floor(r(5) * CROWD_TOPS.length)] } : {};
  crowdKeys.push(mk('crowd' + i, { skin: ['light', 'tan', 'brown', 'deep'][Math.floor(r(2) * 4)], hair: ['black', 'black', 'brown', 'auburn'][Math.floor(r(3) * 4)], style,
    fit: fit(CROWD_TOPS[Math.floor(r(4) * CROWD_TOPS.length)], CROWD_PANTS[Math.floor(r(6) * CROWD_PANTS.length)], ['#f8fafc', '#111827', '#ef4444', '#3b82f6'][Math.floor(r(7) * 4)]), extra }));
  if (r(8) > 0.8 && style !== 'hijab') ACC['crowd' + i] = r(9) > 0.5 ? { glasses: true } : { cap: CROWD_TOPS[Math.floor(r(10) * 12)] };
}
module.exports = { NPC, ACC, crowdKeys, fit, SKIN, HAIR };
