# Arsitektur — Selma Resto & Cafe

> Dokumentasi arsitektur teknis. Kode sumber utama: [`../index.html`](../index.html).
> Lihat juga: [Fitur](./fitur.md) · [Basis Data](./basis-data.md) · [Deploy](./deploy.md)

---

## Gambaran Umum

Aplikasi ini adalah **single-page application (SPA) murni berbasis file statis** — satu file `index.html` (~306 KB, 2790 baris) berisi seluruh HTML, CSS, dan JavaScript. Tidak ada framework, build step, atau server-side rendering.

| Aspek | Teknis |
|-------|--------|
| Bahasa | HTML5 + CSS3 + ECMAScript (ES2017+, module & classic scripts) |
| Data client | In-memory (`cart[]`), `localStorage` (flag instalasi PWA) |
| Backend | Firebase (Firestore untuk pesanan, Storage untuk bukti transfer, Analytics) |
| Ikon | Lucide (CDN `unpkg.com/lucide@latest`) + SVG ImageKit + Lucide fallback |
| Media | ImageKit CDN (foto, video, logo, ikon) |
| Peta | Google Maps (embed iframe + URL `maps/dir` + URL final `MAP_FINAL`) |
| Pembayaran | Tunai / transfer manual (gateway online masih pengembangan) |
| Notifikasi pesanan | WhatsApp Business API (`wa.me`) |
| Offline | Service Worker v36 (cache-first cadangan) |

---

## Struktur File

```
webselma/
├── index.html          # Aplikasi lengkap (HTML + CSS + JS inline) — file inti
├── sw.js               # Service Worker v36 (PWA offline)
├── manifest.webmanifest# Manifest PWA (nama, ikon, start_url)
├── firestore.rules     # Rules Firestore untuk koleksi orders (upload ke Firebase console)
├── storage.rules       # Rules Storage untuk payment-proofs (upload ke Firebase console)
└── docs/               # Dokumentasi ini
```

> Catatan: `firestore.rules` dan `storage.rules` tidak dipakai otomatis oleh Netlify; keduanya di-apply manual lewat Firebase Console. Lihat [Basis Data](./basis-data.md).

---

## Arsitektur `index.html`

File ini disusun secara **linear, kronologis berdasarkan versi patch** (V31 → V32 → … → V37). Setiap patch menambah blok `<style id="selma-vXX-…">` dan `<script id="selma-vXX-…">` aditif di akhir file, tanpa mengubah kode lama. Ini menjaga kompatibilitas mundur dan memudahkan audit perubahan.

### 1. `<head>` — Meta & Font & CSS Dasar (baris 1–128)

| Blok | Fungsi |
|------|--------|
| Meta tag | Charset, viewport, Open Graph, Twitter Card, theme-color |
| `link rel="manifest"` | `./manifest.webmanifest` (PWA) |
| Google Fonts | `Inter` (300–900) + `Playfair Display` (700–900) |
| `lucide.js` (CDN) | Ikon SVG via `data-lucide` → `lucide.createIcons()` |
| `<style>` (dasar) | Layout, hero, menu, cart, modal, footer, tombol |
| `<style id="selma-turquoise-theme-v1">` | Override tema turquoise/teal |
| `<style id="selma-white-layout-v19">` | Layout terang alternatif |

### 2. Patch CSS Kronologis (baris 128–2286)

Setiap versi menambah style yang memblokir/overwrite versi sebelumnya (cascade):

| ID Style | Versi | Fokus |
|----------|-------|-------|
| `selma-turquoise-theme-v1` | V1 | Palet warna turquoise/teal/gold |
| `selma-white-layout-v19` | V19 | Layout putih (menu & kartu) |
| `selma-v20-three-column-promo-install` | V20 | Promo carousel 3 kolom + instal PWA |
| `selma-v21-media-carousel` | V21 | Carousel media (video + foto) |
| `selma-v22-navigation-reservation-social` | V22 | Navigasi utama + reservasi + sosial |
| `selma-v23-view-spacing-fix` | V23 | Spasi antar view |
| `selma-cart-interaction-v24` | V24 | Interaksi cart & modal |
| `selma-footer-bottom-reservation-fill-v27` | V27 | Footer bawah + isi reservasi |
| `selma-v29-hero-gradient-frame` | V29 | Gradient frame hero |
| `selma-premium-glass-product-detail-v28` | V28 | Detail produk glass-morphism |
| `selma-balanced-glass-layout-v29` | V29 | Layout glass seimbang |
| `selma-v31-transparent-hero-orbits` | V31 | Orbit ring hero transparan |
| `selma-v31-floating-nav-footer-safety` | V31 | Nav melayang + footer safety |
| `selma-v31-menu-loading-skeleton` | V31 | Skeleton menu |
| `selma-v32-requested-updates` | V32 | Ticker + grid sosial 4 kolom |
| `selma-v33-notch-navigation-and-polish` | V33 | Nav notch tengah + polish |
| `selma-v34-completion` | V34 | Dissolve foto Welcome |
| `selma-v35-final-layout` | V35 | Layout final V35 |
| `selma-v37-updates` | V37 | **14 fitur baru** (lihat [Fitur](./fitur.md)) |

> **Prinsip cascade:** patch baru (V37) berada di akhir file, sehingga aturan CSS-nya menang atas patch lama tanpa menghapus kode lama.

### 3. Struktur HTML Body (baris 916–1513)

Dipisah per **view utama** (`data-primary-view`), hanya satu yang `hidden=false` sekaligus:

```
<body>
  <audio id="click-sound">                     // Suara click global
  <section .selma-welcome id="selma-home">      // VIEW: Beranda (welcome)
  <section .selma-order-ticker>                 // Ticker pesanan (Beranda)
  <section .selma-home-hero>                   // Hero + video + CTA (Beranda)
  <nav #selma-primary-nav>                     // Navbar utama (5 link + tombol tengah)
  <div #promo-carousel>                        // Carousel promo (Beranda)
  <section #selma-media-carousel>               // Carousel media (Beranda)
  <main #menu-experience>                      // VIEW: Menu
    <nav #main-nav>                            // Tab kategori (6 tombol)
    <section .menu-category-page × 6>          // Food, Dessert, Coffee, Non-Coffee, Other, Seasonal
  </main>
  <section #selma-reservation>                 // VIEW: Reservasi
  <section #selma-social>                      // VIEW: Sosial Media (maps + lokasi + tile)
  <div #short-view-footer-gap>
  <footer .site-footer>                        // Footer (selalu di bawah)
  <button #selma-jump-top>                     // Tombol ke atas
  <button #selma-cart-open>                    // FAB keranjang
  <div #selma-add-confirm>                     // Modal konfirmasi tambah item
  <div #selma-cart-modal>                      // Modal keranjang
  <div #selma-checkout-modal>                  // Modal checkout + form
  <div #selma-install-screen>                  // Gate instalasi PWA
</body>
```

**Nav tengah (`#selma-primary-nav`)** — grid 5 kolom:

```
[Beranda] [Menu] [⊕ tengah] [Reservasi] [Sosial Media]
```

Tombol tengah (`[data-nav-primary-action]`) = map-gps → dialog Lokasi & Ulasan (V37).

### 4. Blok JavaScript

| Blok | Tipe | Fungsi |
|------|------|--------|
| `selma-v31-menu-loading-init` (baris 913) | Classic | Tambah class loading saat `DOMContentLoaded` |
| `<script type="module">` (baris 1514–1687) | ES Module | **Inti aplikasi**: Firebase, cart, checkout, navigasi view, promo & media carousel, scroll UI |
| `<script>` install gate (baris 1689–1858) | Classic | Gate instalasi PWA, countdown close, register service worker |
| `selma-page-loader` (baris 1861) | Classic | Sembunyikan loader saat `load` |
| `selma-v32-interactions` (baris 1878) | IIFE | Generate 100 baris ticker |
| `selma-v35-interactions` (baris 2125) | IIFE | Welcome dissolve, add sound, geolocation, footer observer, skeleton |
| `selma-v37-interactions` (baris 2418) | IIFE | **14 fitur V37** |

> Semua IIFE pakai `'use strict'` dan closure internal — tidak ada global leak.

### 5. Alur Data Utama

#### a. Navigasi Antar View
```
Klik link [data-view-target] / [data-footer-view]
  → e.preventDefault()
  → openPrimaryView(key)          // baris ~1592
    → flashSelmaLoader()
    → body.dataset.activeView = key
    → set hidden=true/false per [data-primary-view]
    → set active/aria-current per link
    → jika key==='menu' → activateCategory('food')
    → scrollTo top
```

#### b. Tambah ke Keranjang → Checkout → Firestore → WhatsApp
```
Klik .menu-item-desc
  → chooseItem(btn)               // set pendingItem, buka #selma-add-confirm
  → (opsi: ukuran pizza, suhu, qty)
  → commitPendingItem()           // addItem() × qty
  → renderCart()                  // update total, badge, FAB
  → selmaPlayAddSound()

Klik #selma-cart-open / #selma-checkout-start
  → #selma-checkout-modal
Submit #selma-order-form
  → validasi + (bukti upload ke Storage jika transfer)
  → Firestore setDoc('orders', order)
  → putar suara sukses
  → window.open('wa.me/'+WA+'?text='+encodeURIComponent(msg))
  → cart.splice(0) + renderCart() + reset form + tutup modal
```

#### c. Instalasi PWA
```
beforeinstallprompt → simpan installPrompt
Klik #selma-install-btn
  → promptEvent.prompt() → userChoice
  → jika 'accepted' → setInstallLoading('MEMASANG…')
  → appinstalled → showInstallSuccessInBrowser() → countdown 12 detik → window.close()
  (Di standalone: unlockInstalledApp() → hapus gate)
```

---

## Service Worker (`sw.js` v36)

Strategi **network-first, cache cadangan offline**:

| Event | Perilaku |
|-------|----------|
| `install` | Cache `index.html` ke `selma-resto-v36`, `skipWaiting()` |
| `activate` | Hapus semua cache lama `selma-resto-*`, `clients.claim()` |
| `fetch` (GET same-origin) | Navigasi & aset: `fetch()` dulu, simpan clone ke cache; jika gagal → `caches.match()` |

- Cache name `selma-resto-v36` memaksa aktivasi ulang saat file ter-deploy (nama cache berubah → cache lama dihapus otomatis).
- Hanya request `basic` (same-origin) yang di-cache; cross-origin (ImageKit, Google, Firebase) lewat langsung.

---

## PWA (`manifest.webmanifest`)

```json
{
  "name": "Selma Resto & Cafe",
  "display": "standalone",
  "start_url": "./?source=pwa",
  "theme_color": "#ffffff",
  "icons": [ … ImageKit .ico 192 & 512 … ]
}
```

- `?source=pwa` dipakai `isPwaLaunch()` untuk mendeteksi luncur dari ikon aplikasi (bypass install gate).
- Ikon tunggal (`.ico`) untuk 2 ukuran — disarankan menambah ikon PNG 192/512 di masa depan.

---

## Dependensi Eksternal (CDN)

| Layanan | Digunakan untuk |
|---------|-----------------|
| `unpkg.com/lucide` | Ikon SVG |
| `fonts.googleapis.com` / `gstatic.com` | Font Inter & Playfair Display |
| `ik.imagekit.io/mpaycleancare` | Foto, video, logo, ikon menu & sosial |
| `gstatic.com/firebasejs/13.5.1` | Firebase SDK (app, analytics, firestore, storage) |
| `www.google.com/maps` | Embed iframe + rute + URL final |
| `share.google` | Link review & petunjuk lokasi |
| `wa.me` | Pesan & reservasi via WhatsApp |
| `myinstants.com` / `freesound.org` | Efek suara add-to-cart & click |

> **Risiko:** Aplikasi bergantung penuh pada jaringan untuk ikon, media, dan Firebase. Service Worker hanya meng-cache `index.html`, sehingga offline terbatas (shell saja, data & media tetap butuh jaringan).

---

## Strategi Versi & Audit

- Setiap rilis menambah prefix `selma-vXX-` pada id style/script, **tanpa menghapus patch lama** (prinsip aditif).
- Verifikasi cepat: cari `selma-v37-updates` di `index.html`.
- Konvensi id: `selma-v{versi}-{slug-fitur}`.
- Semua patch V37 bersifat **opt-out aman**: jika salah satu fitur gagal, fitur lain tetap jalan karena terisolasi dalam blok `if` terpisah.

---

## Ringkasan Arsitektural

```
        ┌─────────────────────────────────────────────┐
        │            index.html (single file)          │
        │  ┌─────────┐  ┌─────────┐  ┌─────────────┐  │
        │  │  HTML   │  │   CSS   │  │    JS        │  │
        │  │ views   │  │ V1..V37 │  │ module + IIFE│  │
        │  └────┬────┘  └────┬────┘  └──────┬───────┘  │
        └───────┼────────────┼───────────────┼──────────┘
                │            │               │
        ┌───────▼───────┐ ┌──▼──────────┐ ┌──▼───────────────────┐
        │  CDN Assets   │ │sw.js (v36)  │ │ Firebase (selmasampling-2027) │
        │ ImageKit,     │ │ network-1st │ │ Firestore: orders/    │
        │ Google, Lucide│ │ cache offline│ │ Storage: payment-proofs/│
        └───────────────┘ └─────────────┘ │ Analytics, wa.me, Maps  │
                                           └─────────────────────────┘
```
