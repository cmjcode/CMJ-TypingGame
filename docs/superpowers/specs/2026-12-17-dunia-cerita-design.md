# Dunia Cerita: desain

**Tujuan:** anak usia 4–10 mendapat lebih banyak permainan bercerita, dan ketikan mereka menggerakkan dunia game (mengetik = bergerak, berhenti = diam).

## Keputusan yang disetujui
- Tab baru "Dunia Cerita" dengan 8 game: Balap Mobil, Sungai Buah, Roket ke Bulan, Kereta Hewan, Selam Harta Karun, Kebun Ajaib, Pemadam Kebakaran, Dino Pulang.
- Setiap cerita: pembuka, 3 babak, akhir bahagia. Bilingual EN/ID dan dibacakan. Maskot pilihan anak ikut bermain.
- Tiga tingkat: huruf (4–6), kata (6–8), kalimat pendek (8–10).
- Tidak ada kondisi kalah. Salah ketik hanya membuat tokoh goyang.
- Bintang disimpan lewat mekanisme yang ada (`story-*` sebagai id), satu rekor per cerita.
- Gambar SVG, 100% offline, tanpa glyph/emoji baru sebagai ikon.

## Pendekatan
1. **Dipilih:** satu layar bersama (`StoryScreen`) memakai `engine.ts`, ditambah satu komponen adegan per game.
2. Delapan layar mandiri: menduplikasi logika ketik.
3. Phaser: dependensi besar dan gaya gambar kedua.

## Cara kerja
- `storyEngine.ts` mengubah jumlah ketikan benar menjadi jarak dunia. `smoothDamp` menghaluskan gerak, jadi dunia meluncur lalu berhenti.
- Adegan hanya menerima `SceneState` dan menggambar. Adegan tidak menangani keyboard.
- Waktu di kartu cerita tidak dihitung dalam KPM.
- Pelajaran lama dan backend Rust tidak berubah.
