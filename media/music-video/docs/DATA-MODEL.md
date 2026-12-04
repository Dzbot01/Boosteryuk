# Model Data (ERD) — Timeline Video

Video ini "data-driven": timeline adalah daftar entitas yang dievaluasi per frame. Model di bawah setara ERD untuk sistem render.

```mermaid
erDiagram
    TIMELINE ||--o{ SHOT : "berisi (77)"
    TIMELINE ||--|| BEAT_MAP : "disinkronkan ke"
    TIMELINE ||--o{ SUBTITLE_CUE : "menampilkan (35)"
    SHOT ||--o{ ACTOR_POSE : "menggambar per frame"
    SHOT }o--o{ PROP : "memakai"
    SHOT }o--|| BACKGROUND : "memakai"
    ACTOR_POSE }o--|| CAST : "karakter"
    ACTOR_POSE }o--|| OUTFIT : "pakaian"
    ACTOR_POSE }o--|| EXPRESSION : "ekspresi (blend 2)"
    ACTOR_POSE ||--o{ LIMB_TARGET : "4 anggota tubuh"

    TIMELINE { float duration "233.712 s" int frames "7012" int fps "30" }
    SHOT { int idx PK string name float at "waktu rencana" float start "di-snap ke beat" float end int f0 int f1 string trans "cut|zoom" fn draw "(ctx, lt, T, dur)" }
    BEAT_MAP { float tempo "161.5" float[] beats "614" int downbeat_phase float[] rms30 float[] voc30 }
    SUBTITLE_CUE { float start float end string text "maks 2 baris" }
    ACTOR_POSE { float x float y float s int flip float turn "-1..1" float lean float crouch float jump float squash float headTilt string mic "R|L (opsional)" string horn "R|L terompet (opsional)" obj look obj fx "sweat|tear(0-1)|..." obj acc "partyHat|..." obj hold }
    LIMB_TARGET { string limb "armL|armR|legL|legR" float x float y float z "kedalaman (opsional, auto)" float pitch "kaki: + jari naik / - tumit naik" float elbowOut "opsional" float kneeUp "kaki: lutut ke depan (duduk)" string hand "open|fist|point|thumb|peace|ok|hold|one|three|cup|reach|pen" }
    CAST { string id PK "main|sari|budi|maya" string skin string hair string style "shaggy(main)|long|buzz|bun" }
    OUTFIT { string id PK "hoodie|pajama|pink|orange|purple|green" string top string pants string shoe }
    EXPRESSION { string id PK "42 preset" string eye "normal|wide|happy|closed|squeeze|star|heart|wink" float lidTop float lidAng float browY float browAng float mOpen float smile float mW float blush float pupil float wet "0-1 mata berkaca" float press "0-1 bibir menahan" float clench "0-1 gigi terkatup" string shine "fireworks|fire|warm|null" }
    PROP { string id PK "phone|laptop|rocket|speedometer|shield|trophy|plant|..." }
    BACKGROUND { string id PK "bedroom|deskRoom|brandBg|stage|serverRoom|hills|sky+city" }
```

## Model data desain "Semangat Tahun Baru" (`design/tahun-baru/`)

```mermaid
erDiagram
    DESIGN_SET ||--o{ SHEET : "4 lembar"
    DESIGN_SET ||--o{ BRIDGE_PANEL : "8 key frame"
    SHEET ||--o{ SHEET_CELL : "ekspresi (16) / pose (12)"
    SHEET_CELL }o--|| EXPRESSION : "memakai preset"
    BRIDGE_PANEL ||--|| ACTOR_POSE : "pose karakter"
    BRIDGE_PANEL ||--o{ LIGHT : "lit()"
    BRIDGE_PANEL }o--|| COLOR_BEAT : "color script"

    DESIGN_SET { string song "semangat_tahun_baru.mp3" float duration "187.224 s" float tempo "136" }
    SHEET { string id PK "model|expr|pose|board" string file "out/0N_*.png" int w int h }
    SHEET_CELL { int no string tc "mm:ss" string title string lyric string note "catatan akting" string[] bg "warna suasana" }
    BRIDGE_PANEL { string id PK "P1..P8" string tc "02:01.9.." string shot "WIDE|MCU|MS|ECU|INSERT|ACTION" string lyric string expr string act string cam string light fn draw }
    LIGHT { string kind "r|lin|fill" float[] geom string color float a }
    COLOR_BEAT { string beat "Euforia..Bergerak" string from string to }
```

## Profil build & cast (ADR-008)

```mermaid
erDiagram
    CAST ||--|| BUILD : "proporsi"
    CAST ||--o| RENDERER : "rig"
    CAST { string id PK "main|sari|budi|maya|chibi" string rig "null (v1.2) | chibi" string skin string hair string iris }
    BUILD { float hipY float hipW float shW float shY float neckY float headDY float headS float Lup float Lfore float Lthigh float Lshin obj foot "number | {x, xs, y}" float mouthX float mouthY float stance }
    RENDERER { string file "src/character.js | src/chibi.js" fn drawBody fn drawHead fn hand }
```
- `BUILD0` (v1.2) dipakai bila cast tidak punya `build`. `chibi.BUILD`: pinggul −122, kepala ×0,8, kaki {1,3; 1,5; 1,8}, jarak kaki ±33 (×|cos(turn)|).
- `ACTOR_POSE.back` (baru): menggambar tampak belakang. Untuk tampak samping cukup pakai `turn ±1,95`.

## Rangka tangan & logo (ADR-009)

```mermaid
erDiagram
    HAND ||--|| HAND_POSE : "pose"
    HAND ||--|{ FINGER : "4 jari"
    HAND ||--|| THUMB : "ibu jari"
    FINGER ||--|{ PHALANX : "3 ruas"
    HAND_POSE { string id PK "open|reach|fist|hold|pen|point|one|thumb|peace|three|ok|cup" float[][] flex "4 x [MCP, PIP, DIP] rad" float spread string thumb "rest|out|across|wrap|up|pinch" bool grip "properti di antara lapisan" bool palmView }
    FINGER { string name "index|middle|ring|pinky" float knuckleY float[] lens "3 ruas" float width float splay }
    THUMB { obj base "CMC" float[] lens "6.6, 5.4, 4.6" }
    LOGO_MARK { string file "assets/logo/boosteryuk-mark-b-trim.png" int w "470" int h "353" string mono "warna sablon" string glow }
```
- Urutan gambar genggaman: `hand(back)` → properti → `hand(front)`.

## Aturan integritas
- `SHOT.start` naik monoton; `SHOT.end = SHOT[i+1].start`; shot terakhir berakhir di `TIMELINE.duration`.
- Σ(`f1 − f0`) = `TIMELINE.frames` (7012) — diverifikasi di AUDIT.
- Karakter utama selalu `CAST=main`; outfit hanya `pajama` (adegan pagi) → `hoodie` (setelah ganti baju di 0:16).
- Lengan/kaki: panjang segmen tetap (62+58 / 50+48 + tinggi pergelangan 18); siku/lutut diselesaikan IK 3D + pole vector (ADR-005/006).
- Target kaki = titik kontak tanah di bawah pergelangan; gait jalan/lari dihitung dari jarak tempuh (slip 0).
- `SUBTITLE_CUE` tidak tumpang tindih; ≤ 2 baris; ≤ 42 karakter/baris.
- Parameter ekspresi baru (`wet`, `press`, `clench`, `shine`, `fx.tear`, `acc.partyHat`, `horn`, `kneeUp`) default 0/`null`, sehingga shot lama tidak berubah (ADR-007).
- Desain tahun baru: `acc.partyHat` hanya untuk sel/panel sebelum 01:30; `BRIDGE_PANEL.tc` naik monoton di rentang lirik SRT #27–29.

## Lokasi kode
| Entitas | File |
|---|---|
| TIMELINE, frame driver | `src/timeline.js` |
| SHOT | `src/shots1.js`, `src/shots2.js` |
| ACTOR_POSE, CAST, OUTFIT, EXPRESSION | `src/character.js` |
| BACKGROUND | `src/bg.js` |
| PROP, UI layar | `src/ui.js` |
| BEAT_MAP | `analysis/beats.py` → `analysis/beats.json` |
| SUBTITLE_CUE | `src/subtitles.js` |
| DESIGN_SET, SHEET, SHEET_CELL, COLOR_BEAT | `design/tahun-baru/src/sheets.js` |
| BRIDGE_PANEL | `design/tahun-baru/src/bridge.js` |
| LIGHT (`lit()`) | `design/tahun-baru/src/kit.js` |

## v2.2 — Lari & genggaman
- `runParams({speed})` → `{ v, step, duty, D, stance, aF, aB, Hh, Hk }`: panjang langkah, porsi tapak per kaki, jarak satu siklus, panjang tapak, kaki depan/belakang pinggul, tinggi tumit, dan tinggi lutut.
- `runCycle(dist, {speed, dir})` → objek pose (`legL`, `legR`, `armL`, `armR`, `lean`, `crouch`, `headTilt`, `phase`) untuk jarak tempuh `dist`.
- `runKey('contact'|'down'|'push'|'flight', {speed})` → pose kunci.
- Callback `hold`: `(ctx, x, y, ang, pose, grip)` dengan `grip = { x, y, axis }` (pusat benda dan sumbu genggaman, dalam ruang karakter).
- `HAND_POSES` tipe genggam: `hold`, `fist`, `pen`, `flat`.
