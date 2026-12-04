# Riset & Referensi — Desain Karakter "Semangat Tahun Baru"

## 1. Data primer: analisis lagu
Analisis memakai librosa (`analysis/beats.json`).

| Ukuran | Nilai | Dampak ke desain |
|---|---|---|
| Durasi | 187,2 s (3:07) | — |
| Tempo | 136 BPM (413 beat) | Pose kunci jatuh di ketukan; jeda 1 ketukan sebelum aksi di P7 |
| Energi bridge | turun ke **0,29** di 123 s (02:03), naik ke **±0,71** di 136 s (02:16) | Bridge dimulai tenang dan introspektif (P1–P5), lalu menanjak ke aksi (P6–P8). Ini cocok dengan lirik dan dengan pola pikiran › emosi › aksi. |
| Lirik bridge (SRT #27–29) | 02:01,96–02:14,66 | Rentang waktu 8 panel storyboard |

## 2. Referensi → keputusan
| Referensi | Inti | Diterapkan sebagai |
|---|---|---|
| Ed Hooks, *Acting for Animators* (7 prinsip) | "Thinking tends to lead to conclusions, and emotion tends to lead to action"; "We humans empathize only with emotion"; "Acting is doing; acting is also reacting" | Bridge dibagi tiga babak: pikiran (P1–P3), emosi (P4–P5), aksi (P6–P8). Setiap panel punya *action* yang bisa dimainkan (menengadah, menangkup, berlari), bukan pose statis. P6 adalah *reaksi* terhadap jam. |
| Pixar color script (MoMA, *Pixar: 20 Years of Animation*) | Color script memetakan nada emosi tiap sekuens dengan warna abstrak dan menjadi rujukan saat membuat shot | Strip color script 8 ketukan di lembar storyboard dan halaman ringkasan; setiap key frame mengikuti warnanya |
| TED Ideas, *How color helps a movie tell its story* | Warna menuntun penonton merasakan emosi adegan | Emas dipakai sebagai warna "kepercayaan" (P5); biru untuk kehilangan (P3–P4); cyan untuk waktu dan tekanan (P6) |
| Clip Studio, *Model Sheets for Character Designers*; Wikipedia *Model sheet*; Binus DKV, *Character Turnarounds* | Model sheet = turnaround beberapa sudut + proporsi + ekspresi + pose, agar karakter konsisten antar-animator | Lembar 01 (turnaround 4 sudut + garis proporsi + palet + aturan), lembar 02 (ekspresi), lembar 03 (pose + siluet) |
| Praktik storyboard (label shot WIDE/MCU/ECU, dutch angle, letterbox) | Ukuran shot mengatur jarak emosional | MCU untuk emosi (P2, P4), ECU letterbox untuk keputusan (P7), dutch angle untuk urgensi (P8) |

## 3. Benchmark internal
Ekspresi v1.2 (25+ preset) sudah cukup untuk komedi dan iklan, tetapi kurang untuk drama. Celah yang ditemukan:
- belum ada mata **berkaca** (`wet`), padahal "rindu manis-getir" butuh itu;
- belum ada **bibir terkatup menahan** (`press`) untuk menahan haru;
- belum ada **gigi terkatup** (`clench`) untuk tekad membara;
- belum ada **pantulan cahaya di mata** (`shine`: kembang api, api, hangat);
- belum ada **satu tetes air mata** yang bergerak (`fx.tear`; preset `cry` adalah tangis penuh).

Semua celah ini ditambahkan sebagai parameter baru (ADR-007).

## 4. Analisis referensi karakter v2 (4 Des 2026)
| Aspek | Temuan (diukur dari `ref/karakter_baru_ref.png`) | Diterapkan |
|---|---|---|
| Proporsi | Puncak rambut–dagu ≈ 0,38 H; ujung hoodie ≈ 0,34 H dari tanah; selangkangan ≈ 0,32 H; manset celana ≈ 0,08 H | `chibi.BUILD`: pinggul −122, kepala ×0,8, pergelangan kaki 32 unit |
| Wajah | Lebar wajah ≈ 0,27 H, mata bulat besar (iris hampir memenuhi mata), dua kilau, bulu mata atas tebal dengan lentik di ujung, pipi merona | Mata 20,5×23,5, iris 0,9, kilau ganda, lash 5,6 px + flick |
| Palet (k-means per area) | Hoodie `#03AAFC`/`#0177EE`/`#0230A5`; celana `#2F3D68`/`#222D50`/`#131B36`; rambut `#653731`/`#46211E`/`#8E5243`; kulit `#FADBBE`/`#F6C0A1` | Disesuaikan agar tetap terbaca di latar malam (lihat model sheet) |
| Rig | Lembar referensi menampilkan kerangka 4 sisi sebagai gambar, bukan file rig | Kerangka IK yang sudah ada dipakai; lembar model menampilkan overlay rangka |

## 5. Riset genggaman & lari (4 Des 2026, v2.2)
| Topik | Temuan | Diterapkan |
|---|---|---|
| Tripod dinamis (menulis) | Pena dijepit bantalan distal telunjuk + ibu jari, bertumpu di sendi DIP sisi jari tengah; sela ibu jari–telunjuk harus terbuka dan membulat (USPTO 7128484/6908245). Pena bersandar di sela jari, gerakan dari ujung jari (Medbridge). Jari manis dan kelingking ditekuk ke telapak (NHS ABUHB). | `pen` di rig + `povHand` close-up: telunjuk di atas pena, ibu jari di sisi berlawanan, jari tengah di bawah, gagang keluar lewat sela jari |
| Power grip (sparkler) | Jari membungkus benda, ibu jari menekan dari sisi berlawanan, pergelangan sedikit ekstensi dan deviasi ulnar | `hold` bertingkat + `gripFrame` + `heldSparkler` |
| Sendi saat lari | Pinggul ±50° fleksi saat kaki menapak, ekstensi 10° setelah toe-off; lutut fleksi maksimum ±125° di pertengahan ayun; ada fase melayang ganda (Physiopedia) | Tumit naik tinggi saat recovery, lutut didorong ke depan, fase melayang 26–36% |
| Bentuk lari | Kaki mendarat tepat di bawah atau sedikit di depan pusat gravitasi; siku ±90° rileks berayun dari bahu (UltraRunning). Condong dari pergelangan kaki, bukan pinggang (Road Runner Sports). Lengan tidak menyilang garis tengah. | `aF` = 28% tapak, `lean` dari pergelangan kaki, lengan F/Bk depan–belakang |
| Pose kunci animasi lari | contact → down → push → flight | Strip `docs/img/run_cycle.png` |

Sumber tambahan:
- [Running Biomechanics (Physiopedia)](https://www.physio-pedia.com/Running_Biomechanics)
- [Running form biomechanics and drills (UltraRunning)](https://ultrarunning.com/features/training-and-racing/running-form-biomechanics-and-drills/)
- [Proper Running Form (Road Runner Sports)](https://www.roadrunnersports.com/blog/proper-running-form/)
- [Identifying Pencil Grasp Style (Medbridge)](https://www.medbridge.com/blog/identifying-pencil-grasp-style-why-it-matters)
- [Gripping aid, US 7128484 (USPTO)](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7128484)
- [Developing a tripod grasp (NHS Aneurin Bevan)](https://abuhb.nhs.wales/files/childrens-ot/school-based-occupation/developing-a-tripod-grasp-advice-pdf/)

## Sumber
- [Principles of Acting for Animators and Actors (Acting Coach Scotland)](https://www.actingcoachscotland.co.uk/blog/principles-acting-animators-and-actors)
- [Acting for Animators, Ed Hooks (Routledge)](https://www.routledge.com/Acting-for-Animators/Hooks/p/book/9781003289753)
- [Pixar: 20 Years of Animation, color scripts (MoMA audio)](https://www.moma.org/audio/playlist/192/2575)
- [How color helps a movie tell its story (TED Ideas)](https://www.ted.com/ideas/how-color-helps-a-movie-tell-its-story/)
- [Model Sheets for Character Designers (Clip Studio)](https://www.clipstudio.net/how-to-draw/archives/164740)
- [Model sheet (Wikipedia)](https://en.wikipedia.org/wiki/Model_sheet)
- [Character Turnarounds: Understanding Form in 2D Space (Binus DKV)](https://binus.ac.id/bandung/dkv/2025/11/04/character-turnarounds-understanding-form-in-2d-space/)
- Lembar karakter referensi dari pengguna (4 Des 2026): `ref/karakter_baru_ref.png`
