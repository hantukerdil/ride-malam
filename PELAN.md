# Ride Malam: pelan

## Peringkat
1. **Pelan dan gambar konsep** (`konsep/`): diluluskan, kemudian motor dan hantu ditukar ikut gambar rujukan pemilik.
2. **300 m jalan**: boleh ditunggang, butang sentuh, lampu, kabus, jalan basah, 3 lubang berair, grafik Rendah/Tinggi: siap, menunggu kelulusan.
   - **Peringkat 2.5** (diluluskan): 1 km, rentak frame sekata dengan had 60/90 FPS, trafik depan, rumah, gerai, papan tanda, pagar, balan-balan pada 400 m dan 800 m, angin.
   - **Peringkat 2.6** (diluluskan): stereng sendiri dengan Bantuan selekoh, had laju ikut cerun, jatuh dan 3 nyawa, meter Ketakutan, KACAU/SERANG/KEJAR, bateri lampu tinggi, cermin sisi, gerai tamat. Bunyi dijana kod (`src/bunyi.js`).
   - **Peringkat 2.7** (siap, menunggu kelulusan): 3 km, serangan jarak dekat dari lima arah, kejaran 400-600 m yang berakhir di sebelah penunggang, tanda debaran, bunyi kiri dan kanan, degupan jantung, lubang rawak tiga saiz.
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

## Teknik
- Three.js (lesen MIT), fail statik, tiada pelayan. Chrome Android, skrin melintang.
- Jalan dimuat secara ketulan; pokok guna instancing; model hantu dan rambut versi ringan untuk game.
- Tinggi: kabus lampu volumetrik, bloom, pantulan. Rendah: kabus mudah, resolusi dan bilangan pokok dikurangkan.
- Sasaran 60 fps perlu disahkan pada tablet sebenar dalam Peringkat 2.
- Enjin, angin dan cengkerik dijana dengan Web Audio. MP3 dipilih dari tablet, tidak dimuat naik.

## Kredit dan lesen
| Perkara | Sumber | Lesen | Status |
|---|---|---|---|
| Bentuk jalan | © OpenStreetMap contributors, melalui Overture Maps | ODbL 1.0 | Digunakan |
| Ketinggian | AWS Terrain Tiles | Data terbuka, kredit sumber diperlukan | Digunakan |
| Three.js | threejs.org | MIT | Digunakan |
| Skuter dan penunggang | Kod asal, `src/skuter.js`; bentuk diubah, tiada logo | Milik projek | Digunakan |
| Balan-balan | Bentuk dan tekstur dibina daripada gambar rujukan pemilik, `alat/bina_hantu.py` | Pemilik perlu pastikan hak guna gambar | Digunakan |
| Rumah, gerai, papan tanda, pagar, kereta, lori | Kod asal, `src/tepi.js`, `src/trafik.js`; "Kg. Embun" nama rekaan | Milik projek | Digunakan |
| Pokok, pakis, gunung | Kod asal, `src/dunia.js` | Milik projek | Digunakan |
| Kereta, lori | Kenney Car Kit, kenney.nl/assets/car-kit | CC0 | Pilihan, belum digunakan |
| Pokok | Quaternius Stylized Nature MegaKit | CC0 | Pilihan, belum digunakan |
| Skuter | styloo, styloo.itch.io/scooter | CC0 | Pilihan, belum digunakan; skuter, bukan kapcai |
