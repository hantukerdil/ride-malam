# Ride Malam: pelan

## Peringkat
1. **Pelan dan gambar konsep** (`konsep/`): diluluskan, kemudian motor dan hantu ditukar ikut gambar rujukan pemilik.
2. **300 m jalan**: boleh ditunggang, butang sentuh, lampu, kabus, jalan basah, 3 lubang berair, grafik Rendah/Tinggi: siap, menunggu kelulusan.
   - **Peringkat 2.5** (diluluskan): 1 km, rentak frame sekata dengan had 60/90 FPS, trafik depan, rumah, gerai, papan tanda, pagar, balan-balan pada 400 m dan 800 m, angin.
   - **Peringkat 2.6** (diluluskan): stereng sendiri dengan Bantuan selekoh, had laju ikut cerun, jatuh dan 3 nyawa, meter Ketakutan, KACAU/SERANG/KEJAR, bateri lampu tinggi, cermin sisi, gerai tamat. Bunyi dijana kod (`src/bunyi.js`).
   - **Peringkat 2.7** (siap): 3 km, serangan jarak dekat dari lima arah, kejaran 400-600 m yang berakhir di sebelah penunggang, tanda debaran, bunyi kiri dan kanan, degupan jantung, lubang rawak tiga saiz.
   - **Peringkat 2.8** (siap): bahan PBR, kabus lampu enam lapisan, hujan renyai, serangga, percikan air, pokok dan semak tanpa kembar, bukit pudar ikut jarak, motion blur di tepi skrin atas 80 km/j. Cara main tidak berubah.
   - **Peringkat 2.9** (siap): mini map GPS dan radio MP3 dengan gangguan isyarat.
   - **Peringkat 3.0** (siap, menunggu kelulusan): kemasan sebelum ujian pemain. Pagar pepejal, kotak perlanggaran ikut badan sebenar, balan-balan menoleh dan boleh dihalau dari sebelah, meter Ketakutan, kaunter FPS dalam tetapan, susun atur telefon.
3. **5 km penuh**: kerosakan motor, trafik, hantu, cermin sisi, bunyi, radio MP3, gerai penamat.

## Jalan
- Potongan 5 km sebenar "Jalan Tamparuli-Kundasang", kira-kira km 12.5 hingga 17.5 dari Tamparuli.
- Data: `data/jalan-5km.json`. Bentuk daripada OpenStreetMap, bukit daripada data ketinggian terbuka.
- Permainan memakai 3 km bermula 2.44 km dalam data ini. Data disambung kepada 5.7 km supaya cukup.
- Kinabalu: dibina daripada data ketinggian sebenar (SRTM 1 saat lengkung melalui AWS Terrain Tiles) di lokasi sebenar, jadi arahnya berubah ikut kedudukan di jalan. `alat/bina_gunung.py` menghasilkan `assets/gunung.bin`.
  - Digayakan: batu puncak ditajamkan dengan kod, dan ketinggian dibesarkan 1.35x dari jauh, 1.1x bila dekat.
  - Tebing dan pokok di garis penglihatan ke gunung direndahkan. Dalam dunia sebenar, bukit dekat menutup gunung di sebahagian jalan ini.
  - Warna batu, cahaya bulan, kabus dan awan dijana kod; tiada gambar rujukan dalam repo.
  - Pratonton tempat lain di jalan sebenar: `?tempat=tengah` (km 29) dan `?tempat=dekat` (km 51).
- Pemanduan di lorong kiri.

## Peristiwa (Peringkat 2.7)
Rawak setiap pusingan, diatur oleh `src/kejadian.js`.

| Jarak | Kejadian |
|---|---|
| 0-500 m | Tenang |
| Selepas 500 m | Tanda (cengkerik senyap, lampu berkelip, anjing, bisikan), kemudian INTAI atau SERANG |
| Selepas setiap kejadian | Senyap 10-20 s, kemudian dari arah lain |
| Antara 1.5 dan 2.5 km | KEJAR 400-600 m |
| 2.87 km ke hadapan | Tiada serangan baharu |
| 3 km | Gerai Subuh, menang |

## Perlanggaran dan ketakutan (Peringkat 3.0)

- Pagar: jangkauan motor dikira daripada tayar, hendal dan ekzos ikut arah dan condong. Geser bila perlahan atau serong; jatuh atas 40 km/j bila hentaman ke sisi kuat.
- Kenderaan: badan motor lawan kotak badan kereta atau lori dalam koordinat dunia, termasuk pusingan di selekoh. Cermin sisi tidak dikira.
- Di sebelah: dia menoleh, diam kira-kira 1.2 s, kemudian mulut terkoyak. Meter penuh dalam 6-8 s. Lampu tinggi menghalaunya. Meter turun 1.5 mata sesaat bila selamat.

## Peta dan radio (Peringkat 2.9)

- Peta (`src/peta.js`) dilukis daripada `data/jalan-5km.json`, data OpenStreetMap yang sama dengan jalan 3D. Ia berpusing ikut motor dan menunjukkan 400 m ke depan.
- Nama tempat: tiada nama kampung OpenStreetMap di tepi 3 km ini, jadi "Kg. Embun" dan "Gerai Subuh" ialah nama rekaan. Yang sebenar paling dekat: Mount Kinabalu View dan Kampung Bongol, 9.8 km dan 12.2 km dari garis mula.
- Simpang palsu muncul dalam kira-kira satu daripada tiga pusingan, sekali sahaja. Peta kosong 2-3 saat bila balan-balan dekat.
- Radio (`src/radio.js`) memainkan `radio/senarai.txt` ikut urutan. Dua lagu ujian dijana oleh `alat/bina_audio_ujian.py`, tiada rakaman luar.
- Tambah lagu: letak MP3 dalam `radio/`, kemudian tulis nama failnya dalam `radio/senarai.txt`.

## Teknik
- Three.js (lesen MIT), fail statik, tiada pelayan. Chrome Android, skrin melintang.
- Jalan dimuat secara ketulan; pokok guna instancing; model hantu dan rambut versi ringan untuk game.
- Tinggi: semua kesan dan bloom. Rendah: tanpa bloom, zarah (hujan, serangga, percikan) dan motion blur, resolusi lebih rendah.
- Ujian FPS di tablet: tambah `?tanpa=2`, `?tanpa=3` atau `?tanpa=6` (boleh digabung, `?tanpa=3,6`) untuk menutup kabus lampu, zarah atau motion blur.
- Bahan: `src/bahan.js` (tekstur melalui unjuran tiga paksi), `src/hutan.js`, `src/cuaca.js`, `src/kabur.js`.
- Sasaran 60 fps perlu disahkan pada tablet sebenar dalam Peringkat 2.
- Enjin, angin dan cengkerik dijana dengan Web Audio. MP3 dipilih dari tablet, tidak dimuat naik.

## Kredit dan lesen
| Perkara | Sumber | Lesen | Status |
|---|---|---|---|
| Bentuk jalan | © OpenStreetMap contributors, melalui Overture Maps | ODbL 1.0 | Digunakan |
| Ketinggian | AWS Terrain Tiles | Data terbuka, kredit sumber diperlukan | Digunakan |
| Turapan jalan (`jalan_n`, `jalan_c`) | ambientCG: [Asphalt023S](https://ambientcg.com/view?id=Asphalt023S), [Asphalt025C](https://ambientcg.com/view?id=Asphalt025C), [Asphalt028C](https://ambientcg.com/view?id=Asphalt028C) | CC0 1.0 | Digunakan |
| Cat motor dan topi keledar (`cat`) | ambientCG: [Plastic013B](https://ambientcg.com/view?id=Plastic013B) | CC0 1.0 | Digunakan |
| Jaket, seluar, beg (`kain`) | ambientCG: [Fabric061](https://ambientcg.com/view?id=Fabric061) | CC0 1.0 | Digunakan |
| Plastik, getah, tempat duduk, kulit dan organ balan-balan (`kulit`) | ambientCG: [Leather029](https://ambientcg.com/view?id=Leather029) | CC0 1.0 | Digunakan |
| Three.js | threejs.org | MIT | Digunakan |
| Skuter dan penunggang | Kod asal, `src/skuter.js`; bentuk diubah, tiada logo | Milik projek | Digunakan |
| Balan-balan | Bentuk dan tekstur dibina daripada gambar rujukan pemilik, `alat/bina_hantu.py` | Pemilik perlu pastikan hak guna gambar | Digunakan |
| Rumah, gerai, papan tanda, pagar, kereta, lori | Kod asal, `src/tepi.js`, `src/trafik.js`; "Kg. Embun" nama rekaan | Milik projek | Digunakan |
| Pokok, semak, gunung | Kod asal, `src/hutan.js`, `src/gunung.js` | Milik projek | Digunakan |
| Kereta, lori | Kenney Car Kit, kenney.nl/assets/car-kit | CC0 | Pilihan, belum digunakan |
| Pokok | Quaternius Stylized Nature MegaKit | CC0 | Pilihan, belum digunakan |
| Skuter | styloo, styloo.itch.io/scooter | CC0 | Pilihan, belum digunakan; skuter, bukan kapcai |

Tekstur ambientCG diambil melalui salinan [nyuuzyou/ambientcg](https://huggingface.co/datasets/nyuuzyou/ambientcg) di Hugging Face (ditanda CC0 1.0), kemudian dikecilkan dan dibungkus oleh `alat/bina_tekstur.py`.
