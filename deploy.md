# Deploy — Selma Resto & Cafe

> Panduan deployment & publikasi. Lihat juga: [Fitur](./fitur.md) · [Arsitektur](./arsitektur.md) · [Basis Data](./basis-data.md)

Selma adalah **aplikasi statis** (HTML + CSS + JS) yang cocok dipublikasikan lewat **Netlify**. Tidak ada build step — folder langsung di-deploy apa adanya.

---

## Prasyarat

- Akun Netlify aktif (atau layanan statis lain: Vercel, GitHub Pages, Cloudflare Pages — instruksi Netlify di bawah).
- Firebase project `selmasampling-2027` sudah membuat:
  - Cloud Firestore (aktif)
  - Cloud Storage (aktif, bucket `selmasampling-2027.firebasestorage.app`)
  - **Rules ter-apply** (lihat [Basis Data](./basis-data.md))
- File `sw.js` versi yang sesuai (saat ini **v36**, wajib ikut).

> **Penting:** `firestore.rules` dan `storage.rules` di folder ini **tidak** otomatis terpakai oleh Netlify. Keduanya harus di-apply manual ke Firebase Console. Tanpa itu, pesanan tidak tersimpan.

---

## Struktur Deploy (Flat, Root)

Netlify publish directory **wajib flat** (tidak dalam subfolder):

```
/ (root publish)
├── index.html          ← file inti (WAJIB)
├── sw.js              ← service worker v36 (WAJIB, harus sama path)
├── manifest.webmanifest← PWA manifest (WAJIB, dirujuk index.html)
├── firestore.rules     ← opsional, hanya untuk reference
└── storage.rules       ← opsional, hanya untuk reference
```

> ⚠️ Jangan meletakan `index.html` di subfolder — `sw.js` register `./sw.js` dan manifest `./manifest.webmanifest` relatif ke `index.html`, jadi keduanya harus **di folder yang sama**.

File `firestore.rules` & `storage.rules` boleh ikut ter-upload (tidak memengaruhi situs), tetapi bisa dikecualikan.

---

## Langkah Deploy Netlify

### Opsi A — Drag & Drop (paling cepat)

1. Login ke [app.netlify.com](https://app.netlify.com).
2. Pilih site Selma (atau buat site baru).
3. **Deploys → "Drag & drop files to upload"**: tarik **seluruh isi folder** (bukan foldernya) ke area drop, sehingga `index.html`, `sw.js`, `manifest.webmanifest` ada di level atas.
4. Tunggu deploy selesai (status *Succeeded*).

### Opsi B — CLI

```bash
cd /a/webselma
# (install netlify-cli jika belum)
npm i -g netlify-cli
netlify login
# pastikan file ada di root: index.html, sw.js, manifest.webmanifest
netlify deploy            # deploy draft
netlify deploy --prod     # deploy production
```

> Jika deploy dari folder yang berisi subfolder lain, set **publish directory** = `.` (root) di *Site settings → Build & deploy → Publish directory*.

### Opsi C — Git (CI/CD)

```bash
# repo git dengan file di root
netlify link
# Netlify auto-deploy setiap push ke branch publish;
# build command: kosong (statis), publish directory: .
```

---

## Setelah Deploy (WAJIB)

Netlify me-cache file secara agresif. Setelah upload versi baru:

1. **Purge cache Netlify**
   Netlify → *Site configuration* → *Network* → *Purge cache* → **"Purge all cached files"**.
   > Tanpa langkah ini, pengunjung masih menerima `index.html` lama (penyebab keluhan "upload tidak berubah").

2. **Bersihkan cache perangkat**
   Sekali di perangkat/browser pengguna: unregister service worker lalu refresh:
   - DevTools → *Application* → *Service workers* → **Unregister**.
   - Atau DevTools → *Network* → centang **Disable cache** saat tes.
   - Setelah `sw.js` v baru aktif, cache lama `selma-resto-*` terhapus otomatis.

---

## Service Worker & Versi Cache

`sw.js` memakai cache name bertanda versi:

```js
const CACHE_NAME = 'selma-resto-v36';
```

- Saat `index.html`/`sw.js` ter-deploy, SW ter-install ulang.
- Pada `activate`, semua cache berprefiks `selma-resto-` yang **bukan** `CACHE_NAME` dihapus.
- **Jika upgrade besar**, ganti angka versi (mis. `selma-resto-v37`) agar aktivasi ulang dipaksa. Saat ini README menyebut SW tetap **v36** meskipun patch UI V37 — cache name tidak perlu diubah selama `index.html` ter-update (strategi network-first).

> Strategi: **network-first** untuk navigasi & aset same-origin; cache hanya cadangan offline. Lihat [Arsitektur](./arsitektur.md#service-worker-swjs-v36).

---

## Checklist Pra-Deploy

- [ ] `index.html`, `sw.js`, `manifest.webmanifest` ada di **root** yang sama.
- [ ] Cari string `selma-v37-updates` di `index.html` → pastikan versi terbaru terpasang.
- [ ] Firebase: Firestore & Storage aktif; **rules sudah ter-apply** (`firestore.rules`, `storage.rules`).
- [ ] Uji form checkout: submit → dokumen masuk ke `orders/` di Firestore Console; (jika transfer) bukti masuk ke `payment-proofs/`.
- [ ] Uji tombol WhatsApp: `wa.me/6281318675740` terbuka dengan detail benar.
- [ ] Uji PWA: `manifest.webmanifest` valid (test di *Application → Manifest*), ikon ter-install, `?source=pwa` bypass install gate.
- [ ] Uji offline: disable network → `index.html` dari cache (shell tampil, data/media butuh jaringan).
- [ ] Responsif: cek di lebar 320px, 375px, 768px, 1024px, desktop.

---

## Verifikasi Setelah Live

1. Buka site, tekan **F12 → Sources → index.html**, cari `selma-v37-updates`. Jika ada → versi baru terpasang.
2. **Application → Service workers**: pastikan aktif & versi `selma-resto-v36`.
3. **Console**: tidak ada error Firebase (`PERMISSION_DENIED` biasanya = rules belum apply / field kurang).
4. **Network**: `sw.js` & `manifest.webmanifest` berstatus 200.

---

## Pemulihan / Troubleshooting

| Gejala | Kemungkinan | Solusi |
|---------|-------------|--------|
| Situs masih tampilan lama | Cache Netlify / SW | Purge cache Netlify + unregister SW + hard refresh |
| `PERMISSION_DENIED` saat submit | `firestore.rules` belum apply / field tidak sesuai | Apply rules, pastikan semua field `hasAll()` terkirim |
| Bukti transfer gagal upload | `storage.rules` / >5MB / tipe salah | Cek rules Storage, batasi 5MB & image/PDF |
| Ikon/meda tidak muncul | URL ImageKit berubah / 404 | Perbarui URL di `index.html`, cek fallback Lucide |
| PWA tidak bisa di-install | `manifest.webmanifest` tidak valid / ikon <192px | Validasi manifest, pastikan ikon ImageKit terjangkau |
| WhatsApp tidak terbuka | Nomor `WA_NUMBER` salah / blok popup | Cek konstanta WA, izinkan popup |

---

## Alur Perilisan Versi Baru (Konvensi)

1. Tambah patch aditif baru di akhir `index.html` (prefix id `selma-v{XX}-…`), **jangan hapus kode lama**.
2. Jika perubahan struktur besar → naikkan versi cache di `sw.js` (`CACHE_NAME`).
3. Update `README_V{XX}.txt` + file dokumentasi ini.
4. Upload **seluruh folder** ke Netlify (flat).
5. **Purge all cached files**.
6. Unregister SW di perangkat uji, verifikasi via `selma-v{XX}-…` marker.
