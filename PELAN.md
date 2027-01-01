# Ride Malam: pelan

## Peringkat
1. **Pelan dan gambar konsep** (`konsep/`): siap, menunggu kelulusan.
2. **300 m jalan**: boleh ditunggang, butang sentuh, lampu, kabus, jalan basah, grafik Rendah/Tinggi, GitHub Pages.
3. **5 km penuh**: lubang, kerosakan, trafik, hantu, cermin sisi, bunyi, radio MP3, gerai penamat.

## Jalan
- Potongan 5 km sebenar "Jalan Tamparuli-Kundasang", kira-kira km 12.5 hingga 17.5 dari Tamparuli.
- Data: `data/jalan-5km.json`. Bentuk daripada OpenStreetMap, bukit daripada data ketinggian terbuka.
- Siluet Kinabalu dikira daripada ketinggian sebenar, dilihat dari hujung laluan.
- Pemanduan di lorong kiri.

## Peristiwa
| Jarak | Kejadian |
|---|---|
| 1 km | Cahaya merah jauh atas pokok |
| 3 km | Hantu melintas depan motor |
| 4 km | Hantu mengejar, nampak dalam cermin sisi |
| 5 km | Gerai terang, menang |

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
| Motor, penunggang, hantu | Kod asal, `src/models.js` | Milik projek | Cadangan utama |
| Pokok | Kod asal (kini dalam pemapar konsep sahaja) | Milik projek | Cadangan utama |
| Kereta, lori | Kenney Car Kit, kenney.nl/assets/car-kit | CC0 | Pilihan, belum digunakan |
| Pokok | Quaternius Stylized Nature MegaKit | CC0 | Pilihan, belum digunakan |
| Skuter | styloo, styloo.itch.io/scooter | CC0 | Pilihan, belum digunakan; skuter, bukan kapcai |
