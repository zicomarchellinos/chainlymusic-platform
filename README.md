# ChainlyMusic

Pemutar musik ekosistem **Chainly** dengan streaming resmi dari **YouTube**.
Demo live: **https://zmsg.my.id/chainlymusic/**

## Fitur

- **Streaming resmi YouTube** lewat YouTube IFrame Player API (`youtube.com/iframe_api`):
  putar/jeda, seek, volume, berikutnya/sebelumnya, acak, ulang (antrean/satu lagu).
  Pemutar video selalu terlihat sesuai ketentuan YouTube.
- **Katalog terkurasi** lintas genre (pop Indonesia, lo-fi, jazz, dangdut, K-pop, EDM,
  akustik, religi). Setiap video diverifikasi lewat YouTube oEmbed; judul, artis, dan
  sampul berasal dari respons oEmbed resmi.
- **Tambah lagu apa pun**: tempel tautan YouTube (watch, youtu.be, Shorts), metadata
  diambil lewat oEmbed tanpa kunci API.
- **Pencarian YouTube penuh (opsional)**: pasang kunci YouTube Data API v3 milikmu di
  Pengaturan (tersimpan hanya di browser) untuk mencari di seluruh YouTube.
- **Playlist**: buat, ganti nama, hapus, tambah/hapus lagu; tersimpan per akun ChainlySSO.
- **Impor playlist YouTube**: tempel tautan/ID playlist publik (memakai kunci Data
  API milikmu, perkiraan kuota ditampilkan, maks 500 lagu, video privat/terhapus
  dan duplikat dilewati, pilih lagu, simpan sebagai playlist baru atau gabung).
  Impor dari akun sendiri (termasuk playlist privat dan Video yang disukai) lewat
  login Google OAuth `youtube.readonly` dengan OAuth Client ID milikmu (origin
  `https://zmsg.my.id`, tanpa client secret; token hanya di memori browser).
  Playlist Tonton Nanti tidak bisa diakses API YouTube. Playlist juga bisa
  diekspor: salin tautan YouTube, unduh `.txt`, atau `.m3u`.
- **Langganan & riwayat**: dari akun OAuth yang sama, impor video terbaru
  (25/50/100) dari channel langgananmu jadi playlist "Terbaru dari [channel]".
  Riwayat dengar ChainlyMusic tampil di Koleksiku lengkap dengan waktu putar,
  bisa diputar ulang, ditambah ke playlist, atau dihapus. Riwayat tontonan
  YouTube tidak tersedia lewat API resmi (Google menutup aksesnya), jadi
  disediakan impor file ekspor Google Takeout (`watch-history.json`/`.html`)
  yang dibaca lokal di browser menjadi playlist "Riwayat YouTube (Takeout)".
- **Podcast & Radio**: 12 podcast Indonesia pilihan (Close The Door, Endgame,
  Lentera Malam, GJLS, dan lain-lain) per kategori Komedi/Bisnis/Horor/Berita/
  Teknologi, episode terverifikasi dari YouTube, muat episode terbaru memakai
  kunci Data API, posisi episode tersimpan (resume), kecepatan 0,75–2×, cari
  podcast di YouTube. Radio online Indonesia & dunia (Prambors, Delta, Hard
  Rock FM, Smooth Jazz Lounge, Classic FM, dan lain-lain) diputar native
  sehingga bisa background/layar kunci, favorit stasiun, cari stasiun lewat
  direktori radio-browser.info (hanya stream HTTPS).
- **Favorit, terakhir diputar, antrean, timer tidur, lirik tempel sendiri**,
  pintasan keyboard (Spasi, ←/→, N, P), dan Media Session API untuk kontrol layar kunci.
- **Dashboard grafik**: menu Dashboard khusus grafik — KPI (waktu dengar, lagu,
  favorit, playlist, kuota API), grafik garis besar waktu dengar/lagu diputar
  per hari (7/30 hari, area gradien biru, titik data, tooltip sentuh/hover),
  donut genre, heatmap jam & hari, bar artis/lagu teratas, gauge limit API +
  grafik garis kuota per hari, panel user online.
- **Mode Audio**: video YouTube mengecil jadi kartu kecil yang tetap terlihat dengan
  sampul dan visualizer; musik lanjut saat pindah tab di dalam ChainlyMusic.
  Tombol PiP (kontrol) dan Wake Lock (layar tetap menyala) tersedia bila browser
  mendukung. Putar latar saat tab ditutup diminimalkan bergantung kebijakan
  YouTube/browser dan dapat dijeda; pemutar tidak disembunyikan untuk mengakali aturan.
- **Studio MP3**: konversi file audio milikmu sendiri (WAV/OGG/M4A/WebM/MP3,
  maks 50 MB/15 menit) ke MP3 128/192/320 kbps lokal di browser (lamejs),
  rekam suara lalu konversi, unduh hasil, dan pustaka musik lokal di IndexedDB
  yang bisa diputar di latar belakang lewat Media Session. Konversi/unduhan
  lagu dari YouTube tidak disediakan karena melanggar ketentuan YouTube.
- **Statistik**: total waktu dengar, lagu diputar, lagu/artis/genre teratas,
  grafik 7 hari, favorit, playlist, pencarian; tersimpan per akun, bisa direset.
- **User online**: panel siapa yang sedang membuka ChainlyMusic dan lagu yang
  diputar (presence MQTT broker publik, hanya nama/foto/judul lagu; bisa dimatikan).
- **Monitor limit API**: perkiraan unit YouTube Data API terpakai hari ini
  (pencarian 100, muat lebih banyak 100, uji kunci 1), batas harian bisa diatur,
  peringatan 80%/95%, riwayat panggilan; angka resmi di Google Cloud Console,
  reset tengah malam Pacific.
- **Lirik karaoke + AI**: lirik diambil otomatis dari LRCLIB (gratis, tanpa kunci),
  versi sinkron ditandai per baris mengikuti lagu (ketuk baris untuk lompat,
  geser sinkron ±0,5 detik, ukuran huruf, layar penuh). Panel **Makna lagu (AI)**
  merangkum tema/mood secara otomatis di perangkat dan dilabeli jelas sebagai
  ringkasan AI. Kalau lirik asli tidak ditemukan, tampil **lirik suasana buatan AI**
  yang dilabeli "bukan lirik asli". Lirik tempel sendiri, salin, dan cari manual
  (judul/artis) tetap tersedia.
- **PWA + lanjutkan lagu**: bisa dipasang sebagai aplikasi (manifest + service
  worker), tombol Pasang aplikasi di Pengaturan. Posisi lagu terakhir disimpan;
  buka lagi dan ketuk "Lanjutkan lagu terakhir". Musik lokal MP3 tetap jalan saat
  aplikasi diminimalkan/layar mati; lagu YouTube memakai PiP. Browser yang
  ditutup total menghentikan semua pemutar web, termasuk ChainlyMusic.
- **Login ChainlySSO**: nama dan foto profil tersinkron; tamu tetap bisa mendengarkan.
- Responsif HP dan desktop, mode bahasa Indonesia/Inggris, animasi menghormati
  `prefers-reduced-motion`.

## Cara kerja API YouTube

| Kebutuhan | API | Kunci |
| --- | --- | --- |
| Pemutaran | YouTube IFrame Player API | Tidak perlu |
| Metadata video tempelan | YouTube oEmbed | Tidak perlu |
| Pencarian seluruh YouTube | YouTube Data API v3 `search.list` | Kunci milik pengguna |

Kunci Data API gratis: buka
[Google Cloud Console](https://console.cloud.google.com/apis/credentials), buat project,
aktifkan **YouTube Data API v3**, buat **API key**, lalu tempel di Pengaturan ChainlyMusic.

## Menjalankan lokal

```bash
npm test     # tes backend playlist
npm start    # http://localhost:4173
```

Backend Node tanpa dependensi (`server.js`) menyajikan demo dan mencerminkan API
playlist/favorit. Demo publik di zmsg.my.id adalah versi statisnya; data playlist
tersimpan di `localStorage` browser yang sama.

## Batasan demo

Iklan dapat tampil sesuai kebijakan YouTube. Tidak ada unduhan offline dari
YouTube, tidak ada proxy audio, dan hak cipta lagu milik artis/label masing-masing.
Konversi MP3 hanya untuk file milik pengguna sendiri dan berjalan lokal.

## Lisensi

MIT © Zico Marchellino Sinaga
