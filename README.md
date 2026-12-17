# CMJ-TypingGame (Jungle Ketik)

**CMJ-TypingGame** adalah game edukasi mengetik desktop bergaya kartun yang **bisa dimainkan sepenuhnya offline** dan dirancang khusus untuk anak-anak usia **4–10 tahun**. Aplikasi ini membantu anak mengenal letak tombol keyboard, melatih posisi jari yang benar, meningkatkan akurasi serta kecepatan mengetik melalui pelajaran bertahap, panduan visual berwarna, efek suara musikal, dan mini-game arcade.

---

## Fitur & Fungsi Utama

### 1. Tiga Jalur Belajar Adaptif (18 Pelajaran)
Kurikulum dibagi menjadi 3 tingkat kesulitan yang menyesuaikan usia dan kemampuan anak:

| Jalur | Usia | Fokus Latihan | Jumlah Pelajaran |
| :--- | :--- | :--- | :--- |
| **Little Cubs** (*Anak Rimba*) | 4–6 tahun | Pengenalan huruf A–Z, tombol awal berbenjol (`F` & `J`), dan kartu gambar/emoji per huruf | 6 pelajaran (`cub-1` s/d `cub-6`) |
| **Jungle Explorers** (*Penjelajah Hutan*) | 6–8 tahun | Latihan baris keyboard (*Home Row*, *Top Row*, *Bottom Row*) dan mengetik kata bertema hewan, buah, dan alam | 6 pelajaran (`exp-1` s/d `exp-6`) |
| **Speedy Cheetahs** (*Cheetah Kilat*) | 8–10 tahun | Mengetik kalimat pendek dengan spasi untuk melatih ritme & kecepatan, ditambah mini-game **Fruit Pop Arcade!** | 6 pelajaran (`spd-1` s/d `spd-6`) |

### 2. Mini-Game *Fruit Pop Arcade!*
Pada pelajaran terakhir jalur *Speedy Cheetahs* (`spd-6`), anak bermain mode arcade dengan memecahkan **10 buah terbang** di layar dengan cara mengetik kata yang tertera pada setiap buah sebelum buah hilang.

### 2b. Dunia Cerita (8 Game Bercerita)
Tab **Dunia Cerita** berisi game yang dunianya digerakkan oleh ketikan: mengetik membuat tokoh bergerak, berhenti mengetik membuat tokoh diam. Setiap cerita punya pembuka, 3 babak, dan akhir bahagia, tanpa kondisi kalah.

| Cerita | Saat mengetik |
| :--- | :--- |
| **Balap Mobil** | Mobil melaju dan menyalip lawan |
| **Sungai Buah** | Jaring menangkap buah yang hanyut di sungai |
| **Roket ke Bulan** | Roket naik menembus awan sampai ke bulan |
| **Kereta Hewan** | Kereta berjalan menjemput teman di stasiun |
| **Selam Harta Karun** | Penyelam turun menuju peti harta |
| **Kebun Ajaib** | Benih disiram, tumbuh, dan berbunga |
| **Pemadam Kebakaran** | Air menyemprot dan api mengecil |
| **Dino Pulang** | Dino melompati batu menuju ibunya |

Anak memilih mengetik **huruf** (kata sangat pendek, dieja per huruf), **kata**, atau **kalimat**. Isi cerita ada di `src/lib/stories.ts`, gambar tiap adegan di `src/components/scenes/`.

### 3. Panduan Keyboard & Warna Jari Interaktif
Selama latihan huruf, kata, maupun kalimat, layar menampilkan keyboard visual (`KeyboardGuide`) yang:
- Menyorot tombol huruf/spasi berikutnya yang harus ditekan.
- Memberi kode warna berbeda untuk setiap jari (kelingking, jari manis, jari tengah, telunjuk kiri/kanan, dan ibu jari untuk `SPACE`).
- Menandai tombol berbenjol `F` dan `J` sebagai patokan posisi awal jari telunjuk.

### 4. Sistem Penilaian Bintang, Akurasi & WPM
Setiap selesai menyelesaikan pelajaran, game menghitung **Akurasi (%)**, **Kecepatan (WPM)**, dan **Streak** terbaik, lalu memberikan **1 hingga 3 bintang**:
- **Little Cubs**: 3★ (`akurasi ≥ 88%`), 2★ (`akurasi ≥ 72%`), 1★ (selesai).
- **Jungle Explorers**: 3★ (`akurasi ≥ 92%` & `WPM ≥ 8`), 2★ (`akurasi ≥ 78%`), 1★ (selesai).
- **Speedy Cheetahs**: 3★ (`akurasi ≥ 92%` & `WPM ≥ 14`), 2★ (`akurasi ≥ 80%` & `WPM ≥ 8`), 1★ (selesai).

### 5. Maskot Interaktif & Koleksi Topi (*Friends & Hats*)
Anak dapat memilih **5 maskot** yang bereaksi terhadap ketikan (*idle*, *happy*, *excited*, *oops*):
- **Kibo Keycap** (*Kibo Tombol*)
- **Momo Monkey** (*Momo Monyet*)
- **Pipo Panda**
- **Kiko Frog** (*Kiko Katak*)
- **Bubu Elephant** (*Bubu Gajah*)

Bintang yang terkumpul otomatis membuka **6 aksesori/topi** untuk dikenakan oleh maskot:
- 👑 **Mahkota Emas** (3★)
- 🧭 **Topi Penjelajah** (6★)
- 🎉 **Topi Pesta** (12★)
- 🎀 **Dasi Kupu-kupu** (18★)
- 🕶️ **Kacamata Keren** (27★)
- 🦸 **Jubah Pahlawan** (36★)

### 6. Dukungan Bilingual (English & Bahasa Indonesia)
Bahasa antarmuka, judul pelajaran, kata/kalimat latihan, serta pengucapan suara dapat diganti langsung antara **Bahasa Inggris (`en`)** dan **Bahasa Indonesia (`id`)** dari layar utama.

### 7. Audio & Suara 100% Offline
- **Efek Suara (*Sound*)**: Menghasilkan nada pentatonik yang naik mengikuti *streak* ketikan benar, efek suara lembut saat salah ketik, dan fanfare kemenangan menggunakan **Web Audio API** (tanpa file audio eksternal).
- **Suara Pembacaan (*Voice*)**: Menggunakan fitur **Speech Synthesis** bawaan sistem operasi untuk membacakan huruf atau kata latihan. Keduanya dapat dinyalakan/dimatikan secara terpisah.

### 8. Penyimpanan Progres Lokal yang Aman
- Pada aplikasi desktop **Tauri**, progres pemain (bintang, akurasi/WPM terbaik, maskot, topi yang terbuka, dan pengaturan) disimpan secara atomik ke file `progress.json` di direktori *app-data* sistem operasi.
- Pada mode browser (pengembangan web), progres disimpan secara otomatis ke `localStorage`.

### 9. Pembaruan Otomatis dari GitHub
- Saat dibuka, aplikasi desktop mengecek versi terbaru di [GitHub Releases](https://github.com/cmjcode/CMJ-TypingGame/releases). Ini satu-satunya koneksi internet yang dipakai; tanpa internet, pengecekan dilewati dan game tetap berjalan.
- Jika ada versi baru, pemberitahuan **Perbarui / Nanti** muncul di layar utama, tidak pernah di tengah pelajaran. Setelah diunduh, tanda tangan pembaruan diperiksa, lalu aplikasi dipasang dan dibuka ulang. Progres anak tidak berubah.
- Versi 1.0.2 ke bawah belum memiliki fitur ini, jadi versi berikutnya perlu dipasang manual sekali dari DMG.

---

## Teknologi yang Digunakan

- **Frontend**: [Svelte 5](https://svelte.dev/), TypeScript, Vite
- **Desktop Runtime & Backend**: [Tauri v2](https://v2.tauri.app/) (Rust)
- **Audio & Animasi**: Web Audio API, Web Speech API (`speechSynthesis`), `requestAnimationFrame`
- **Testing & Type Checking**: Vitest, `svelte-check`

---

## Struktur Proyek

```text
GAME-KETIK/
├── src/
│   ├── App.svelte                   # Orkestrasi layar utama, pelajaran, modal perayaan & lemari maskot
│   ├── components/
│   │   ├── HomeScreen.svelte        # Peta jalur pelajaran, pemilih bahasa/audio & total bintang
│   │   ├── LessonScreen.svelte      # Layar latihan huruf, kata, dan kalimat
│   │   ├── FruitPopScreen.svelte    # Mini-game Fruit Pop Arcade
│   │   ├── KeyboardGuide.svelte     # Keyboard visual interaktif dengan kode warna jari
│   │   ├── Mascot.svelte            # Komponen maskot & aksesori topi
│   │   ├── ClosetModal.svelte       # Modal pemilihan maskot dan topi
│   │   ├── CelebrationModal.svelte  # Ringkasan bintang, akurasi, WPM & hadiah topi baru
│   │   ├── ConfettiBurst.svelte     # Efek konfeti perayaan
│   │   ├── UpdateBanner.svelte      # Pemberitahuan & pemasangan versi baru
│   │   └── JungleBackdrop.svelte    # Latar belakang tema hutan kartun
│   └── lib/
│       ├── lessons.ts               # Definisi 18 pelajaran & kartu huruf A–Z (EN/ID)
│       ├── engine.ts                # Logika sesi mengetik, akurasi, WPM & perhitungan bintang
│       ├── keyboard.ts              # Pemetaan tombol QWERTY ke jari & warna jari
│       ├── audio.ts                 # Synthesizer Web Audio API & Speech Synthesis
│       ├── i18n.ts                  # Teks antarmuka bilingual, daftar maskot, topi & jalur
│       ├── storage.ts               # Wrapper penyimpanan Tauri commands & fallback localStorage
│       ├── updater.ts               # Pengecekan versi baru di GitHub Releases
│       └── types.ts                 # Definisi tipe TypeScript
├── src-tauri/
│   ├── src/
│   │   ├── commands.rs              # Perintah Tauri (load_progress, save_lesson_result, update_settings, reset_progress)
│   │   ├── state.rs                 # Struktur PlayerProgress & penulisan JSON atomik
│   │   └── lib.rs / main.rs         # Inisialisasi aplikasi Tauri
│   └── tauri.conf.json              # Konfigurasi jendela, bundle & keamanan Tauri
├── scripts/
│   ├── build-dmg.sh                 # Skrip build, signing, notarization & rilis DMG macOS
│   └── updater-manifest.mjs         # Pembuat latest.json untuk pembaruan otomatis
└── package.json
```

---

## Cara Menjalankan & Build

### Prasyarat
- **Node.js** & **npm**
- **Rust & Cargo** (diperlukan untuk menjalankan atau mem-build aplikasi desktop Tauri)

### Instalasi Dependensi
```bash
npm install
```

### Menjalankan dalam Mode Pengembangan
- **Mode Web (Browser via Vite)**:
  ```bash
  npm run dev
  ```
- **Mode Desktop Native (Tauri)**:
  ```bash
  npm run tauri dev
  ```

### Pengujian & Pengecekan Tipe
```bash
npm test    # Menjalankan unit test dengan Vitest
npm run check   # Pengecekan tipe TypeScript & Svelte
```

### Build Installer macOS (`.dmg`)
Tersedia skrip `scripts/build-dmg.sh` dengan beberapa preset di `package.json`:
```bash
# Build DMG lokal tanpa code-signing, tanpa bump versi, dan tanpa publish ke GitHub
npm run build:dmg:unsigned

# Build DMG (dengan bump patch versi & alur signing/notarize/publish sesuai .env)
npm run build:dmg

# Build Universal Binary (arm64 + x64)
npm run build:dmg:universal
```
Untuk opsi lengkap skrip build (seperti `--bump`, `--arch`, `--no-notarize`, `--no-publish`, `--draft`, `--open`), jalankan:
```bash
bash scripts/build-dmg.sh --help
```
Jika menggunakan code signing dan notarization Apple, salin `.env.example` menjadi `.env` dan isi kredensial Apple Developer Anda (jangan commit `.env` ke repositori).

### Rilis & Pembaruan Otomatis
`npm run build:dmg` juga mengunggah `*.app.tar.gz` dan `latest.json` ke GitHub Release. Aplikasi yang sudah terpasang membaca `latest.json` dari rilis terbaru.

- **Kunci updater** dibaca dari `~/.tauri/cmj-typinggame-updater.key` (atau `TAURI_SIGNING_PRIVATE_KEY_PATH` di `.env`). **Cadangkan file ini dan jangan commit.** Jika hilang, aplikasi yang sudah terpasang tidak bisa lagi menerima pembaruan.
- Rilis dengan `--no-notarize` atau `--no-sign` tidak ditawarkan sebagai pembaruan. Rilis `--draft` baru ditawarkan setelah dipublikasikan.
- Mac Intel hanya menerima pembaruan dari rilis `universal` atau `x64`.
