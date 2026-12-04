# Video Penuh — "Semangat Tahun Baru" (v3.0, 4 Des 2026)

| | |
|---|---|
| Lagu | `assets/semangat_tahun_baru.mp3` · 3:07,2 · 136 BPM |
| Output | `out/video/Semangat_Tahun_Baru_Boosteryuk_1080p.mp4` (1920×1080, 30 fps, H.264 + AAC) + `Semangat_Tahun_Baru_lirik_ID.srt` |
| Build | `node video/make.js --workers 2` · preview: `node video/preview.js out.png 12.5 70.2 …` · cek cast: `node video/cast_sheet.js out.png` |
| Permintaan | Animasi penuh, lebih dramatis, tidak kaku, ada karakter lain/NPC agar suasana hidup |

## 1. Tujuan (PRD ringkas)
1. Video musik penuh sepanjang lagu, mengikuti alur lirik dan desain karakter v2.2.
2. **Dramatis:** kamera bergerak (push-in, crane, dolly, orbit, dutch angle, handheld), cahaya dan color script per babak, letterbox di momen emosional, flash/whip/shake di hit musik.
3. **Tidak kaku:** prinsip animasi Disney diterapkan di kode (lihat §4).
4. **Hidup:** 8 NPC bernama + 18 variasi kerumunan + siluet kerumunan latar.
5. Lirik bersih (ejaan merek "Boosteryuk") sebagai subtitle kecil di bawah-tengah + file SRT.

## 2. Pemeran
| Kunci | Peran | Ciri |
|---|---|---|
| `chibi` | Sang kreator (tokoh utama) | Hoodie biru logo B (desain v2.2) |
| `sari` | Sahabat yang menunjukkan solusi | Hijab pink, cardigan kuning |
| `budi` | Sahabat humoris | Kulit cokelat, rambut cepak, topi merah terbalik |
| `nara` | Kreator konten | Kuncir kuda, hoodie ungu |
| `dimas` | Sahabat analitis | Kacamata, hoodie hijau |
| `joko` | Pedagang kaki lima (UMKM) | Peci, rambut beruban, baju cokelat |
| `rina` | Pemilik toko online | Hijab hijau |
| `kid1`, `kid2` | Anak-anak di festival | Skala 0,6–0,7 |
| `crowd0–17` | Kerumunan | Kombinasi acak (seed tetap) gaya rambut/hijab, kulit, warna baju, aksesori |

Semua memakai rig chibi dan proporsi yang sama dengan tokoh utama (ADR-011). NPC tidak memakai logo Boosteryuk.

## 3. Storyboard (59 shot, cut pada perubahan lirik, di-snap ke beat ±0,12 s)
| Babak | Waktu | Shot | Kamera / emosi |
|---|---|---|---|
| Hitung mundur | 0:00–0:11 | establish → rooftop (Tiga) → "dua" two-shot → "satu" ECU | Crane turun dari bintang; push-in makin dekat; letterbox di "satu" |
| Ledakan | 0:11–0:34 | lompat bersama + kembang api → wide skyline → festival jalan (pedagang terompet, anak berlari dengan sparkler) → selfie (3 snap pada beat) → lingkaran dansa (orbit) → menulis "2027" dengan sparkler → teman pulang, ia sendiri | Shake + flash; kembang api di beat; color pink/emas → biru |
| Verse 1 | 0:34–0:50 | membuka jurnal → di jendela → **POV menulis (tulisan berjalan)** → sorot lampu panggung, kerumunan mengangkat HP | Lampu meja hangat; POV tangan; spotlight |
| Pre-chorus | 0:50–1:06 | melawan angin & hujan (payung lewat) → strategi (grafik turun, coretan) → bintang jatuh, Sari menepuk bahu → Sari menunjukkan Boosteryuk + insert app → build-up | Handheld gelisah; biru dingin; zoom menuju white-out |
| Chorus 1 | 1:06–1:31 | lompat logo → dansa 5 sahabat di rooftop saat fajar → teriak "Boosteryuk!" → billboard grafik naik → HP NPC berbunyi, roket, stempel BERGARANSI → bergandengan, pohon tumbuh → crane ke langit balon → jeda tertawa | Wide saat chorus terbuka; kick zoom di downbeat |
| Verse 2 | 1:31–2:00 | host di panggung → layanan SMM mengorbit → kafe: Nara live, Dimas followers naik → berjalan melewati 12 bulan → perisai keamanan → sprint + speedometer → 3 panel kreator/pedagang/toko → semua tumbuh bersama | Panel geser per beat; pull-back lebar di akhir |
| Bridge | 2:00–2:18 | siang → malam (time-lapse) → P1–P8 dianimasikan: sparkler menyala → padam → topi dilepas + air mata → hati menyala dijaga → jam langit, kerumunan berlari blur → ECU mata → lari ke pintu cahaya, teman menyusul | Ikuti color script bridge; letterbox di P7–P8 |
| Chorus 2 | 2:18–2:35 | menembus pintu ke pagi → dansa jalan dengan semua NPC (3 lapis kedalaman) → teriak bersama → lari bersama, counter terbang → tos sepanjang barisan + stempel HASIL PASTI → HP kerumunan menyala | Whip-in, dolly, tracking |
| Puncak | 2:35–2:49 | tangga bercahaya → di puncak, semua mengangkat HP → menunjuk cakrawala saat matahari terbit, teman bergabung satu per satu | Diagonal, light leak oranye |
| Outro | 2:49–3:07 | 4 hit "Boosteryuk!" dengan pose grup berbeda (kembang api tanpa asap di siang hari) → end card logo + "Selamat Tahun Baru 2027" | Sudut kamera berganti tiap hit; fade-out pada nada terakhir |

## 4. Agar tidak kaku (prinsip animasi → implementasi)
| Prinsip | Implementasi |
|---|---|
| Antisipasi | Pose `crouch` sebelum lompat/hit (mis. jongkok 0,2 s sebelum "Tiga", build-up 1:04) |
| Follow-through & overlap | Setiap aktor digambar dengan pose 0,07 s sebelumnya untuk rambut/tudung/kuncir/kain (`actor` → `drawChar(pose, prevPose)`) |
| Slow in/out & overshoot | Keyframe pose `PK()` dengan easing `inOut`, `snap` (overshoot), `back` |
| Arcs | Lengan memakai IK 3D (siku/lutut melengkung anatomis); lari memakai lintasan Catmull-Rom (v2.2) |
| Secondary action | Napas, geser berat badan, kepala bergerak kecil, kedip dengan offset per tokoh (`life()`) |
| Timing musik | `dance()` 7 gerak (bounce, pump, wave2, clap, sway, step, jump) mengunci ke beat lagu ini; "cut on changes, move on beats" |
| Ekspresi | Ekspresi dicampur halus antar-keyframe (nilai wajah di-lerp), bukan berganti mendadak |

## 5. Validasi
Lihat `docs/AUDIT.md` (Audit v3.0).
