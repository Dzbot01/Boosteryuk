# Worklog — Boosteryuk Official Music Video

## 2026-11-09 (WIB)
| Jam | Kegiatan |
|---|---|
| 14:33 | Brief diterima: video musik resmi sepanjang lagu, tema SMM panel + hosting tercepat, karakter kartun ekspresif yang sama di semua scene, subtitle kecil bawah-tengah |
| 14:35 | Inventaris aset: MP3 233,7 s (48 kHz), SRT transkrip otomatis 39 cue |
| 14:36 | Audit brand dari repo `Dzbot01/boosteryuk.com` (warna cyan/navy, font, wordmark, klaim OG) dan `Dzbot01/Boosteryuk` (ada `docs/hostvds` → lini hosting) |
| 14:37 | Analisis audio (librosa): 161,5 BPM, 614 beat, peta energi, envelope vokal 30 fps |
| 14:38 | Riset: Netflix Timed Text Style Guide, 12 prinsip animasi, ritme montage → `docs/RESEARCH.md` |
| 14:40 | ADR render pipeline (Canvas 2D Node → ffmpeg) & rig karakter rubber-hose |
| 14:45 | Engine (easing, keyframe, beat-sync, ikon) + rig karakter; uji 16 ekspresi |
| 14:50 | Background (kamar, ruang kerja, kota, panggung, ruang server, bukit), props, layar UI |
| 14:55 | Timeline 77 shot (shots1: 0:00–1:32, shots2: 1:32–3:53), subtitle bersih |
| 15:00 | Pass QA visual #1 (4 contact sheet) → 12 perbaikan komposisi |
| 15:05 | Render penuh (2 worker, 240 s) → concat → mux audio |
| 15:10 | Audit otomatis 8/10 → perbaiki jumlah frame & panjang baris subtitle → render ulang 11 shot (33 s) → **10/10** |
| 15:12 | Dokumen PRD, ADR, ERD/model data, storyboard (auto), audit, README |
| 15:15 | Commit & push ke GitHub `Dzbot01/Boosteryuk` branch `feat/music-video` (folder `media/music-video/`) |

## Keputusan penting
- Ejaan brand di subtitle: "Buster Yuk" (transkrip) → **Boosteryuk**.
- Deskriptor `[musik]` tidak ditampilkan di video (video musik), tetap bisa ditambahkan di SRT bila perlu.
- MP4 final tidak di-commit (±98 MB); dikirim langsung dan dapat dibangun ulang dari source.

## 2026-11-13 (WIB) — v1.1
| Jam | Kegiatan |
|---|---|
| 15:51 | Umpan balik: gerak tangan harus seperti dunia nyata (bukan asal tekuk), mic diarahkan ke mulut, ganti logo dengan logo resmi |
| 15:53 | Riset: ROM siku (0–150°, fungsional 30–130°), 2-bone IK + pole vector (Maya/Unreal), teknik memegang mic panggung |
| 15:58 | Logo resmi dipotong (964×498, transparan) → `assets/logo/`; loader aset async |
| 16:00 | Rig baru: IK dua-tulang 3D + pole vector (lengan & kaki), auto-depth, rig mic ke mulut, preset gestur |
| 16:05 | Lembar uji 16 pose → setel ulang lambai/kepal/garuk/lari/HP; perbaiki kedipan |
| 16:10 | Render penuh v1.1 (267 s) → audit 10/10 → cek sekuens gerak & penempatan logo |
| 16:15 | Dokumen ADR-005, riset, audit v1.1; commit & push `feat/music-video` |

## 2026-11-13 (WIB) — v1.2
| Jam | Kegiatan |
|---|---|
| 16:10 | Umpan balik: jalan/lari harus realistis, sepatu & telapak menapak normal, rambut ganti ke gaya referensi |
| 16:12 | Riset gait: AAPM&R, Cal State, Healthline (float/flight), On (form lari), siklus jalan Monmouth |
| 16:20 | Model kaki baru: IK ke pergelangan, telapak berputar di tumit/bola, sepatu tampak depan↔samping, hem celana |
| 16:30 | Gait engine berbasis jarak (jalan 62/38, lari 36/64 + float), lean, ayunan lengan, penurunan pinggul otomatis |
| 16:40 | Arah badan (bahu/pinggul menyempit, urutan kedalaman), tangga realistis, rambut shaggy cokelat |
| 16:45 | Uji: gait_sheet, head_cu, gait_check (slip 0, celah 0) → scene jalan/lari diubah ke kecepatan yang cocok |
| 16:50 | Render penuh v1.2 → audit → commit & push |

## 2026-12-03 (WIB) — Desain karakter "Semangat Tahun Baru"
| Jam | Kegiatan |
|---|---|
| ±16:15 | Permintaan: desain karakter dengan pose baru dan ekspresi yang menjiwai lagu baru, khususnya bridge "kembang api hanya sesaat…". Lalu: **jangan buat video dulu, desain karakter saja.** |
| 16:18 | Analisis lagu (librosa): 136 BPM, 187,2 s; energi bridge turun ke 0,29 (02:03) lalu naik ke ±0,71 (02:16). Lirik dipetakan dari SRT. |
| 16:20 | Riset: 7 prinsip akting Ed Hooks, color script Pixar, model sheet/turnaround |
| 16:22 | Rig: parameter `wet/press/clench/shine`, 16 preset ekspresi, `fx.tear`, topi pesta, terompet, tangan `one/three/cup/reach/pen`, `kneeUp`. `gait_check` tetap slip 0 / celah 0. |
| 16:27 | Toolkit adegan `kit.js` + kompositor cahaya `lit()`; 8 key frame bridge 1920×1080 |
| 16:32 | 4 lembar: model, ekspresi, pose, storyboard + color script. Audit visual → perbaikan framing, glyph "→", kepala/topi terpotong, turnaround. |
| 16:40 | Canvas Desain (artifact) berisi ringkasan, 4 lembar, dan 8 key frame dengan catatan akting/kamera/cahaya |
| 16:45 | Dokumen: brief/PRD, riset, audit, ADR-007, model data; commit & push `feat/music-video` |

### Keputusan penting
- Video untuk lagu ini **ditunda** sampai desain disetujui.
- Bridge disusun pikiran › emosi › aksi (Ed Hooks). Topi pesta dilepas di bridge sebagai tanda pesta selesai.
- PNG desain (±5 MB) di-commit karena merupakan deliverable; `bridge_check.png` tidak di-commit.

## 2026-12-04 (WIB) — Ganti karakter: karakter utama v2 (chibi, hoodie biru)
| Jam | Kegiatan |
|---|---|
| 12:01 | Permintaan: ganti karakter dengan lembar referensi baru (lengkap dengan gambar rangka), terapkan ke semua pose dan adegan |
| 12:05 | Analisis referensi: proporsi (kepala 0,38 H, hem 0,34 H, manset 0,08 H), palet k-means per area, detail hoodie/cargo/sneakers |
| 12:10 | Rig: profil build (`BUILD0` vs `chibi.BUILD`), skala kaki {x, xs, y}, jarak kaki default. Regresi v1.2 identik byte-per-byte, `gait_check` 0. |
| 12:15 | `src/chibi.js`: renderer v2 (rambut bervolume, mata besar, hoodie + logo, cargo, sneakers, tampak belakang, tangan kecil). Enam iterasi dibandingkan berdampingan dengan referensi. |
| 12:20 | `tests/chibi_sheet.js` (turnaround, rangka, ekspresi, pose) |
| 12:25 | Desain tahun baru dirender ulang: model sheet (depan/kiri/belakang/kanan + rangka, palet baru), 16 ekspresi, 12 pose, storyboard, 8 key frame. Perbaikan: lengan P3, cahaya P5, skala pose lompat. |
| 12:30 | Kanvas desain: semua gambar diganti + artboard baru "Referensi vs rig" |
| 12:35 | Dokumen: ADR-008, model data, brief v2, riset, audit v2; commit & push |

### Keputusan penting
- Referensi berupa gambar, bukan file rig, jadi karakter dibangun ulang secara prosedural di rangka IK yang sama (ADR-008).
- Video v1.2 tetap memakai karakter lama; karakter v2 menjadi default hanya di `design/tahun-baru`.

## 2026-12-04 (WIB) — v2.1: logo B, rangka jari, leher
| Jam | Kegiatan |
|---|---|
| 12:51 | Permintaan: ganti logo Boosteryuk (kop + jaket) dengan logo B, tangan realistis dengan rangka jari, perbaiki leher |
| 12:55 | Logo: aset trim 470×353, `En.mark()` (asli / satu warna + glow, di-cache). Kop lembar, layar HP, dan sablon hoodie (dada, punggung, lengan) diganti. |
| 13:05 | Rangka tangan: telapak + 4 jari × 3 ruas + ibu jari, 12 pose tekukan, proyeksi 3/4 dorsal. Genggaman berlapis: properti disisipkan di antara jari dan telapak. Lembar uji 11 pose × 2 arah. |
| 13:15 | Leher: kepala naik 10 unit, leher dengan bayangan dagu, kerah lebih tipis, kulit tampak di bukaan V; framing kit/bridge 308 → 318 |
| 13:25 | Model sheet: overlay tulang jari di figur rangka + strip "Rangka jari" (sinar-X). P3 disusun ulang: kepalan menggenggam gagang sparkler, close-up 1,75×. |
| 13:35 | Render ulang semua lembar + 8 key frame; regresi v1.2 identik, gait chibi celah tapak 0 |
| 13:45 | Kanvas: gambar diganti + artboard "Logo B, rangka jari & leher"; dokumen ADR-009, model data, audit; commit & push |

## 2026-12-04 (WIB) — v2.2: leher, genggaman, POV menulis, lari
| Jam | Kegiatan |
|---|---|
| 13:45 | Permintaan: leher terlalu panjang/kaku, genggaman realistis, adegan menulis jadi POV tangan, lari dengan referensi yang benar |
| 13:50 | Riset: tripod dinamis (USPTO, Medbridge, NHS), power grip, biomekanika lari (Physiopedia, UltraRunning, Road Runner Sports) |
| 14:00 | Leher v2 (headDY −88, meruncing, ikut miring kepala); `HEAD_Y` 312 |
| 14:15 | Genggaman: `hold` bertingkat + deviasi ulnar, `flat` (HP/buku), `pen` tripod; `gripFrame` dan sparkler mengikuti sumbu genggaman |
| 14:35 | `scenes.writingPOV` + tangan close-up `povHand` (font Caveat); pose 00:42 diganti crop POV |
| 14:55 | `runParams/runCycle/runKey`: langkah, porsi tapak, recovery tumit, lutut, condong dari pergelangan kaki; diterapkan di P8 & 02:26; strip `run_cycle.png` |
| 15:10 | Render ulang semua; regresi v1.2 identik, gait_check 0, run_cycle 0/0; ADR-010, riset, audit; kanvas, commit & push |

## 2026-12-04 (WIB) — v3.0: video penuh "Semangat Tahun Baru"
| Jam | Kegiatan |
|---|---|
| 16:09 | Permintaan: animasi penuh, lebih dramatis, tidak kaku, ada NPC |
| 16:15 | Riset: 12 prinsip animasi (antisipasi, follow-through, arcs, secondary action); editing video musik ("cut on changes, move on beats", chorus melebar, motif berulang) |
| 16:25 | Pemeran NPC: 5 gaya rambut + hijab, aksesori peci/topi/kacamata, warna pakaian; 8 NPC bernama + 18 kerumunan |
| 16:40 | `video/lib.js` (beat, keyframe pose, dansa, life, kamera, overlay), `sets.js` (10 set), timeline/render/make/preview/subs |
| 17:00 | 59 shot di `shots_a/b/c.js`; preview per shot; ±12 perbaikan framing |
| 17:30 | Render penuh: OOM karena `getImageData` bocor, diganti `canvas.data()`. Render ulang shot yang hilang, lalu mux audio. |
| 17:40 | Verifikasi (durasi, frame, sampel frame), regresi, VIDEO.md, ADR-011, audit, commit & push |
