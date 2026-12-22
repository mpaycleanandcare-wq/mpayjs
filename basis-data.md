# Basis Data — Selma Resto & Cafe

> Dokumentasi basis data & penyimpanan. Lihat juga: [Fitur](./fitur.md) · [Arsitektur](./arsitektur.md) · [Deploy](./deploy.md)

Selma menggunakan **Firebase** (project `selmasampling-2027`) untuk tiga layanan:

| Layanan | Tujuan |
|---------|--------|
| **Cloud Firestore** | Menyimpan pesanan pelanggan (`orders`) |
| **Cloud Storage** | Mengunggah bukti transfer (`payment-proofs/`) |
| **Firebase Analytics** | Statistik pemakaian (opsional, aktif jika didukung browser) |

Selain itu ada **data client-side** (tanpa server) dan **data statis hardcoded** di `index.html`.

---

## 1. Konfigurasi Firebase

Konfigurasi terdapat di `index.html` baris ~1520, dalam `<script type="module">`:

```js
const firebaseConfig = {
  apiKey: "AIzaSyC7bvUf9dXYd8uE0UVcu7lwEPo7pkSYTjc",
  authDomain: "selmasampling-2027.firebaseapp.com",
  projectId: "selmasampling-2027",
  storageBucket: "selmasampling-2027.firebasestorage.app",
  messagingSenderId: "988896827811",
  appId: "1:988896827811:web:4df8e51a48a33fc63b6216",
  measurementId: "G-XL5B4CCRGH"
};
```

> ⚠️ **Keamanan:** `apiKey` Firebase adalah *key publik web* (dibatasi oleh rules), bukan secret. Namun `measurementId` (GA) dan konfigurasi lain sebaiknya dirotasi jika pernah bocor. API key **tidak boleh** menggantikan rules — semua proteksi ada di `firestore.rules` & `storage.rules`.

SDK dimuat via ESM import dari `gstatic.com/firebasejs/13.5.1/`:
- `firebase-app`
- `firebase-analytics` (hanya diaktifkan bila `isSupported()`)
- `firebase-firestore`
- `firebase-storage`

---

## 2. Cloud Firestore — Koleksi `orders`

Setiap pesanan menjadi **satu dokumen** di koleksi top-level `orders/`. ID dokumen dihasilkan otomatis (`doc(collection(db, 'orders'))`).

### Skema Dokumen

| Field | Tipe | Sumber | Catatan |
|-------|------|--------|---------|
| `customerName` | string | `#customer-name` | Wajib, 1–80 karakter |
| `customerPhone` | string | `#customer-phone` | Wajib, 8–20 karakter (nomor WA) |
| `orderType` | string | `#order-type` | `dine-in` \| `takeaway` \| `delivery` |
| `tableNumber` | string | `#table-number` | Hanya jika `dine-in` |
| `deliveryAddress` | string | `#delivery-address` | Hanya jika `delivery` |
| `paymentMethod` | string | `#payment-method` | `cash` \| `bank-transfer` |
| `notes` | string | `#order-notes` | Opsional |
| `items` | array<object> | `cart` | 1–100 item, lihat di bawah |
| `total` | number | hitung client | Jumlah garis (IDR) |
| `status` | string | tetap | `'Menunggu konfirmasi admin'` |
| `createdAt` | Timestamp | `serverTimestamp()` | Waktu server |
| `source` | string | tetap | `'selma-web'` |
| `paymentProofUrl` | string (opsional) | Storage | URL download bukti transfer (hanya `bank-transfer` + ada file) |

### Struktur `items[]` (per baris)

```js
{
  name: "Margherita",          // dari .menu-item-desc data-item-name
  category: "Food",           // Food | Dessert & Pastry | Coffee | Non Coffee | Other | Seasonal
  subcategory: "Pizza",       // dari .subcategory-heading
  option: "Large",            // '' | Medium | Large | Ice | Hot
  unitPrice: 85000,           // rupiah (K×1000)
  quantity: 2,
  lineTotal: 170000
}
```

> Harga di-menu ditulis sebagai `55K`, `85K` (K = ×1000). Fungsi `parsePrice()` mengkonversi ke rupiah penuh sebelum disimpan.

### Penulisan & Alur

```js
const orderRef = doc(collection(db, 'orders'));      // buat ID
await setDoc(orderRef, order);                          // simpan dokumen
```

Jika `paymentMethod === 'bank-transfer'` dan ada file bukti:
```js
const proofRef = storageRef(storage, `payment-proofs/${orderRef.id}/${Date.now()}-${safeName}`);
await uploadBytes(proofRef, proofFile, { contentType: proofFile.type });
order.paymentProofUrl = await getDownloadURL(proofRef);
```

Setelah dokumen tersimpan, aplikasi membuka `wa.me/6281318675740?text=…` berisi ringkasan pesanan (admin membalas di WhatsApp). **Tidak ada notifikasi server-side / trigger otomatis ke admin** — konfirmasi sepenuhnya manual.

---

## 3. Cloud Storage — `payment-proofs/`

Struktur path:
```
selmasampling-2027.firebasestorage.app
└── payment-proofs/
    └── {orderId}/
        └── {timestamp}-{fileNameNormalized}
```

- `{fileNameNormalized}` = nama file dengan karakter non-`[a-zA-Z0-9._-]` diganti `_`.
- Maksimal **5 MB** per file (divalidasi di client sebelum submit).
- Hanya tipe `image/*` atau `application/pdf`.
- `paymentProofUrl` disimpan kembali ke dokumen `orders` yang bersangkutan.

---

## 4. Rules Firestore (`firestore.rules`)

Ditemukan di root folder. Harus di-apply manual ke Firebase Console (tidak dipakai otomatis oleh deploy statis).

```
match /orders/{orderId} {
  allow create: if  semua field wajib ada
                && customerName string 1–80
                && customerPhone string 8–20
                && orderType dalam [dine-in, takeaway, delivery]
                && paymentMethod dalam [cash, bank-transfer]
                && items list 1–100
                && total number ≥ 0
                && status == 'Menunggu konfirmasi admin'
                && source == 'selma-web'
  allow read, update, delete: if false;   // pengunjung tidak bisa baca/ubah/hapus
}
```

**Implikasi:**
- Anonim (tanpa auth) **boleh membuat** pesanan, selama valid.
- Anonim **tidak bisa** membaca/merinci/ubah/menghapus pesanan.
- Admin mengelola pesanan lewat Firebase Console (out-of-band), bukan lewat app publik.

> **Catatan gap:** Field `paymentProofUrl` tidak ada di daftar `hasAll()` — jadi field itu boleh ada atau tidak (tidak divalidasi), tidak menjadi pemblokir. Namun `total` memang di-require oleh `hasAll`, dan `items` divalidasi sebagai list — konsisten dengan skema di atas.

---

## 5. Rules Storage (`storage.rules`)

Ditemukan di root folder.

```
match /b/{bucket}/o {
  match /payment-proofs/{orderId}/{fileName} {
    allow create: if size < 5MB
                  && (contentType matches 'image/.*' || == 'application/pdf')
    allow read, update, delete: if false;
  }
}
```

**Implikasi:**
- Upload bukti transfer publik (anonim) dibatasi 5 MB & tipe gambar/PDF.
- File **baca publik** (dibutuhkan agar `paymentProofUrl` bisa dibuka). Ini trade-off keamanan: siapa pun dengan URL bisa melihat bukti transfer. Jika sensitif, pertimbangkan `allow read: if false` + akses admin-only.

---

## 6. Data Client-Side (Tanpa Server)

| Data | Lokasi | Persistensi |
|------|--------|-------------|
| `cart[]` | In-memory JS | Tidak (hilang saat reload) |
| Flag instalasi PWA | `localStorage['selma_pwa_installed_v2']` | Ya, per asalan/origin |
| Draft ulasan (V37) | In-memory `lastDraft` + clipboard | Tidak |
| Konfigurasi media | `SELMA_MEDIA_ASSETS` (hardcoded) | — |
| Daftar testimoni (V37) | `TESTI[]` (10 string, hardcoded) | — |

> **Catatan:** Keranjang **tidak di-persist**. Jika user me-reload, `cart` kosong. Jika diperlukan, simpan ke `localStorage` (di luar scope saat ini).

---

## 7. Data Statis / Hardcoded di `index.html`

Berbagai data tidak berasal dari database, melainkan ditulis langsung di HTML/JS:

| Data | Lokasi |
|------|--------|
| Menu lengkap (6 kategori, ratusan item, harga `K`) | `<main #menu-experience>` baris 968–1448 |
| 100 transaksi ticker | Di-generate runtime oleh `selma-v32-interactions` (nama acak dari 20 nama × menu asli) |
| Nomor WhatsApp admin | `const WA_NUMBER="6281318675740"` (baris 1523) & `const WA="6281318675740"` (baris 2425) |
| Koordinat & URL Maps | `SELMA={lat:-7.0981,lng:108.4899}`, `MAP_FINAL` (baris 2423) |
| URL Review Google | `REVIEW_URL` (baris 2424) |
| Ikon & media | URL ImageKit (hardcoded) |

> **Catatan redundansi:** Nomor WhatsApp & URL Maps muncul di beberapa tempat (module, v37, footer HTML statis). Jika admin ganti nomor, **semua** harus di-update. Pertimbangkan satu sumber kebenaran.

---

## 8. Keamanan & Rekomendasi

1. **Rules wajib di-apply.** Tanpa `firestore.rules`/`storage.rules` ter-apply, data terbuka. Apply via Firebase Console → Firestore → Rules.
2. **Bukti transfer publik.** `storage.rules` mengizinkan `read` publik. Untuk data keuangan, pertimbangkan pembatasan read ke admin (perlu auth/admin SDK).
3. **Validasi ganda.** Client memvalidasi ukuran/tipe bukti, tetapi sumber kebenaran ada di rules Storage — jangan andalkan client saja.
4. **Rotasikan kredensial** jika konfigurasi pernah terekspos.
5. **Persist keranjang** (opsional) ke `localStorage` bila UX diinginkan.
6. **Webhook/trigger (opsional).** Saat ini konfirmasi admin 100% manual via WA. Bisa ditambahkan Cloud Function untuk notifikasi otomatis.

---

## 9. Alur Lengkap Penulisan Data

```
[User submit form]
   │
   ├─ validasi form (HTML required + JS)
   ├─ jika transfer + ada file:
   │     └─ uploadBytes → Storage payment-proofs/{id}/{ts}-{name}
   │           └─ getDownloadURL → order.paymentProofUrl
   │
   ├─ setDoc(orderRef, order) → Firestore orders/{id}
   │     (divalidasi firestore.rules)
   │
   ├─ putar suara sukses
   │
   └─ buka wa.me?text=<detail>  → admin balas manual
         └─ bersihkan cart, reset form, tutup modal
```
