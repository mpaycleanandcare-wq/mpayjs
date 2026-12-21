SELMA RESTO & CAFE — PREMIUM REBUILD V4

Isi paket:
- index.html: struktur halaman dibangun ulang dengan layout mobile-first.
- manifest.webmanifest dan sw.js: konfigurasi PWA.
- firestore.rules dan storage.rules: rules awal project Selma.

Fitur yang dipertahankan:
- 189 item menu dikelompokkan ulang ke 6 kategori utama: Food, Dessert & Pastry, Coffee, Non Coffee, Other, dan Seasonal.
- Add-ons Bakmie dan Bakso tetap tersedia sebagai tombol interaktif terpisah.
- Pilihan ukuran pizza Medium/Large serta Hot/Ice sesuai keterangan menu.
- Keranjang, kuantitas, hapus item, checkout.
- Dine-in, Takeaway, Delivery.
- Tunai dan transfer manual, unggah bukti transfer.
- Payment Gateway tetap nonaktif dengan label MASIH PENGEMBANGAN.
- Simpan pesanan ke Firestore dan susun pesan WhatsApp ke 6281318675740.

PWA:
- Pengunjung yang membuka melalui browser biasa akan melihat dialog instalasi dan halaman tetap terkunci.
- Tidak ada tombol untuk melewati instalasi.
- Akses dibuka saat browser mendeteksi mode standalone/fullscreen atau event appinstalled.
- Browser tidak mengizinkan website memaksa instalasi; pengguna tetap perlu menyetujui prompt atau mengikuti petunjuk browser.

PENTING:
- Deploy HTTPS (misalnya Netlify) dan publish Firebase Rules sebelum uji coba.
- Rules yang disertakan merupakan rules awal untuk pengujian; tinjau keamanan sebelum produksi.
- Uji PWA pada Chrome Android, Safari iOS, Chrome/Edge desktop. Instalasi tidak tersedia pada semua browser.
- Uji transaksi Firestore dan unggah bukti pembayaran di project Firebase Selma sebelum digunakan pelanggan.
- Jangan masukkan service-account key, private key, atau payment secret ke frontend.

PENYESUAIAN TERBARU:
- Setelah event appinstalled, hitung mundur penutupan tab browser berlangsung 12 detik sebelum percobaan penutupan otomatis. Browser dapat tetap memblokir window.close() sesuai kebijakan browser.

PEMBARUAN DESAIN: Konsep 2 Vibrant Gen-Z Cafe (biru, putih, oranye), navigasi Beranda/Menu/Reservasi/Sosial Media, katalog menu penuh layar, kartu produk dan tombol keranjang. Cache PWA diperbarui ke V15.


PEMBARUAN TEMA TERBARU — TURQUOISE / DEEP TEAL / CYAN / BLACK / GOLD
- Turquoise utama: #02B3BD (identitas)
- Deep teal: #025E63 (judul kategori)
- Cyan: #16C2E1 (tombol dan kartu menu)
- Black: #000000 (latar dasar)
- Gold: #FFB703 (aksen promosi)
- Cache PWA dinaikkan ke selma-resto-v18 agar perubahan tema dimuat ulang.


Pembaruan V20:
- Kartu menu disusun 3 kolom termasuk pada tampilan mobile, dengan nama, harga, gambar, dan tombol keranjang disesuaikan.
- Carousel promosi berada tepat di bawah navigasi utama pada Beranda, dilengkapi autoplay, tombol navigasi, dan indikator slide.
- Layar instalasi PWA menggunakan dominasi putih dan teks berkontras tinggi.
- Cache service worker diperbarui ke selma-resto-v20.


PEMBARUAN V21 — CAROUSEL FOTO & VIDEO BERANDA
- Carousel media ditempatkan tepat di bawah carousel promosi.
- Video promosi diputar otomatis satu kali (tanpa loop berulang), muted untuk mendukung autoplay browser, dengan kontrol video untuk menyalakan suara.
- Tombol Selanjutnya muncul setelah video selesai diputar.
- Satu foto anniversary Selma sudah dipasang sebagai foto pertama.
- Tersedia 7 slot URL foto di konstanta SELMA_MEDIA_ASSETS.images; isi URL slot 2–7 untuk mengganti/menambah foto.
- URL video dapat diganti pada SELMA_MEDIA_ASSETS.video.
- Cache service worker diperbarui ke v21.


PEMBARUAN V22 — NAVIGASI, RESERVASI, SOSIAL MEDIA
- Navigasi Beranda/Menu/Reservasi/Sosial Media dibuat lebih tegas dengan efek aktif yang kontras.
- Tombol halaman aktif memiliki badge titik merah dan atribut aksesibilitas aria-current.
- Halaman Reservasi ditata sebagai kartu lebar tepat di bawah navigasi, dengan tombol tindakan besar.
- Halaman Sosial Media ditata sebagai kartu besar dan simetris; responsif pada mobile maupun desktop.
- Cache service worker diperbarui ke selma-resto-v22.


Pembaruan v23:
- Memperbaiki aturan hidden agar hanya halaman navigasi aktif yang ditampilkan.
- Menghapus tinggi minimum satu layar pada kartu Reservasi dan Sosial Media agar konten dimulai tepat di bawah navigasi tanpa ruang kosong besar.
- Merapatkan bagian Menu, navigasi kategori, dan daftar kartu menu.
- Cache service worker diperbarui ke selma-resto-v23.


Pembaruan v24 — interaksi keranjang:
- Latar dialog tambah menu menampilkan skeleton shimmer realistis di belakang panel konfirmasi.
- Tombol Tambahkan Menu Lainnya menyimpan pilihan ke keranjang lalu kembali ke area menu.
- Keranjang mengambang hanya muncul saat ada item, menampilkan jumlah item dan total belanja dengan badge merah yang hidup.
- Cache service worker diperbarui ke v24.
\n\nPEMBARUAN V25 — FOOTER ALUR NORMAL\n- Footer tidak lagi diposisikan fixed/sticky; tetap berada setelah konten halaman dalam alur dokumen normal.\n- Pada halaman pendek, ruang kosong dibagi secara alami agar footer berada di bagian bawah area layar tanpa mengunci footer.\n- Pada halaman panjang, footer mengikuti akhir seluruh konten dan dapat dicapai dengan scroll.\n- Cache service worker diperbarui ke selma-resto-v25.\n\n\nPEMBARUAN V26 — PEMISAH AREA HALAMAN PENDEK DAN FOOTER\n- Halaman Reservasi dan Sosial Media memiliki spacer khusus setelah konten dan sebelum footer.\n- Jarak spacer responsif terhadap tinggi layar; footer tetap berada dalam alur dokumen normal (bukan fixed/sticky).\n- Halaman Beranda dan Menu tidak memakai spacer tambahan; footer mengikuti akhir konten masing-masing.\n- Cache service worker diperbarui ke selma-resto-v26.\n

PEMBARUAN V27 - FOOTER & KARTU RESERVASI
- Kartu Reservasi/Sosial Media melebar memenuhi area konten dan bertambah tinggi secara responsif.
- Area konten menggunakan flex-grow agar ruang kosong terisi, bukan spacer dengan tinggi tetap.
- Footer berada di dasar halaman/viewport untuk halaman pendek dan tetap mengikuti konten pada halaman panjang.
- Footer tetap berada dalam alur dokumen normal (bukan fixed/sticky).
- Cache service worker: selma-resto-v27.


VERSI 28 - HERO VIDEO
- Ilustrasi CSS pada area Hero Image diganti dengan video WebM dari ImageKit.
- Video berjalan otomatis, mute, loop, dan playsinline.
- Ukuran area visual tetap mengikuti dimensi responsif sebelumnya: 260px minimum desktop (300px pada breakpoint desktop lebar) dan 175px pada mobile.
- Video menggunakan object-fit: contain agar isi animasi tidak terpotong.
- Service worker cache diperbarui ke selma-resto-v28.


UPDATE V29 — HERO VISUAL FRAME
- Hero video diberi frame gradasi animasi cyan, tosca, dan coral merah dengan sudut membulat.
- Brand signature SELMA / EVERY MOMENT DELICIOUS dipindahkan tepat di bawah video.
- Komposisi headline, deskripsi, CTA, dan struktur kartu hero dipertahankan.
- Animasi frame menghormati prefers-reduced-motion.
- Service worker cache: selma-resto-v29.
