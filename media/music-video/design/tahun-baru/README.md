# Desain Karakter — "Semangat Tahun Baru"

Praproduksi untuk lagu baru Boosteryuk. **v2 (4 Des 2026): memakai karakter baru** dari lembar referensi pengguna (`ref/karakter_baru_ref.png`), dibangun ulang di rig IK yang sama (`src/chibi.js`). Isinya pose dan ekspresi baru untuk karakter utama yang mengikuti alur lirik. Fokusnya bridge 02:01–02:15 (*kembang api hanya sesaat, tapi kepercayaan harus terjaga, waktu terus berjalan, kesempatan tidak menunggu*), digarap seperti adegan film pendek. **Tahap ini hanya desain; video belum dibuat.**

## Build
Dari folder ini (dependensi memakai `node_modules` di root `media/music-video/`):
```bash
node src/sheets.js            # 4 lembar: model | expr | pose | board (bisa dipilih: node src/sheets.js expr)
node src/render_bridge.js     # 8 key frame bridge 1920×1080 (bisa dipilih: node src/render_bridge.js P5 P7)
node ../../tests/gait_check.js  # regresi rig: slip & celah kaki harus 0
node ../../tests/chibi_sheet.js /tmp/chibi.png  # cek karakter v2: turnaround, rangka, ekspresi, pose
```

## Hasil
| | |
|---|---|
| ![Model sheet](out/01_model_sheet.png) | ![Lembar ekspresi](out/02_expression_sheet.png) |
| ![Lembar pose](out/03_pose_sheet.png) | ![Storyboard bridge](out/04_storyboard_bridge.png) |

Key frame bridge: `out/bridge/P1.png` … `P8.png`.

Rangka jari (v2.1):
![Rangka tangan](docs/img/rangka_tangan_pose.png)

Referensi vs hasil rig:
![Perbandingan](docs/img/perbandingan_referensi_vs_rig.png)

## Struktur
| Path | Isi |
|---|---|
| `src/kit.js` | Toolkit adegan: kompositor cahaya `lit()`, langit malam, kembang api, rooftop, sparkler, nyala hati, jam langit, kerumunan, pintu cahaya, latar lembar |
| `src/bridge.js` | 8 panel bridge (timecode, shot, lirik, ekspresi, akting, kamera, cahaya + fungsi gambar) |
| `src/render_bridge.js` | Render panel ke `out/bridge/` |
| `src/sheets.js` | Model sheet, lembar ekspresi, lembar pose, storyboard + color script |
| `assets/` | Lagu + SRT asli |
| `ref/` | Lembar karakter referensi dari pengguna |
| `../../src/chibi.js` | Renderer karakter v2 (build chibi, hoodie biru, tampak belakang) |
| `analysis/beats.json` | Tempo, beat, energi per detik (librosa) |
| `docs/` | [Brief/PRD](docs/BRIEF.md) · [Riset](docs/RESEARCH.md) · [Audit](docs/AUDIT.md) |

Keputusan arsitektur ada di [ADR-009](../../docs/ADR.md#adr-009--logo-b-rangka-jari-tangan-dan-leher-karakter-v21) (logo B, jari, leher), [ADR-008](../../docs/ADR.md#adr-008--karakter-utama-v2-chibi-di-atas-rangka-ik-yang-sama) (karakter baru) dan [ADR-007](../../docs/ADR.md#adr-007--ekspresi-sinematik--kompositor-cahaya-desain-tahun-baru). Parameter baru tercatat di [model data](../../docs/DATA-MODEL.md).
