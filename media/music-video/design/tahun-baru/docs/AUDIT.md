# Audit QA — Desain Karakter "Semangat Tahun Baru" (3 Des 2026)

## 1. Uji regresi rig
`node tests/gait_check.js` setelah patch `src/character.js`:

| Gait | Slip / frame (120 Hz) | Celah jangkauan kaki | Pinggul turun maks |
|---|---|---|---|
| walk | 0,000 px | 0,00 | 15,8 |
| walk-calm | 0,000 px | 0,00 | 13,5 |
| run | 0,000 px | 0,00 | 15,6 |

Hasil identik dengan v1.2. Parameter baru default 0 atau `null`, sehingga 77 shot video v1.2 tidak berubah.

## 2. Audit visual (setiap lembar dibuka dan diperiksa pada 1920 px)
| Temuan | Perbaikan |
|---|---|
| Panel MCU/MS di storyboard tampil seluruh badan, jadi tidak sesuai label shot | Skala karakter: MCU 3,0, MS 2,5, WIDE 1,35–1,6 |
| P6: kerumunan menutupi tokoh utama | Kerumunan dipotong ke sisi kiri/kanan, karakter di tengah |
| P1: karakter terbaca berdiri, bukan duduk di tepi atap | Kaki menjuntai: `leg.kneeUp 0.9`, target kaki diturunkan |
| Cahaya berwarna (`source-atop`) membuat garis luar cokelat dan kontras turun | Kompositor `lit()` baru: cahaya di layer terpisah, di-mask, dicampur `soft-light` + 18% `screen` (ADR-007) |
| Glyph "→" tidak ada di Plus Jakarta Sans (tampil "≡") | Diganti ">" |
| Lembar ekspresi: topi pesta terpotong di tepi atas sel | Skala bust 0,72, atau 0,6 bila memakai topi; pusat kepala disesuaikan |
| Lembar pose: kepala terpotong | Skala 0,56; lengan tiga-jari dinaikkan |
| Model sheet: figur turnaround bertumpuk; tampak "samping" terbaca ¾ | Skala 1,12, jarak 245; `turn` samping = 1,5 (diuji 1,25/1,5/1,75/1,95) |
| Label properti menimpa gambar | Properti diperkecil dan label digeser |

## 3. Daftar periksa akhir
- [x] 16 ekspresi: semua kepala dan topi utuh, emosi terbaca pada ukuran thumbnail (sel ±210 px).
- [x] 12 pose: siluet terbaca di kotak cek.
- [x] 8 key frame: framing sesuai label, cahaya mengikuti color script.
- [x] Konsistensi: rambut, hoodie, dan proporsi sama dengan v1.2; topi pesta hilang sejak P4.
- [x] Teks: tidak ada glyph hilang; lirik sesuai SRT.
- [x] Tidak ada video yang dirender (sesuai permintaan).

## 4. Keterbatasan yang diketahui
- Key frame adalah still, jadi timing gerak antar-pose belum diuji. Itu akan diuji saat tahap animasi.
- `shine: 'fireworks'` memakai warna tetap (pink/emas/cyan), belum disinkronkan dengan warna ledakan di latar.

---

# Audit v2 — Karakter baru (4 Des 2026)

## 1. Kecocokan dengan referensi
Dibandingkan berdampingan pada tinggi yang sama: `docs/img/perbandingan_referensi_vs_rig.png` (atas = referensi, bawah = rig).

| Iterasi | Temuan | Perbaikan |
|---|---|---|
| v1 | Rambut seperti helm, mata kecil, sepatu tertutup celana dan tampak gelap, garis luar terlalu tebal | Rambut bergumpal dengan ujung mencuat, iris besar, sepatu {1,3; 1,5; 1,8}, garis luar 2,4 berwarna |
| v2 | Tampak samping: poni menutupi wajah, rambut belakang berbentuk genteng, kaki terbuka lebar | Poni ditarik ke dahi dan diangkat saat menoleh, celah di atas telinga, kaki merapat menurut \|cos(turn)\| |
| v3–v5 | Mulut keluar dari garis wajah saat profil, kerah depan seperti bola, tudung belakang tidak terlihat | Siluet wajah dengan pipi penuh + fitur dijepit ke dalam wajah, kerah memudar saat profil, tudung belakang membulat dengan bayangan |
| v6 | Puncak rambut terlalu runcing di ukuran kecil | Ujung dikurangi dan dibulatkan, flyaway tinggal 3 |

## 2. Regresi
- `tests/char_sheet.js`, `arm_sheet.js`, `gait_sheet.js`, `head_cu.js` (karakter v1.2): **identik byte-per-byte** sebelum dan sesudah perubahan.
- `node tests/gait_check.js`: slip 0, celah 0 (v1.2).
- Gait chibi (jalan/lari, turn 0,9, 400 frame): celah kaki yang menapak **0**. Fase ayun lari terpotong maks ±9 unit (kaki di udara, tidak terlihat sebagai lepas).

## 3. Daftar periksa v2
- [x] Turnaround 4 sisi + rangka di model sheet.
- [x] 16 ekspresi: kepala dan topi utuh dalam sel.
- [x] 12 pose: lompat di-skala 0,5 agar topi tidak terpotong.
- [x] 8 key frame: lengan P3 memakai warna hoodie baru; cahaya hangat P5 dikurangi agar hoodie tidak pucat.
- [x] Tidak ada video yang dirender.

## 4. Keterbatasan
- Hasilnya interpretasi vektor 2D dari referensi bergaya 3D: tekstur kain dan pencahayaan volumetrik disederhanakan.
- Tampak samping memakai proyeksi wajah gaya chibi, bukan profil anatomis penuh.

---

# Audit v2.1 — Logo B, rangka jari, leher (4 Des 2026)

| Cek | Hasil |
|---|---|
| Logo di kop 4 lembar + layar HP (props, pose 01:07) | Logo B asli (gradasi) ✓ |
| Logo di hoodie (dada, punggung, lengan saat profil) | Putih + cahaya cyan, terbaca di biru ✓ (gradasi asli tidak terbaca di kain biru, jadi tidak dipakai) |
| Tali hoodie | Dipendekkan agar tidak menimpa logo ✓ |
| Tangan, 11 pose × 2 arah (`docs/img/rangka_tangan_pose.png`) | Ruas dan lipatan sendi terlihat, kuku pada jari lurus, buku jari pada kepalan ✓ |
| Genggaman (sparkler P1/P2/P3, terompet, HP, jurnal, pena) | Ujung jari di belakang benda, telapak dan ibu jari di depan ✓ |
| Leher depan/samping/belakang | Terlihat di antara dagu dan kerah, ada bayangan dagu ✓ |
| Regresi v1.2 (char/arm/gait/head sheet) | Identik byte-per-byte ✓ |
| `gait_check` v1.2 / gait chibi (kaki menapak) | 0 / 0 ✓ |

Keterbatasan: sudut pandang tangan tetap 3/4 dorsal (cup: sisi telapak). Untuk animasi, roll tangan per pose bisa ditambahkan nanti.

# Audit v2.2 — Leher, genggaman, POV menulis, lari (4 Des 2026)

| Cek | Hasil |
|---|---|
| Leher depan/samping/belakang | Lebih pendek 6 u, meruncing, ikut miring kepala ✓ |
| Sparkler P1/P2/P3 | Gagang tembus kepalan, ujung menyala ke atas mengikuti sumbu genggaman ✓ |
| HP/jurnal (00:02, 00:34, 01:07) | Grip `flat`: jari di belakang benda ✓ |
| S1 POV menulis (`out/scenes/S1_menulis_resolusi.png`) | Hanya tangan + pena + buku. Tripod: telunjuk di atas, ibu jari di seberang, gagang lewat sela jari, ujung pena tepat di akhir tulisan ✓ |
| Siklus lari speed 0,4 / 0,8 / 1,0 | Celah jangkauan 0,00, geser kaki 0,000 ✓. Fase melayang ada ✓ |
| Regresi v1.2 (char/arm/gait/head) | Identik byte-per-byte ✓ · `gait_check` 0 ✓ |

Keterbatasan: tangan POV hanya untuk sudut dari atas. Lengan saat lari masih pose kunci (belum ada overlap/follow-through).

# Audit v3.0 — Video penuh (4 Des 2026)

| Cek | Hasil |
|---|---|
| Durasi / format | 3:07,2 · 1920×1080 · 30 fps · H.264 + AAC 192 kbps · 129 MB ✓ |
| Shot | 59 shot, cut di perubahan lirik, di-snap ke beat ±0,12 s ✓ |
| Subtitle | 45 cue lirik bersih ("Boosteryuk"), dibakar kecil di bawah-tengah + SRT ✓ |
| Contact sheet tiap shot (`docs/img/video_contact_*.png`) | Diperiksa dan diperbaiki: kepala tertutup jurnal/laptop (panel meja ditambah, `hideLegs`), siluet terlalu rendah, jejak sparkler di luar jangkauan, panel kreator terlalu kecil, ikon "✕" tidak ada di font (diganti garis), topi masih menempel setelah dilepas, kembang api siang berasap kotor (opsi `smoke:false`) ✓ |
| Memori render | `getImageData` di @napi-rs/canvas bocor ~8 MB/frame (render pertama di-OOM-kill). Diganti `canvas.data()`, memori stabil ±100 MB ✓ |
| Regresi | Render v1.2 (char/arm/gait/head) identik byte-per-byte, `gait_check` 0, model sheet desain identik ✓ |

Keterbatasan:
- Wajah NPC memakai bentuk wajah tokoh utama.
- Kembang api siang tanpa asap.
- Video tidak di-commit ke GitHub (129 MB, di atas batas 100 MB per file). Sumbernya di-commit dan bisa dirender ulang dengan `node video/make.js`.
