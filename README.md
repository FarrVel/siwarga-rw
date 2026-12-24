# SiWarga RW — Website Dashboard Pengelolaan Data Penduduk RT/RW

Aplikasi web berbasis **HTML, CSS, dan JavaScript** untuk membantu Kepala RW mengelola data Kartu Keluarga (KK), memantau kelompok rentan (Lansia & Balita), mengarsipkan warga meninggal, melakukan Scan KK (OCR) dengan verifikasi *side-by-side*, serta mencatat riwayat kesehatan warga.

## Struktur Halaman

- `login.html` — Halaman masuk pengurus (Admin Utama / Kepala RW)
- `index.html` — Dashboard ringkasan statistik, grafik sebaran per RW, navigasi wilayah `RW → RT`, dan tabel Kartu Keluarga
- `detail-kk.html` — Detail Kartu Keluarga, CRUD anggota keluarga standar KK Indonesia, dan pembaruan status Meninggal
- `scan-kk.html` — Fitur Scan KK otomatis (OCR) verifikasi *side-by-side* & input KK manual
- `kesehatan-warga.html` — Profil warga, form cek kesehatan (IMT otomatis), dan linimasa riwayat pemeriksaan
- `warga.html` — Direktori warga dengan filter khusus (Penduduk Aktif, Lansia, Balita, Arsip Meninggal)
- `kesehatan.html` — Rekapitulasi catatan pemeriksaan Posyandu Balita & Posbindu Lansia
- `ekspor.html` — Backup & ekspor data ke CSV (Excel) serta cetak laporan PDF

## Cara Menjalankan

Buka langsung `index.html` di browser, atau jalankan dengan *local server* (misalnya VS Code Live Server). Siap di-deploy gratis ke **Vercel**, **Cloudflare Pages**, atau **GitHub Pages** tanpa proses build.
