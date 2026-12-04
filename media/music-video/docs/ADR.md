# Architecture Decision Records (ADR)

## ADR-001 — Pipeline render: Canvas 2D prosedural (Node) → ffmpeg
**Status:** Diterima · 9 Nov 2026

**Konteks.** Video 3:53 berisi ±77 scene animasi kartun yang harus sinkron ke beat dan lirik, dapat direvisi per scene, dan dibangun di container cloud tanpa GUI (2 vCPU, 7 GB RAM) tanpa aset gambar berlisensi.

**Opsi yang dibandingkan**
| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| A. Tool NLE/AE manual | Kualitas tinggi | Tidak tersedia di environment, tidak reproducible |
| B. HTML/CSS + Playwright screenshot | API web familiar | Overhead browser ~50–100 ms/frame, sinkronisasi waktu rumit |
| C. **Canvas 2D di Node (`@napi-rs/canvas`, Skia) → raw RGBA → ffmpeg** | Deterministik (frame = f(t)), ±27 fps render 1080p per worker, tanpa browser | Semua gambar harus dibuat dari kode |
| D. Remotion (React) | Ekosistem video React | Butuh Chromium + bundling; berat untuk 2 vCPU; syarat lisensi untuk perusahaan |

**Keputusan.** Opsi C. Setiap frame dihitung murni dari waktu `t`, jadi revisi satu shot cukup render ulang file shot itu.

**Konsekuensi.**
- Satu file MP4 per shot (CRF 18, veryfast, 30 fps) → digabung `concat -c copy` → mux audio `-c:v copy` (tidak ada encode ganda).
- File ditulis sebagai `.part.mp4` lalu di-rename setelah ffmpeg exit 0 (mencegah file setengah jadi terpakai).
- 2 worker paralel diseimbangkan menurut jumlah frame.

## ADR-002 — Rig karakter: rubber-hose + wajah parametrik + kepala pseudo-3D
**Status:** Diterima (bagian anggota tubuh *digantikan* oleh ADR-005 pada v1.1)

**Konteks.** Diminta karakter kartun yang "tidak kaku" dan "punya ekspresi", identik di semua scene.

**Keputusan.**
- **Anggota tubuh rubber-hose**: lengan/kaki berupa kurva Bézier kuadratik dengan panjang tetap; makin dekat tangan ke bahu, makin melengkung (siku/lutut lentur). Ini memberi kesan lentur khas kartun tanpa sistem tulang.
- **Wajah parametrik**: 25+ preset ekspresi (happy, sad, cry, shocked, determined, excited/star-eyes, love, wink, yawn, dll.) dari 11 parameter numerik (kelopak, sudut alis, bukaan mulut, senyum, blush, ukuran pupil). Ekspresi bisa di-*blend* (`[a, b, k]`).
- **Kepala pseudo-3D**: fitur wajah diposisikan dengan `x = R·sin(φ+θ)` dan dipendekkan `cos(φ+θ)`, sehingga kepala bisa menoleh/berputar mulus.
- **Secondary motion**: pose dievaluasi di `t` dan `t−0,07 s`; selisih posisi kepala menggerakkan rambut (ahoge), tali hoodie, dsb. (prinsip *follow-through*).
- Kedipan otomatis pseudo-acak, squash & stretch, *anticipation* (jongkok sebelum lompat), *easing* back/elastic.

**Alternatif ditolak:** sprite sheet (tidak ada aset), Spine/Lottie (tool tidak tersedia, butuh aset).

## ADR-003 — Sinkronisasi musik dari analisis audio
**Status:** Diterima

`librosa` → tempo 161,5 BPM, 614 beat, fase downbeat, energi per detik, dan envelope vokal per frame (30 fps). Awal shot di-*snap* ke beat terdekat (toleransi ±0,2 s); bounce karakter, pulse UI, dan lip-sync panggung memakai data ini.

## ADR-004 — Subtitle: burn-in via Canvas + SRT terpisah
**Status:** Diterima

- Subtitle digambar di frame (font brand Plus Jakarta Sans 700, 34 px, outline + latar navy 50%), posisi bawah-tengah, fade 0,14 s.
- SRT asli (transkrip otomatis) dikoreksi: "Buster Yuk" → **"Boosteryuk"**, kalimat yang terpotong lintas cue dipecah ulang di batas kalimat (waktu interpolasi per jumlah karakter), deskriptor `[musik]` dihapus.
- SRT bersih diekspor ke `out/Boosteryuk_lirik_ID.srt` untuk CC YouTube.

## ADR-005 — Lengan & kaki anatomis: IK dua-tulang 3D dengan pole vector (v1.1)
**Status:** Diterima · 13 Nov 2026

**Konteks.** Umpan balik: tangan "asal tekuk". Lengan rubber-hose v1 berupa satu kurva dengan arah tekuk yang ditentukan tanda `bend`, sehingga siku bisa melengkung ke dalam atau ke atas dan lengan bisa memanjang melebihi panjangnya. Itu tidak mungkin pada lengan asli.

**Keputusan.**
- Lengan = **lengan atas (62) + lengan bawah (58)**, kaki = **paha (59) + betis (57)** dengan panjang tetap. Tidak ada stretch: target di luar jangkauan dijepit ke jangkauan maksimum.
- Solver **IK dua-tulang di 3D** (x kanan, y bawah, z ke arah kamera) lalu diproyeksikan ortografis. Kedalaman z membuat lengan yang menjulur ke depan tampak memendek (*foreshortening*), seperti lengan asli dilihat dari depan.
- Bidang tekuk ditentukan **pole vector** (prinsip yang sama dengan solver 2-bone IK Maya/Unreal):
  - siku → bawah-luar-belakang `(±0,5, 1, −0,6)`, diputar mengikuti arah hadap tubuh (`turn`);
  - lutut → depan-luar `(±0,35, 0, 1)`. Saat karakter menghadap samping, lutut menekuk ke arah jalan.
- Siku hanya menekuk satu arah, dalam rentang 0–~150° sesuai sendi engsel siku.
- Tangan dekat garis tengah tubuh (antara pinggul dan kepala) otomatis maju ke depan (`autoZ`), misalnya saat memegang HP, menyanyi, atau memegang hati.
- Preset gestur nyata (`GEST`):
  - `wave`: lengan atas ke samping, lengan bawah tegak, berayun di poros siku;
  - `pump`: kepalan setinggi kepala dengan siku menekuk;
  - `scratch`: siku terangkat ke luar saat menggaruk kepala.
- **Mic** (`pose.mic = 'R'|'L'`): posisi mulut dihitung dari geometri kepala. Tangan diletakkan di bawah-samping mulut, gagang digenggam di tengah, dan grille 2–8 cm dari mulut mengarah ke antara bibir bawah dan dagu (praktik teknik mic panggung).
- Arah telapak tangan mengikuti arah lengan bawah (siku → pergelangan).

**Konsekuensi.** Pose yang dulu mengandalkan lengan "melar" disetel ulang: melambai, kepal ke atas, garuk kepala, lari, dan trofi. Lembar uji visual: `tests/arm_sheet.js` (16 pose).

## ADR-006 — Gait biomekanis, model kaki/sepatu, dan rambut baru (v1.2)
**Status:** Diterima · 13 Nov 2026

**Konteks.** Ada tiga umpan balik:
- jalan dan lari belum realistis;
- sepatu tampak terpisah dan sedikit terangkat dari tanah;
- gaya rambut harus mengikuti gambar referensi (shaggy cokelat).

**Keputusan.**
1. **Gait digerakkan oleh jarak tempuh**, bukan waktu: `walkPose(dist)` / `runPose(dist)`. Fase langkah dihitung dari jarak yang ditempuh badan di atas tanah, jadi kaki yang menapak bergerak mundur tepat sebesar kecepatan badan. Hasilnya slip 0 px; background yang di-scroll memakai kecepatan yang sama.
2. **Jalan:** stance 62% / swing 38% per kaki (double support ±24%). Urutannya heel-strike (jari terangkat, berputar di tumit) → foot-flat → heel-off → toe-off (berputar di bola kaki). Pinggul paling rendah saat kontak (*down*) dan paling tinggi saat mid-stance (*passing/up*). Lengan berayun berlawanan dengan kaki, badan condong ±2°.
3. **Lari:** stance ±36% dengan fase melayang (*float*), mendarat midfoot dekat di bawah badan, tumit naik tinggi saat recovery. Badan condong ±9° dari pergelangan kaki, siku ±90° berayun depan-belakang tanpa menyilang garis tengah. Cadence = tempo lagu, 161,5 langkah/menit.
4. **Penurunan pinggul otomatis:** kalau kaki yang menapak tidak terjangkau dengan lutut sedikit menekuk, pinggul diturunkan seperlunya. Celah jangkauan tercatat 0 di uji numerik.
5. **Model kaki:** IK sekarang menargetkan **pergelangan kaki** (18 unit di atas sol). Sepatu adalah bentuk telapak (tumit → bola → jari) yang menempel di pergelangan:
   - sol rata di tanah;
   - berputar di tumit atau bola kaki sesuai `pitch`;
   - bentuknya diinterpolasi dari tampak depan ke tampak samping sesuai arah badan;
   - ujung celana (hem) menutup kerah sepatu.

   Panjang paha + betis 50 + 48, sehingga lutut lurus saat berdiri.
6. **Arah badan:** bahu dan pinggul menyempit sesuai `cos θ`, detail hoodie bergeser ke arah hadap, dan kaki/lengan diurutkan menurut kedalaman. Di tampak samping, lengan dan kaki yang jauh digambar di belakang badan, dan celana kaki yang jauh sedikit lebih gelap.
7. **Tangga:** satu anak tangga per langkah. Tinggi anak tangga diskalakan ke panjang kaki, dan tumit kaki belakang naik sebelum toe-off.
8. **Rambut `shaggy`** (karakter utama):
   - cokelat, volume membulat lebih lebar dari wajah;
   - poni runcing dengan panjang bervariasi sampai garis mata;
   - helai samping menutup bagian atas telinga;
   - pita kilau bersudut, sisi bawah lebih gelap;
   - alis cokelat tua di atas poni.

## ADR-007 — Ekspresi sinematik + kompositor cahaya (desain tahun baru)
**Status:** Diterima · 3 Des 2026

**Konteks.** Lagu baru "Semangat Tahun Baru" meminta ekspresi yang "menjiwai" seperti film pendek, terutama di bridge 02:01–02:15. Preset v1.2 cukup untuk komedi dan iklan, tetapi tidak punya mata berkaca, bibir menahan haru, gigi terkatup, pantulan cahaya di mata, atau satu tetes air mata. Adegan malam berwarna juga butuh pencahayaan karakter. Pengguna meminta **desain saja**, tanpa video.

**Keputusan.**
1. **Parameter ekspresi baru** di `EXPRESSION` (semuanya bisa di-blend, default netral):
   - `wet` 0–1: garis air dan kilau tambahan di mata;
   - `press` 0–1: bibir terkatup menahan, dengan garis tegang di sudut;
   - `clench` 0–1: gigi terkatup;
   - `shine` `'fireworks'|'fire'|'warm'|null`: pantulan cahaya berwarna di pupil.
2. **16 preset baru**: `anticipate, euphoria, awe, serene, resolve, shyProud, tired, anxious, realize, wistful, melancholy, tearSmile, sincere, urgent, fiery, grateful` (total 42 preset).
3. **Efek dan aksesori**: `fx.tear` (progres 0–1, satu tetes yang turun), `acc.partyHat`, `pose.horn` (terompet ke mulut), tangan `one|three|cup|reach|pen`, `leg.kneeUp` untuk duduk dengan kaki menjuntai.
4. **Kompositor cahaya `lit()`** (`design/tahun-baru/src/kit.js`). Karakter digambar ke layer sendiri, lalu cahaya (radial/linear/fill) dilukis ke layer kedua yang di-mask (`destination-in`) dengan alfa karakter. Hasilnya dicampur `soft-light`, ditambah 18% `screen` untuk glow. Garis luar tetap gelap.
5. **Proyek desain terpisah** di `design/tahun-baru/` yang memakai ulang modul root (rig, brand, latar). Proyek ini tidak menyentuh timeline video v1.2.

**Alternatif yang ditolak.**
- `source-atop` langsung di atas karakter: garis luar ikut berwarna, kontras turun (terlihat di audit).
- Menggambar wajah khusus per panel: tidak bisa dipakai ulang saat produksi animasi.
- Langsung membuat video: pengguna menunda video sampai desain disetujui.

**Konsekuensi.**
- (+) Preset dan parameter langsung bisa dipakai di timeline video berikutnya.
- (+) Video v1.2 tidak berubah: regresi `gait_check` tetap slip 0 / celah 0.
- (−) `lit()` butuh dua layer offscreen per karakter, sehingga render lebih berat. Ini tidak masalah untuk still; untuk video perlu cache layer per frame.

## ADR-008 — Karakter utama v2 (chibi) di atas rangka IK yang sama
**Status:** Diterima · 4 Des 2026

**Konteks.** Pengguna memberi lembar karakter baru: anak chibi berambut shaggy cokelat, mata besar cokelat, hoodie biru berlogo panah sirkuit, celana cargo navy dengan lipatan, dan sneakers biru-putih. Lembar itu memuat tampak depan, kiri, belakang, kanan, kerangka tulang, pose, dan ekspresi. Semua pose dan adegan "Semangat Tahun Baru" harus memakai karakter ini. Referensi itu berupa **gambar raster**, bukan file rig yang bisa diimpor.

**Keputusan.**
1. Karakter baru dibangun ulang secara prosedural di `src/chibi.js` (`CAST.chibi`, `rig: 'chibi'`). Ia memakai **kerangka IK yang sama** (`geo()`, `ik3`, gait, pose, ekspresi) sehingga semua pose dan adegan yang sudah ada langsung berlaku.
2. Proporsi dipisahkan sebagai **profil build** (`BUILD0` untuk v1.2, `chibi.BUILD` untuk v2): tinggi pinggul, lebar bahu/pinggul, panjang tulang, skala kepala (0,8), skala kaki terpisah {x, xs, y}, posisi mulut, dan jarak kaki default. Kaki otomatis merapat saat tampak samping.
3. Gaya render v2 memakai bayangan lembut, garis luar tipis berwarna (bukan hitam), iris besar bergradasi, tampak belakang (`pose.back`), logo hoodie di dada/punggung/lengan, kantong cargo, manset rib, dan sol tebal.
4. `C.setDefaults({ cast: 'chibi' })` hanya dipanggil di `design/tahun-baru/src/kit.js`. Video v1.2 tetap memakai karakter lama.

**Alternatif yang ditolak.**
- *Cut-out* dari gambar referensi (potong-tempel bagian tubuh): lengan menempel di badan dan tidak ada lapisan terpisah, sehingga ekspresi dan pose baru tidak mungkin dibuat.
- Mengubah karakter v1.2 langsung: 77 shot video lama akan ikut berubah.

**Konsekuensi.**
- (+) Satu rig untuk dua karakter; pose dan ekspresi bisa dipakai bergantian.
- (+) Regresi v1.2 identik byte-per-byte (char/arm/gait/head sheet), `gait_check` tetap 0.
- (−) Ini interpretasi vektor dari referensi 3D. Tampak samping memakai proyeksi wajah frontal (gaya chibi), bukan profil anatomis penuh.
- (−) Saat fase ayun lari, jangkauan kaki chibi bisa terpotong 6–9 unit (kaki di udara). Untuk kaki yang menapak, celahnya tetap 0, jadi tidak ada kaki yang tergelincir.

## ADR-009 — Logo B, rangka jari tangan, dan leher (karakter v2.1)
**Status:** Diterima · 4 Des 2026

**Konteks.** Pengguna mengganti logo Boosteryuk dengan tanda "B" berbentuk trisula sirkuit (`assets/logo/boosteryuk-mark-b.png`, gradasi cyan ke biru) untuk kop desain dan sablon jaket. Pengguna juga meminta tangan yang realistis: ada rangka jari, dan saat menggenggam tidak sekadar bulat. Terakhir, karakter terlihat tidak punya leher.

**Keputusan.**
1. **Logo.** Aset dimuat sekali di `engine.loadAssets` (`ASSETS.mark`, versi trim 470×353). `En.mark()` menggambar logo asli, atau versi satu warna dengan cahaya (`{mono, glow}`, di-cache per warna). Hoodie memakai logo putih dengan cahaya cyan, karena logo bergradasi biru tidak terbaca di kain biru. Ada fallback vektor bila aset belum dimuat. Kop lembar dan layar HP di kit desain memakai logo asli.
2. **Rangka tangan** (`chibi.js`). Terdiri dari telapak, 4 jari × 3 ruas (proksimal/tengah/distal), dan ibu jari 3 ruas, dalam ruang 3D kecil (x = lengan bawah, y = buku jari, z = arah telapak). Diproyeksikan dengan tampilan 3/4 dorsal (roll 0,55 rad). `HAND_POSES` mengatur tekukan per sendi untuk 12 pose: open/rileks, reach, fist, hold, pen, point, one, thumb, peace, three, ok, cup.
3. **Genggaman berlapis.** `hand(..., layer)` menggambar lapisan `back` (ruas tengah/distal yang menekuk + ibu jari yang membungkus) lalu `front` (telapak, ruas proksimal, buku jari, ujung ibu jari). `drawBody` menyisipkan properti (sparkler, mic, terompet, HP) di antara kedua lapisan, sehingga jari tampak membungkus benda. `handRig()` / `handBones()` menampilkan tulangnya di model sheet.
4. **Leher.** `headDY` −84 → −94 (kepala naik 10 unit). Leher digambar di ruang karakter, dari pangkal leher sampai bawah dagu, dengan bayangan dagu. Kerah tudung lebih tipis (ry 18). Kulit leher tampak di bukaan V.

**Alternatif yang ditolak.**
- Menempel logo PNG bergradasi langsung di hoodie: tidak terlihat di kain biru.
- Tangan sebagai sprite per pose: tidak bisa membungkus benda dengan sudut berbeda dan tidak bisa dianimasikan.

**Konsekuensi.**
- (+) Tangan bisa dianimasikan per sendi; genggaman realistis untuk semua properti.
- (+) Render v1.2 tetap identik byte-per-byte (logo lama, karakter lama).
- (−) Tangan selalu dilihat dari sudut 3/4 dorsal, kecuali `cup` yang dilihat dari sisi telapak. Sudut lain perlu parameter roll per pose.

## ADR-010 — Leher v2, genggaman berbasis anatomi, adegan menulis POV, siklus lari biomekanis (v2.2)
**Status:** Diterima · 4 Des 2026

**Konteks.** Umpan balik pengguna pada v2.1: leher terlalu panjang dan kaku; genggaman belum realistis; adegan "Menulis resolusi" memaksa buku menghadap kamera; adegan lari belum mengikuti gerak lari yang benar.

**Keputusan.**
1. **Leher v2.** `headDY` −94 → −88. Leher meruncing (atas 21, bawah 30), sisi cekung, puncaknya mengikuti miring kepala/badan, bayangan dagu, garis otot sternokleidomastoid tipis. Framing kit `HEAD_Y` 318 → 312; garis bantu model sheet ikut turun 6.
2. **Genggaman dari riset anatomi.**
   - `hold` (power grip) memiliki tekukan bertingkat: jari kelingking paling menekuk. Ibu jari membungkus dari sisi lain. Pergelangan deviasi ulnar −0,2 rad.
   - `gripFrame()` memberi pusat dan sumbu benda dalam genggaman. Callback properti menerima argumen ke-6 `grip`, sehingga sparkler mengikuti sumbu kepalan (`kit.heldSparkler`). Gagang tembus kepalan dan ujung menyala ke atas.
   - `flat` baru untuk HP/buku: jari di belakang benda, ujung jari dan ibu jari di depan.
   - `pen` = tripod dinamis: pena dijepit bantalan ibu jari dan telunjuk, bertumpu di sisi ruas distal jari tengah, di sela jari yang terbuka; jari manis dan kelingking ditekuk.
3. **Adegan 00:42 jadi POV.** `design/tahun-baru/src/scenes.js` `writingPOV()` adalah shot dari atas: meja kayu, jurnal 2027 yang sedikit diputar, teks tulisan tangan (font Caveat), dan baris ke-4 terpotong di ujung pena. Hanya tangan kanan dan lengan hoodie yang masuk frame. Tangan close-up dibuat khusus (`povHand`, tampak punggung tangan, landmark buku jari dan tendon) karena tangan rig chibi tidak cukup detail bila diperbesar 11×. Pose sheet memakai crop adegan ini (label POV).
4. **Siklus lari** (`character.runParams/runCycle/runKey`).
   - Satu parameter kecepatan (0..1) mengatur panjang langkah (110→160), porsi tapak (40%→32%, sehingga ada fase melayang), tinggi tumit saat recovery, dan dorongan lutut.
   - Kaki menapak sedikit di depan pinggul (28% panjang tapak) dan tidak bergeser selama tapak.
   - Lintasan ayun memakai Catmull-Rom: toe-off → tumit naik ke belakang → lutut maju → menjangkau → mendarat.
   - Badan condong dari pergelangan kaki (0,12→0,30 rad), kepala sedikit menegak. Lengan siku ~90°, berayun depan–belakang, tidak menyilang garis tengah. Pinggul turun dan naik dua kali per siklus.
   - P8 dan pose 02:26 memakai `runKey('push')`. `gait()`/`runPose` lama tidak diubah.

**Alternatif yang ditolak.**
- Memperbesar tangan rig chibi untuk close-up: bentuknya terlalu sederhana, terbaca seperti kepalan.
- Memutar buku ke arah kamera pada shot badan penuh: tidak realistis, dan ini yang dikritik pengguna.

**Konsekuensi.**
- (+) Lari terbaca benar di tiap kecepatan. Uji `tests/run_cycle.js` memberi celah jangkauan 0 dan geser 0 pada kecepatan 0,4, 0,8, dan 1,0.
- (+) Render v1.2 tetap identik.
- (−) `povHand` khusus untuk sudut dari atas. Sudut lain perlu bentuk sendiri.

## ADR-011 — Video penuh "Semangat Tahun Baru": pemeran NPC, pustaka animasi, pipeline render
**Status:** Diterima · 4 Des 2026

**Konteks.** Pengguna meminta animasi penuh lagu "Semangat Tahun Baru" (3:07) yang lebih dramatis, tidak kaku, dan punya karakter lain/NPC.

**Keputusan.**
1. **NPC dari rig yang sama.** `chibi.js` mendapat parameter cast:
   - `hairStyle`: shaggy (tokoh utama), short, buzz, long, ponytail, hijab.
   - `outfitC`: warna pakaian, dengan `noLogo`.
   - Aksesori: `peci`, `cap` (topi terbalik), `glasses`.
   - Tokoh utama tetap memakai cabang lama, jadi semua render desain dan v1.2 tidak berubah.
   - Pemeran didefinisikan di `design/tahun-baru/video/cast.js`: 8 bernama + 18 kerumunan dari seed tetap.
2. **Pustaka animasi** (`video/lib.js`):
   - Jam beat lagu ini (beats.json + RMS per frame).
   - `PK()`: keyframe pose parsial dengan ekspresi yang dicampur.
   - `dance()`: 7 gerak yang terkunci ke beat.
   - `life()`: napas, geser berat, dan kedip per tokoh.
   - `actor()`: pose tertinggal 0,07 s untuk follow-through.
   - `cam()`: dolly/zoom/roll/handheld/kick.
   - Overlay: grade, flash, whip, letterbox, light leak, partikel.
3. **Set** (`video/sets.js`):
   - Malam + kembang api terjadwal per beat.
   - Rooftop pesta, festival jalan (ruko, lampion, gerobak terompet), meja kamar malam, panggung festival.
   - Fajar, ruang digital, kafe, puncak menara, tangga bercahaya.
   - Siluet kerumunan yang bergoyang di beat.
4. **Pipeline sama dengan v1.2:**
   - Satu file H.264 per shot (ukuran, fps, dan encoder identik), concat `-c copy`, lalu mux audio `-c:v copy`.
   - Nama sementara `.part.mp4` diganti setelah ffmpeg selesai.
   - 2 worker.
   - Cut di perubahan lirik, di-snap ke beat.
5. **Bridge P1–P8** dianimasikan dari key frame desain (pose dan cahaya yang sama), ditambah gerak: sparkler meredup, topi dilepas, hati tumbuh, jam berputar, kerumunan berlari, teman menyusul.

**Alternatif yang ditolak.**
- Sprite NPC terpisah: tidak konsisten dengan gaya dan tidak bisa berdansa atau berekspresi.
- Cut di setiap beat: terasa mekanis. Gerak tetap mengikuti beat, tetapi cut hanya di perubahan lirik.

**Konsekuensi.**
- (+) Satu rig untuk semua tokoh; mudah menambah NPC.
- (+) Revisi satu shot cukup dengan `make.js --only i`.
- (−) Wajah NPC memakai bentuk wajah tokoh utama; variasi datang dari rambut, hijab, kulit, pakaian, dan aksesori.
