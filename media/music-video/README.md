# Boosteryuk — Official Music Video (source)

Video musik animasi 1920×1080/30 fps sepanjang lagu (3:53,7), dibangun 100% dari kode: karakter kartun rubber-hose yang ekspresif, 77 shot yang disinkronkan ke beat, subtitle kecil di bawah-tengah.

## Build
```bash
npm install                       # @napi-rs/canvas + font brand (@fontsource)
pip install librosa fonttools brotli
python3 analysis/beats.py assets/song.mp3   # tempo, beat, envelope (sudah ada: analysis/beats.json)
node src/make.js --workers 2      # render semua shot -> concat -> mux audio -> SRT
```
Output:
- `out/Boosteryuk_Official_Music_Video_1080p.mp4`
- `out/Boosteryuk_lirik_ID.srt` (lirik bersih untuk CC)

Revisi satu/dua shot saja: `node src/make.js --only 12,13` (shot lain dipakai ulang dari `out/shots/`).

Uji rig: `node tests/gait_check.js` (slip & jangkauan kaki), `node tests/gait_sheet.js out/gait.png`, `node tests/arm_sheet.js out/arm.png`.

Preview frame: `node src/preview.js 12.5 70.2` atau contact sheet `node src/preview.js --sheet nama 1 2 3 …`.

## Struktur
| Path | Isi |
|---|---|
| `src/engine.js` | Konstanta, easing, keyframe, sinkronisasi beat, helper gambar, ikon |
| `src/chibi.js` | Renderer karakter utama v2 (chibi, hoodie biru): memakai rig yang sama dengan build sendiri |
| `src/character.js` | Rig karakter: lengan & kaki IK 3D anatomis, model kaki/sepatu, gait jalan/lari biomekanis, rig mic, rambut shaggy, 25+ ekspresi, kepala pseudo-3D |
| `src/bg.js` | Background: kamar, ruang kerja, kota, langit, panggung, ruang server, bukit, efek |
| `src/ui.js` | Wordmark brand, HP/laptop + layar (sosmed, Boosteryuk, dashboard), props |
| `src/shots1.js`, `src/shots2.js` | 77 shot (0:00–1:32, 1:32–3:53) |
| `src/timeline.js` | Driver frame, snap ke beat, transisi, subtitle |
| `src/subtitles.js` | Cue lirik bersih + ekspor SRT |
| `src/render.js`, `src/make.js` | Render per shot (ffmpeg) + build penuh |
| `assets/logo/` | Logo resmi Boosteryuk (PNG transparan) |
| `analysis/` | Analisis audio (librosa) |
| `docs/` | PRD, ADR, ERD/model data, storyboard, riset, audit |
| `design/tahun-baru/` | Desain karakter lagu "Semangat Tahun Baru": model sheet, 16 ekspresi, 12 pose, storyboard + 8 key frame bridge |
| `WORKLOG.md` | Catatan kerja |

## Dokumen
[PRD](docs/PRD.md) · [ADR](docs/ADR.md) · [Model data/ERD](docs/DATA-MODEL.md) · [Storyboard](docs/STORYBOARD.md) · [Riset](docs/RESEARCH.md) · [Audit QA](docs/AUDIT.md)

## Desain karakter — "Semangat Tahun Baru" (Des 2026)
Praproduksi lagu kedua (desain saja, belum video). Sejak 4 Des 2026 memakai **karakter utama v2** dari lembar referensi baru ([ADR-008](docs/ADR.md#adr-008--karakter-utama-v2-chibi-di-atas-rangka-ik-yang-sama)). Lihat [design/tahun-baru](design/tahun-baru/README.md) · [Brief](design/tahun-baru/docs/BRIEF.md) · [ADR-007](docs/ADR.md#adr-007--ekspresi-sinematik--kompositor-cahaya-desain-tahun-baru).

![Lembar ekspresi Semangat Tahun Baru](design/tahun-baru/out/02_expression_sheet.png)
![Storyboard bridge](design/tahun-baru/out/04_storyboard_bridge.png)

## Video penuh — "Semangat Tahun Baru" (v3.0, Des 2026)
Animasi 3:07 dengan tokoh utama v2.2 + 8 NPC bernama + kerumunan, 59 shot. Build: `cd design/tahun-baru && node video/make.js --workers 2`. Lihat [VIDEO.md](design/tahun-baru/docs/VIDEO.md) · [ADR-011](docs/ADR.md).

![Contact sheet video 1](design/tahun-baru/docs/img/video_contact_1.png)
![Pemeran NPC](design/tahun-baru/docs/img/pemeran_npc.png)

## Cuplikan
![Ekspresi karakter](docs/img/character_expressions.jpg)
![Pose lengan anatomis (IK)](docs/img/arm_poses_ik.jpg)
![Siklus jalan & lari](docs/img/gait_walk_run.jpg)
![Rambut shaggy](docs/img/hair_shaggy.jpg)
![Contact sheet 0:00–0:37](docs/img/contact_sheet_a.jpg)
![Contact sheet 0:37–1:32](docs/img/contact_sheet_b.jpg)
![Contact sheet 1:32–2:31](docs/img/contact_sheet_c.jpg)
![Contact sheet 2:31–3:53](docs/img/contact_sheet_d.jpg)
