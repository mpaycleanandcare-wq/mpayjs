SELMA RESTO & CAFE — V37 (dari basis V35 + patch V37)

CARA DEPLOY KE NETLIFY (PENTING — penyebab "upload tidak berubah"):
1. Unggah SELURUH folder ini ke direktori publish Netlify (drag & drop
   "Deploy site" juga boleh) dengan struktur flat di root:
   - index.html
   - sw.js          (versi v36, wajib)
   - manifest.webmanifest
   firestore.rules dan storage.rules untuk Firebase console (opsional
   ikut diunggah, tidak memengaruhi situs).
2. Setelah deploy selesai: Netlify > Site configuration > Network >
   Purge cache > "Purge all cached files".
3. Sekali di perangkat/browser: bersihkan data situs (unregister
   service worker) lalu buka ulang — cache v36 aktif otomatis.

FITUR V37 (14 poin, aditif — tidak mengubah kode lama):
1.  Jendela halaman hanya tampil di tempatnya (view tidak aktif
    dipaksa display:none).
2.  Simulasi aktivitas pesanan HANYA di Beranda; animasi marquee
    diganti kelip lambat & santai (1 transaksi per baris, rotasi 6 dtk).
3.  Lapisan putih kartu Welcome turun ke 15% + 4 gambar introduction
    opacity 62% (lebih jelas).
4.  Video hero diganti MP4 ImageKit ringan (url ik-video.mp4).
5.  Tombol "Lokasi Saya" menampilkan jarak km (haversine) setelah
    izin GPS berhasil.
6.  Ikon tengah navbar menjadi map-gps (ukur sama); fungsi ganda:
    dialog "Lokasi" (buka Google Maps URL final) + "Tulis Ulasan"
    (nama, WA opsional, bintang wajib 5, 10 pilihan testimoni, foto;
    submit = draf disalin otomatis + buka halaman ulasan Google +
    instruksi 3 langkah & tombol Salin Ulang Draf).
7.  Footer baru gelap sesuai CSS (aksen diselaraskan turquoise/emas,
    struktur .site-footer dipertahankan agar Footer Protection jalan).
8.  Navbar solid opaque, garis tegas, bayangan, badge navigasi.
9.  Ikon navbar Sosial Media -> share-svgrepo + fallback Lucide.
10. Tulisan pucat dipertegas (kicker, ticker, label sosial, dsb).
11. Skeleton menu hidup: shimmer + stagger, berulang tiap subkategori
    masuk area pandang (scroll atas & bawah).
12. "Banjar, Jawa Barat" -> tombol JELAJAHI SELMA (luncur ke Menu).
13. Transisi ringan (220 ms) tiap perpindahan halaman.
14. CTA "Jelajahi Menu" -> "Pesan yuk": form Nama/Meja + dropdown
    (Panggil Pelayan -> wa.me siap-kirim; Pesan menu -> panel
    "Keranjang masih kosong kak, pesan yuk" + Tambah Pesanan +
    Lihat Seluruh Menu).

VERIFIKASI: setelah deploy, F12 > Sources > index.html, cari
"selma-v37-updates" — jika ada, versi baru sudah terpasang.


UPDATE V38 — DESKTOP REFINEMENT
- Penyempurnaan layout desktop khusus viewport >= 901px.
- Hero, navigasi, menu grid, halaman Reservasi/Sosial Media, modal, dan footer diselaraskan.
- Perubahan footer compact dari V37 tetap dipertahankan.
- Mobile/tablet <= 900px tidak disentuh oleh blok CSS V38.
- Service worker cache dinaikkan ke selma-resto-v38.
- Pemeriksaan sintaks HTML/manifest dan struktur paket dilakukan; uji visual browser tetap perlu dilakukan.
