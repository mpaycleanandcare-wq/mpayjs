# Fitur — Selma Resto & Cafe

> Dokumentasi fitur lengkap aplikasi. Kode sumber utama: [`../index.html`](../index.html) (single-page app, 2790 baris).
> Lihat juga: [Arsitektur](./arsitektur.md) · [Basis Data](./basis-data.md) · [Deploy](./deploy.md)

Selma Resto & Cafe adalah aplikasi web single-page (HTML/CSS/JS murni, tanpa framework) yang berfungsi sebagai PWA (Progressive Web App) untuk menampilkan menu, simulasi pesanan, reservasi, pemesanan via WhatsApp, dan instalasi aplikasi. Semua antarmuka dalam Bahasa Indonesia.

---

## Daftar Fitur

| # | Fitur | Deskripsi singkat | Patch pemicu |
|---|-------|-------------------|--------------|
| 1 | Jendela halaman eksklusif | Hanya satu view utama yang tampil, view lain dipaksa `display:none` | V37 |
| 2 | Simulasi aktivitas pesanan | Ticker transaksi acak 100 contoh, hanya di Beranda | V32 + V37 |
| 3 | Welcome dengan foto dissolve | 4 gambar introduction cross-fade 9 detik | V35 |
| 4 | Hero video | Video logo MP4/ImageKit di hero, loop & mute | V37 |
| 5 | Tombol Lokasi Saya | Geolocation + hitung jarak km (haversine) | V35 + V37 |
| 6 | Ikon tengah navbar (map-gps) | Dialog Lokasi & Ulasan dari satu tombol | V37 |
| 7 | Footer gelap | Struktur `.site-footer` dipertahankan, aksen turquoise/emas | V37 |
| 8 | Navbar solid opaque | Garis tegas, bayangan, badge navigasi aktif | V37 |
| 9 | Ikon navbar Sosial Media | `share-svgrepo` + fallback Lucide `share-2` | V37 |
| 10 | Tulisan pucat dipertegas | Kicker, ticker, label sosial lebih kontras | V37 |
| 11 | Skeleton menu hidup | Shimmer + stagger, berulang tiap subkategori terlihat | V35 + V37 |
| 12 | CTA JELAJAHI SELMA | Pill "Banjar, Jawa Barat" menjadi tombol ke Menu | V37 |
| 13 | Transisi ringan antar halaman | 220 ms fade-in tiap perpindahan view | V37 |
| 14 | CTA "Pesan yuk" | Dialog form + panel keranjang kosong + aksi | V37 |

---

## 1. Jendela Halaman Eksklusif (View Isolation)

**Pemicu:** V37

**Perilaku:** Saat berpindah antar view (Beranda, Menu, Reservasi, Sosial Media), hanya view tujuan yang terlihat. Semua view lain dipaksa `display:none` melalui aturan:

```css
[data-primary-view][hidden] { display: none !important; }
```

Fungsi logika:
- `openPrimaryView(key)` di `index.html` baris ~1592 mengatur `body[data-active-view]` dan mengeset `hidden=true/false` per elemen dengan atribut `data-primary-view`.
- View `footer` selalu tampil di akhir setiap view fokus (kecuali Beranda).
- `short-view-footer-gap` hanya ditunjukkan pada view Reservasi dan Sosial Media.

**Dampak:** Tidak ada konten "mengintip" dari view lain saat scroll. Navigasi bersih, satu halaman fokus.

**Patch file:** `selma-v37-updates` di `index.html` baris 2286 (style) + `selma-v37-interactions` baris 2418 (JS).

---

## 2. Simulasi Aktivitas Pesanan (Ticker)

**Pemicu:** V32 (generasi) + V37 (batas & animasi)

**Perilaku:** Di Beranda, terdapat ticker yang menampilkan 100 transaksi acak (nama, menu, jumlah, tipe pesanan). Animasi V37 menggantinya dari marquee cepat menjadi rotasi lambat (1 transaksi per baris, interval 6 detik).

**Logika:**
- `selma-v32-interactions` baris 1878–1894: menghasilkan 100 baris `selma-ticker-item` secara acak dari 20 nama + menu yang tersedia.
- `selma-v37-interactions` baris 2429–2457: memotong daftar menjadi setengah (50 unik), lalu berputari tiap 6 detik hanya jika view aktif = `home`. `MutationObserver` memantau `body[data-active-view]` dan menyembunyikan ticker saat pindah view.

**Dampak:** Memberikan kesan "restoran ramai" tanpa mengganggu performa atau tampilan di halaman lain.

**Patch file:** `selma-v32-interactions` + `selma-v37-interactions` di `index.html`.

---

## 3. Welcome dengan Foto Dissolve

**Pemicu:** V35 (lapisan 15% + 4 gambar)

**Perilaku:** Latar kartu Welcome di Beranda menampilkan 4 foto `introduction image` yang cross-fade setiap 9 detik. Opaqsite lapisan putih turun ke 15% sehingga foto lebih jelas.

**Logika:**
- `selma-v35-interactions` baris 2131–2154: membuat 2 elemen `selma-welcome-photo` (pre-load), cross-fade di `urls[0..3]`.
- `selma-v35-final-layout` baris 1949 (style): mengatur `.selma-welcome` dengan `background: rgba(255,255,255,.88)` dan `.selma-welcome-photo` opacity `.34`.

**Dampak:** Memberikan kesan hangat dan dinamis di kartu sambutan tanpa membebani ukuran halaman.

**Patch file:** `selma-v35-interactions` + `selma-v35-final-layout` di `index.html`.

---

## 4. Hero Video (MP4 ImageKit)

**Pemicu:** V37

**Perilaku:** Video logo Selma di hero diganti dari WebM lokal menjadi MP4 ImageKit (ringan, <200 KB). Autoplay, mute, loop.

**Logika:**
- `selma-v37-interactions` baris 2460–2466: menghapus `<source>` lama, set `heroV.src` ke URL MP4 ImageKit, lalu `heroV.load(); heroV.play()`.

**URL:** `https://ik.imagekit.io/mpaycleancare/halaman_1/selma-hero-transparent.webm/ik-video.mp4?updatedAt=1797881112268`

**Dampak:** Muat cepat, ukuran kecil, kompatibel lebih luas dari WebM.

**Patch file:** `selma-v37-interactions` di `index.html`.

---

## 5. Tombol "Lokasi Saya" + Jarak KM (Haversine)

**Pemicu:** V35 (geolocation) + V37 (jarak km)

**Perilaku:** Di halaman Sosial Media, kartu lokasi menampilkan tombol "Lokasi Saya". Saat diizinkan, navigasi ke Google Maps dengan rute driving. V37 menambahkan teks jarak (km) dihitung dari koordinat pengguna ke koordinat Selma (Banjar, Jawa Barat).

**Logika:**
- `selma-v35-interactions` baris 2183–2202: `getCurrentPosition()` → buka `maps/dir` dengan origin & destination.
- `selma-v37-interactions` baris 2468–2484: wrap `navigator.geolocation.getCurrentPosition`, hitung haversine ke `{lat:-7.0981, lng:108.4899}`, update `#selma-location-status`.

**Dampak:** User tahu jarak sebelum membuka Maps, meningkatkan konversi navigasi.

**Patch file:** `selma-v35-interactions` + `selma-v37-interactions` di `index.html`.

---

## 6. Ikon Tengah Navbar (Map-GPS) — Dialog Lokasi & Ulasan

**Pemicu:** V37

**Perilaku:** Ikon tengah navbar (`[data-nav-primary-action]`) diganti menjadi gambar `map-gps-svgrepo`. Saat diklik, membuka dialog dua tab:

1. **Lokasi:** tombol "Buka Google Maps" → URL final `MAP_FINAL`.
2. **Tulis Ulasan:** form nama, WA (opsional), pilih testimoni (10 pilihan), lampirkan foto, tombol "Kirim Ulasan". Submit = salin draf ke clipboard + buka halaman ulasan Google + instruksi 3 langkah + tombol "Salin Ulang Draf".

**Logika:**
- `selma-v37-interactions` baris 2486–2496: ganti innerHTML tombol dengan `<img src="…/map-gps-svgrepo-com.svg">`. Fallback: jika error, ganti dengan Lucide `navigation`.
- baris 2605–2671: bangun dialog `#selma-v37-loc-review` dengan tab, tombol Maps, form ulasan, dan logika submit.
- baris 2673–2682: intercept klik pada tombol tengah → buka dialog.

**Dampak:** Satu tombol untuk akses cepat ke Maps dan review, tanpa mengubah kode lama.

**Patch file:** `selma-v37-interactions` di `index.html`.

---

## 7. Footer Baru (Gelap, Aksen Turquoise/Emas)

**Pemicu:** V37

**Perilaku:** Footer digantikan dengan layout gelap 3 kolom: CTA telepon, logo + deskripsi + ikon sosial, "Menu Cepat" + "Kunjungi Kami" + "Reservasi". Struktur `.site-footer` dipertahankan agar Footer Protection (observer V35) tetap jalan.

**Logika:**
- `selma-v37-interactions` baris 2684–2730: `foot.innerHTML = …` dengan 3 kolom. Set `selma-v37-footer` class.

**Dampak:** Konsisten dengan tema turquoise/emas, tetap berfungsi di setiap view.

**Patch file:** `selma-v37-interactions` + style `selma-v37-updates` di `index.html`.

---

## 8. Navbar Solid Opaque + Badge Navigasi

**Pemicu:** V37

**Perilaku:** Navbar menjadi solid (tidak lagi transparan), garis tegas, bayangan. Badge aktif (highlight) menunjukkan view yang sedang dibuka.

**Logika:**
- Style `selma-v37-updates` baris 2286 (CSS): atur `#selma-primary-nav` dengan `background: rgba(255,255,255,.98)`, `border`, `box-shadow`.
- JS `openPrimaryView()` baris ~1592: set `.active` + `aria-current` pada link yang sesuai.

**Dampak:** Navigasi lebih jelas, kontras baik di semua latar belakang.

**Patch file:** `selma-v37-updates` (style) + `openPrimaryView()` (JS) di `index.html`.

---

## 9. Ikon Navbar Sosial Media (share-svgrepo + Fallback Lucide)

**Pemicu:** V37

**Perilaku:** Ikon link Sosial Media di navbar diganti `share-svgrepo-com.svg`. Jika gambar gagal dimuat, fallback otomatis ke Lucide `share-2`.

**Logika:**
- `selma-v37-interactions` baris 2498–2512: set `socialImg.src`, dan tambahkan `error` listener untuk tiap `img` di `.selma-primary-link`.

**Dampak:** Selalu ada ikon yang tampil, meski CDN ImageKit bermasalah.

**Patch file:** `selma-v37-interactions` di `index.html`.

---

## 10. Tulisan Pucat Dipertegas (Contrast)

**Pemicu:** V37

**Perilaku:** Elemen teks yang sebelumnya terlalu pucat (kicker, ticker, label sosial) ditingkatkan kontrasnya agar terbaca baik di latar terang maupun gelap.

**Logika:** Style `selma-v37-updates` baris 2286: atur `color`, `font-weight`, `letter-spacing` pada `.welcome-kicker`, `.selma-ticker-item`, `.selma-social-tile small`, dll.

**Dampak:** Aksesibilitas lebih baik, terutama di layar kecil dan outdoor.

**Patch file:** `selma-v37-updates` di `index.html`.

---

## 11. Skeleton Menu Hidup (Shimmer + Stagger)

**Pemicu:** V35 (dasar) + V37 (berulang saat scroll)

**Perilaku:** Saat masuk/scroll ke kategori menu, skeleton shimmer tampil di tiap subkategori, berulang tiap subkategori masuk viewport (atas & bawah). Setelah 480 ms, skeleton hilang dan konten asli muncul.

**Logika:**
- `selma-v35-interactions` baris 2218–2282: `showGridSkeleton()`, `showVisibleCategorySkeletons()`, `IntersectionObserver` dengan `rootMargin: -8%`.
- `selma-v37-interactions` baris 2732–2775: `v37skel()` di `IntersectionObserver` baru (threshold .06, rootMargin -12%), throttle 1600 ms per subkategori.

**Dampak:** Memberikan kesan "memuat" yang dinamis tanpa mengaburkan data asli.

**Patch file:** `selma-v35-interactions` + `selma-v37-interactions` di `index.html`.

---

## 12. CTA "JELAJAHI SELMA" (Pill Banjar, Jawa Barat)

**Pemicu:** V37

**Perilaku:** Pill "Banjar, Jawa Barat" di Welcome diganti menjadi tombol interaktif "JELAJAHI SELMA" dengan ikon `map-pin`. Saat diklik, navigasi ke view Menu.

**Logika:**
- `selma-v37-interactions` baris 2514–2523: `pill.className = 'selma-welcome-explore'`, `pill.innerHTML = '…JELAJAHI SELMA'`, listener → `navRoot.querySelector('[data-view-target="menu"]')?.click()`.

**Dampak:** CTA eksplisit di Welcome, meningkatkan navigasi ke Menu.

**Patch file:** `selma-v37-interactions` + style `selma-v37-updates` di `index.html`.

---

## 13. Transisi Ringan Antar Halaman (220 ms)

**Pemicu:** V37

**Perilaku:** Tiap perpindahan view, elemen visible melakukan fade-in 220 ms (hanya jika user tidak mengaktifkan `prefers-reduced-motion`).

**Logika:**
- `selma-v37-interactions` baris 2777–2787: `viewEnter()` → set class `selma-view-enter` pada semua `[data-primary-view]` yang tidak `hidden`.
- Style: `@keyframes selma-view-enter { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }` durasi 220 ms.

**Dampak:** Transisi halus, memberikan feedback visual bahwa halaman telah berganti.

**Patch file:** `selma-v37-interactions` + style `selma-v37-updates` di `index.html`.

---

## 14. CTA "Pesan yuk" (Dialog Form + Panel Keranjang)

**Pemicu:** V37

**Perilaku:** CTA hero di Beranda ("Jelajahi Menu" → "Pesan yuk") membuka dialog:

- **Tab form:** input Nama, No. Meja (opsional), dropdown Kebutuhan (Panggil Pelayan / Pesan menu).
  - Jika "Panggil Pelayan": pesan WhatsApp `wa.me` dengan teks siap-kirim (nama + meja), dialog tertutup.
  - Jika "Pesan menu": form di-swap ke panel "Keranjang masih kosong kak, pesan yuk" + 2 tombol:
    - **Tambah Pesanan** → buka modal `#selma-cart-modal`.
    - **Lihat Seluruh Menu** → navigasi ke view Menu.

**Logika:**
- `selma-v37-interactions` baris 2525–2528: ganti innerHTML CTA.
- baris 2553–2603: bangun dialog `#selma-v37-pesan` dengan dua pane, listener untuk tombol.

**Dampak:** Alur pemesanan lebih jelas dan langsung ke aksi, tanpa membebani halaman Beranda.

**Patch file:** `selma-v37-interactions` di `index.html`.

---

## Fitur Pendukung (Non-V37)

Fitur-fitur berikut ada sejak patch sebelumnya, tetap berfungsi, dan tidak diubah V37:

### PWA Install Gate
- Layar `#selma-install-screen` membloksi konten hingga user menginstal PWA (via `beforeinstallprompt`).
- Setelah instal, tab browser auto-close dalam 12 detik (countdown).
- Di `display-mode: standalone` (aplikasi sudah terinstal), gate otomatis tidak muncul.
- **Patch file:** `selma-v31-floating-nav-footer-safety` + script baris 1689–1858.

### Cart & Checkout
- `cart[]` in-memory, `renderCart()` update total & badge.
- Modal `#selma-cart-modal` (edit qty, hapus), `#selma-checkout-modal` (form: nama, WA, tipe pesanan, meja/alamat, pembayaran, bukti transfer).
- Submit → Firestore `setDoc` + upload bukti ke Firebase Storage (jika transfer manual) + buka `wa.me` dengan detail pesanan.
- **Patch file:** `<script type="module">` baris 1514–1687.

### Media Carousel (V21)
- 1 video + 7 slot foto (slot kosong otomatis dilewati).
- Konfigurasi di `SELMA_MEDIA_ASSETS` baris ~1623.
- **Patch file:** `selma-v21-media-carousel` + script di `type="module"`.

### Promo Carousel (V20)
- 3 slide promo teks, auto-play 5.5 detik, arrow + dot.
- **Patch file:** `selma-v20-three-column-promo-install` + script baris 1603–1618.

### Reservasi (WA + Maps)
- View `#selma-reservation`: tombol WhatsApp reservasi + link Google Maps.
- **Patch file:** HTML baris 1449 + CSS di `selma-v22-navigation-reservation-social`.

### Sosial Media + Lokasi
- View `#selma-social`: kartu Google Maps embed, tombol Lokasi Saya, 4 tile (Instagram, TikTok, WhatsApp, Maps).
- **Patch file:** HTML baris 1453–1457 + `selma-v32-requested-updates` (grid 4 kolom).

### Ticker (V32)
- 100 transaksi acak, rotasi 6 detik, hanya di Beranda (V37).
- **Patch file:** `selma-v32-interactions` baris 1878–1894.

### Skeleton & Loader (V31, V35, V37)
- `#selma-page-loader`: overlay loading awal dengan ring + track + skeleton.
- Menu skeleton: shimmer saat scroll/berganti kategori.
- **Patch file:** `selma-v31-menu-loading-skeleton`, `selma-v35-final-layout`, `selma-v37-updates`.

### Suara (V35)
- Tombol "Tambah ke Keranjang" → putar `selmaPlayAddSound()` (file MP3 dari myinstants).
- Submit pesanan sukses → putar `dragons-dogma-confirm-button-2.mp3`.
- **Patch file:** `selma-v35-interactions` baris 2156–2160 + `<script type="module">` baris 1586.

### Jump to Top
- Tombol `#selma-jump-top` (fixed, bawah-kanan) → `scrollTo({top:0})`.
- **Patch file:** HTML baris 1470 + CSS di `selma-v31-floating-nav-footer-safety`.

---

## Catatan Penting

- **Semua patch bersifat aditif.** V37 tidak mengubah logika inti (cart, checkout, Firestore) — hanya menambah style & interaksi baru.
- **Service worker v36** di `sw.js` cache `index.html` untuk offline. Nama cache `selma-resto-v36` harus di-update jika ada perubahan besar.
- **Firestore & Storage rules** di root project: lihat [Basis Data](./basis-data.md).
- **Kunci verifikasi V37:** cari string `selma-v37-updates` di `index.html` (baris 2286). Jika ada, versi terbaru terpasang.
