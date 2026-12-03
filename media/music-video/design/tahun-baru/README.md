# Desain Karakter — "Semangat Tahun Baru"

Praproduksi untuk lagu baru Boosteryuk. Isinya pose dan ekspresi baru untuk karakter utama yang mengikuti alur lirik. Fokusnya bridge 02:01–02:15 (*kembang api hanya sesaat, tapi kepercayaan harus terjaga, waktu terus berjalan, kesempatan tidak menunggu*), digarap seperti adegan film pendek. **Tahap ini hanya desain; video belum dibuat.**

## Build
Dari folder ini (dependensi memakai `node_modules` di root `media/music-video/`):
```bash
node src/sheets.js            # 4 lembar: model | expr | pose | board (bisa dipilih: node src/sheets.js expr)
node src/render_bridge.js     # 8 key frame bridge 1920×1080 (bisa dipilih: node src/render_bridge.js P5 P7)
node ../../tests/gait_check.js  # regresi rig: slip & celah kaki harus 0
```

## Hasil
| | |
|---|---|
| ![Model sheet](out/01_model_sheet.png) | ![Lembar ekspresi](out/02_expression_sheet.png) |
| ![Lembar pose](out/03_pose_sheet.png) | ![Storyboard bridge](out/04_storyboard_bridge.png) |

Key frame bridge: `out/bridge/P1.png` … `P8.png`.

## Struktur
| Path | Isi |
|---|---|
| `src/kit.js` | Toolkit adegan: kompositor cahaya `lit()`, langit malam, kembang api, rooftop, sparkler, nyala hati, jam langit, kerumunan, pintu cahaya, latar lembar |
| `src/bridge.js` | 8 panel bridge (timecode, shot, lirik, ekspresi, akting, kamera, cahaya + fungsi gambar) |
| `src/render_bridge.js` | Render panel ke `out/bridge/` |
| `src/sheets.js` | Model sheet, lembar ekspresi, lembar pose, storyboard + color script |
| `assets/` | Lagu + SRT asli |
| `analysis/beats.json` | Tempo, beat, energi per detik (librosa) |
| `docs/` | [Brief/PRD](docs/BRIEF.md) · [Riset](docs/RESEARCH.md) · [Audit](docs/AUDIT.md) |

Keputusan arsitektur ada di [ADR-007](../../docs/ADR.md#adr-007--ekspresi-sinematik--kompositor-cahaya-desain-tahun-baru). Parameter baru tercatat di [model data](../../docs/DATA-MODEL.md).
