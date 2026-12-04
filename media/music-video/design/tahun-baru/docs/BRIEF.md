# Design Brief (PRD) — Desain Karakter "Semangat Tahun Baru"

| | |
|---|---|
| Versi | 2.1 · 4 Des 2026 (logo B, rangka jari, leher) · 2.0 · 4 Des 2026 (karakter baru) · 1.0 · 3 Des 2026 |
| Lagu | `assets/semangat_tahun_baru.mp3` (3:07,2 · 136 BPM) + `assets/lirik_original.srt` |
| Karakter | **v2 (4 Des 2026):** karakter baru dari lembar referensi pengguna (`ref/karakter_baru_ref.png`): chibi, rambut shaggy cokelat, mata besar cokelat, hoodie biru berlogo panah sirkuit, celana cargo navy, sneakers biru-putih. Versi 1.0 (3 Des) memakai karakter video v1.2. |
| Cakupan | **Desain karakter saja.** Video belum dibuat atas permintaan pengguna (3 Des 2026). |

## 1. Tujuan
1. Memberi karakter utama **pose dan ekspresi baru** yang mengikuti alur cerita dan suasana lagu baru.
2. Ekspresinya harus **menjiwai lirik**, digarap seperti adegan film pendek.
3. Bagian yang diminta khusus, bridge 02:01–02:15:
   > *Kembang api hanya sesaat, tapi kepercayaan harus terjaga. Waktu terus berjalan, kesempatan tidak menunggu.*
4. Hasilnya menjadi acuan (*model reference*) yang konsisten untuk produksi video berikutnya.

## 2. Pengguna dokumen
- Pemilik brand: menyetujui arah emosi dan tampilan karakter.
- Produksi animasi berikutnya, yaitu pipeline prosedural repo ini: memakai preset ekspresi, pose, dan key frame sebagai spesifikasi.

## 3. Deliverable
| # | Berkas | Isi |
|---|---|---|
| 01 | `out/01_model_sheet.png` | Turnaround 4 sudut (¾ kiri, depan, ¾ kanan, samping), garis proporsi, palet 14 warna, kepribadian, aturan desain, 7 properti tahun baru |
| 02 | `out/02_expression_sheet.png` | 16 ekspresi berurutan mengikuti lirik, masing-masing dengan timecode, lirik, dan catatan akting. Sel bridge (11–15) diberi bingkai emas. |
| 03 | `out/03_pose_sheet.png` | 12 pose kunci dari 00:02 sampai 02:46, masing-masing dengan cek siluet |
| 04 | `out/04_storyboard_bridge.png` | 8 panel bridge + catatan shot, akting, kamera, cahaya + strip *color script* |
| P1–P8 | `out/bridge/P1.png` … `P8.png` | Key frame sinematik 1920×1080 untuk bridge |

## 4. Pemetaan lirik → emosi (ringkas)
| Waktu | Lirik | Ekspresi | Pose |
|---|---|---|---|
| 00:02 | "Tiga, dua, satu…" | Antisipasi | Hitung mundur: tiga jari, HP menunjukkan 23:59:57 |
| 00:11 | "Selamat tahun baruuu!" | Euforia | Lompat, tiup terompet, tinju ke udara |
| 00:13 | (kembang api) | Takjub | — |
| 00:34 | "Lembar baru telah terbuka" | Tenang penuh harap | Membuka jurnal 2027 perlahan |
| 00:42 | "Resolusi kau tulis dengan penuh tekad" | Tekad | Menulis resolusi, condong ke depan |
| 00:46 | "…saatnya kau dilirik dunia" | Malu tapi bangga | Di bawah sorot lampu, garuk kepala |
| 00:50 | "Perjalanan tidak selalu mudah" | Lelah | Melawan angin, lengan melindungi wajah |
| 00:54 | "Butuh strategi yang terarah" | Gelisah | — |
| 00:57 | "Jangan hanya menunggu keajaiban" | Tersentak sadar | Tangan menangkup di dada, lalu sadar |
| 01:07 | "Awali tahun baru dengan semangat baru" | Semangat baru | Lompat, HP Boosteryuk diangkat tinggi |
| 01:31 | "Boosteryuk hadir sebagai solusi" | (smug) | Telapak terbuka mempersilakan |
| 01:55 | "…semua bisa tumbuh bersama" | (happy) | Kedua lengan terbuka lebar |
| **02:01** | **"Kembang api hanya sesaat"** | **Takjub › rindu manis-getir › haru menahan tangis** | P1–P4 |
| **02:07** | **"tapi kepercayaan harus terjaga"** | **Tulus & teguh** | P5 |
| **02:09** | **"Waktu terus berjalan"** | **Tersentak › cemas mendesak** | P6 |
| **02:11** | **"kesempatan tidak menunggu"** | **Tekad membara** | P7–P8 |
| 02:26 | "Tingkatkan performa akunmu" | (fierce) | Lari penuh: condong 9°, siku 90°, fase melayang |
| 02:46 | "…bertumbuh dengan arah yang jelas" | (determined) | Menunjuk cakrawala, berdiri kokoh |
| 02:51 | "Boosteryuk!" (outro) | Lega & bersyukur | — |

## 5. Arah akting bridge (prinsip Ed Hooks)
Bridge disusun dengan urutan **pikiran › emosi › aksi**. Ini mengikuti prinsip Ed Hooks: *thinking tends to lead to conclusions, and emotion tends to lead to action*.

| Babak | Panel | Yang dirasakan | Penanda visual |
|---|---|---|---|
| Pikiran | P1–P3 | Kagum, lalu sadar bahwa euforia itu singkat | Sparkler padam; cahaya jatuh dari emas ke biru |
| Emosi | P4–P5 | Haru yang ditahan, lalu janji | Topi pesta dilepas; satu tetes air mata; nyala hati emas |
| Aksi | P6–P8 | Tersentak oleh waktu, memutuskan, bergerak | Jam di langit, kerumunan blur, api di mata, lari ke pintu cahaya |

**Color script:** festive (pink/emas) › biru dingin › emas hangat (kepercayaan) › cyan tegang › oranye-cyan (tekad).

## 6. Aturan konsistensi karakter
- Siluet dan proporsi mengikuti referensi v2: ±2,6 kepala, kepala (puncak rambut–dagu) ±38% tinggi badan, ujung hoodie ±34% dari tanah, sepatu tebal setinggi ±8%.
- Hoodie biru `#1690F5` dengan **logo B trisula sirkuit** (sablon putih bercahaya di dada, punggung, lengan; v2.1), tudung tebal di leher, tali putih. Celana cargo navy `#26315A` dengan kantong samping dan lipatan di ujung. Sneakers biru dengan sol, toe cap, dan tali putih.
- Garis luar tipis berwarna (versi gelap dari tiap warna), bukan hitam tebal.
- Topi pesta dan terompet hanya dipakai 00:00–01:30. Keduanya dilepas di bridge (02:01) sebagai simbol bahwa pesta telah selesai.
- Garis luar tetap gelap di bawah cahaya berwarna. Cahaya hanya mengubah *fill*, bukan garis (lihat ADR-007).
- Air mata maksimal satu tetes: haru, bukan sedih berlarut.

## 7. Kriteria penerimaan
- [x] 16 ekspresi terbaca jelas pada ukuran thumbnail; tidak ada kepala atau topi yang terpotong.
- [x] Setiap pose punya siluet yang terbaca (cek siluet di lembar pose).
- [x] 8 key frame bridge memakai framing sesuai label shot (WIDE/MCU/MS/ECU/INSERT).
- [x] Tidak ada glyph yang hilang di font brand.
- [x] Rig lama tidak rusak: `node tests/gait_check.js` menghasilkan slip 0 dan celah 0.
- [x] Tidak ada video yang dirender.
- [x] (v2) Turnaround depan/kiri/belakang/kanan dibandingkan berdampingan dengan referensi (`docs/img/perbandingan_referensi_vs_rig.png`).
- [x] (v2.1) Logo B di kop, layar HP, dan hoodie; tangan berangka jari dengan genggaman yang membungkus benda; leher terlihat.
- [x] (v2) Semua 16 ekspresi, 12 pose, storyboard, dan 8 key frame dirender ulang dengan karakter baru tanpa mengubah pose atau alur.

## 8. Di luar cakupan
- Render video, animasi antar-pose, dan sinkronisasi beat untuk lagu ini. Itu tahap berikutnya setelah desain disetujui.
- Karakter pendukung baru.

## 9. Risiko & mitigasi
| Risiko | Mitigasi |
|---|---|
| Ekspresi terlalu halus di layar HP | Diuji di thumbnail; parameter `wet/press/clench` dibuat tegas |
| Cahaya berwarna membuat karakter "kotor" atau kehilangan garis | Kompositor `lit()` memakai `soft-light` pada layer terpisah yang di-mask (ADR-007) |
| Perubahan rig merusak video v1.2 | Semua parameter baru default 0/null; regresi diuji dengan `gait_check` |
