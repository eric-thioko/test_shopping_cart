# Analisis Kode — `index.html` (Halaman Toko & Keranjang Belanja)

> Bahasa: Indonesia · Versi bahasa Inggris ringkas ada di [README.md](../../legacy/README.md) · Diagram ada di [VISUALISASI.md](VISUALISASI.md)

## 1. Ringkasan

`index.html` adalah halaman toko satu file (HTML + CSS + JavaScript murni, tanpa framework) dengan teks antarmuka berbahasa Mandarin Tradisional (`zh-TW`). Fiturnya:

- Menampilkan 8 produk dummy (dimuat dengan simulasi API `setTimeout` 1,5 detik).
- Tombol **加入購物車** ("Tambah ke keranjang") per produk.
- Sidebar keranjang yang bisa dibuka/ditutup, dengan tombol jumlah `+` / `−` dan total harga.
- Simulasi checkout (`setTimeout` 2 detik + `alert`).

Di dalam kodenya sudah ada **16 komentar `問題` ("Masalah")** yang menandai kelemahan secara sengaja, jadi file ini kemungkinan bahan latihan *code review*. Analisis ini **memeriksa ke-16 klaim tersebut** dan menambahkan **9 temuan baru** yang tidak ditandai, termasuk 2 bug fungsional dan 1 celah keamanan.

| Kategori | Jumlah |
|---|---|
| Ditandai di kode (`問題1`–`問題16`) | 16 |
| Temuan baru (tidak ditandai) | 9 |
| **Total** | **25** |

---

## 2. Temuan Baru (Tidak Ditandai di Kode)

### 🔴 B1 — Tombol `+` / `−` di keranjang malah menutup sidebar *(terverifikasi)*
**Lokasi:** [index.html:515-530](../../legacy/index.html#L515-L530) dan [index.html:477](../../legacy/index.html#L477)

Urutan kejadiannya:
1. `onclick` tombol memanggil `updateQuantity()` → `updateCartDisplay()`.
2. `cartItems.innerHTML = ...` mengganti seluruh isi keranjang, sehingga tombol yang baru diklik **terlepas dari DOM**.
3. Event lalu *bubble* ke listener `document`. `e.target.closest('.cart-sidebar')` bernilai `null` karena tombol itu sudah tidak punya induk `.cart-sidebar`.
4. Kode menganggap klik terjadi "di luar sidebar" dan **menutup keranjang**.

Akibatnya, setiap kali jumlah barang diubah, keranjang langsung tertutup.

**Bukti (diuji dengan jsdom):**
```
sidebar open after icon click: true
sidebar open after "+" click: false   ← seharusnya true
```

**Perbaikan:** Cek klik di luar dengan `sidebar.contains(e.target) || !e.target.isConnected`, atau pakai `e.composedPath()`. Cara yang lebih baik adalah memakai *event delegation* pada `#cartItems` lalu memanggil `e.stopPropagation()`.

### 🔴 B2 — Checkout bisa dobel & sidebar bisa terbuka sendiri
**Lokasi:** [index.html:487-500](../../legacy/index.html#L487-L500)

- Tombol checkout tidak dinonaktifkan saat proses berjalan. Klik 2× menghasilkan 2 `setTimeout`, 2 `alert` "berhasil", dan 2× `toggleCart()`, sehingga sidebar tertutup lalu terbuka lagi.
- `toggleCart()` hanya membalik status (*toggle*). Kalau pengguna menutup keranjang selama jeda 2 detik, `toggleCart()` justru **membukanya kembali**.

**Perbaikan:** Set `btn.disabled = true` dan tampilkan status "Memproses…". Untuk menutup, pakai `sidebar.classList.remove('open')`, bukan toggle.

### 🔴 B3 — Celah XSS lewat `innerHTML` *(terverifikasi)*
**Lokasi:** [index.html:343-347](../../legacy/index.html#L343-L347), [index.html:373-377](../../legacy/index.html#L373-L377), [index.html:467](../../legacy/index.html#L467)

`product.name` disisipkan langsung ke `innerHTML`. Saat ini datanya masih statis, tetapi begitu data diambil dari API sungguhan, nama seperti `<img src=x onerror=...>` akan **dieksekusi**. Uji jsdom memastikan elemen `<img>` hasil injeksi benar-benar muncul di DOM.

**Perbaikan:** Gunakan `textContent` / `createElement`, atau *escape* HTML sebelum menyisipkannya.

### 🟠 B4 — Rentang layar 769–1199 px muncul scroll horizontal; sidebar lebih lebar dari layar HP
**Lokasi:** [index.html:20-25](../../legacy/index.html#L20-L25), [index.html:127-139](../../legacy/index.html#L127-L139)

- `.container { width: 1200px }` baru diubah di bawah 768 px. Akibatnya tablet dan laptop kecil (misalnya 1024 px) mendapat scroll horizontal.
- `.cart-sidebar { width: 400px }` tidak pernah diubah. Di HP selebar 360–390 px, sidebar melebihi lebar layar.

**Perbaikan:** `max-width: 1200px; width: 100%` untuk container, dan `width: min(400px, 100vw)` untuk sidebar.

### 🟡 B5 — Placeholder gambar bertumpuk & terpotong
**Lokasi:** [index.html:265-269](../../legacy/index.html#L265-L269), [index.html:344](../../legacy/index.html#L344)

- Teks `圖片載入中...` ("gambar dimuat…") **tidak pernah diganti**, karena field `image` tidak dipakai sama sekali.
- Teks itu menumpuk dengan background SVG bertuliskan `圖片`.
- Elemen `<text>` di SVG tidak punya `x="50"`, padahal memakai `text-anchor="middle"`. Akibatnya teks berpusat di x=0 dan **separuhnya terpotong**.

### 🟡 B6 — Kode mati (*dead code*)
- `searchProducts()` / `renderFilteredProducts()` ([index.html:354-381](../../legacy/index.html#L354-L381)) tidak pernah dipanggil karena tidak ada input pencarian. Isinya juga duplikat dari `renderProducts()`.
- `removeFromCart()` ([index.html:417-425](../../legacy/index.html#L417-L425)) tidak dipakai karena tidak ada tombol hapus.
- `isLoading` ([index.html:308](../../legacy/index.html#L308)) di-set tetapi tidak pernah dibaca.

### 🟡 B7 — Format harga tanpa pemisah ribuan
[index.html:346](../../legacy/index.html#L346), [index.html:455](../../legacy/index.html#L455). Harga tampil `NT$ 8999`, bukan `NT$ 8,999`. Gunakan `price.toLocaleString('zh-TW')` atau `Intl.NumberFormat`.

### 🟡 B8 — Aksesibilitas
- Ikon keranjang ([index.html:276](../../legacy/index.html#L276)) adalah `<div onclick>`, sehingga **tidak bisa diakses lewat keyboard** (tidak ada fokus, Enter/Space tidak berfungsi).
- Tombol tutup `×` ([index.html:293](../../legacy/index.html#L293)) tidak punya `aria-label`.
- Perubahan jumlah item tidak diumumkan ke pembaca layar (tidak ada `aria-live`).
- Sidebar tidak bisa ditutup dengan tombol `Esc` dan tidak ada *focus trap*.

### 🟡 B9 — Keranjang hilang saat halaman di-refresh
`cart` hanya tersimpan di memori ([index.html:307](../../legacy/index.html#L307)). Simpan ke `localStorage` agar keranjang tetap ada setelah refresh.

---

## 3. Validasi 16 Masalah yang Ditandai di Kode

Legenda status: ✅ Benar · ⚠️ Sebagian benar / kurang tepat sasaran · ❌ Kurang relevan

| # | Komentar asli (diterjemahkan) | Status | Catatan |
|---|---|---|---|
| 1 | Lebar tetap, desain responsif buruk | ✅ | Penyebab scroll horizontal di 769–1199 px (lihat B4). |
| 2 | Posisi ikon keranjang bermasalah di layar kecil | ⚠️ | `float: right` bisa turun ke baris bawah saat judul memanjang. Lebih baik header memakai `display: flex`. |
| 3 | Grid produk rusak di HP | ⚠️ | Media query sudah membuat 2 kolom di ≤768 px. Masalah sebenarnya ada di rentang tablet (B4) dan tinggi gambar 200 px yang tidak berubah. |
| 4 | Kurang media query untuk HP | ✅ | Hanya 1 breakpoint, dan sidebar tidak ditangani. |
| 5 | Selektor CSS terlalu bersarang | ✅ | Spesifisitas tinggi dan menimbulkan teks bertumpuk (B5). |
| 6 | Polusi variabel global, tanpa modul | ✅ | Ditambah, semua fungsi harus global karena dipanggil dari `onclick` inline. |
| 7 | Pemanggilan API tanpa penanganan error | ✅ | Tidak ada `try/catch` dan tidak ada UI untuk kondisi gagal. |
| 8 | Manipulasi DOM tidak efisien | ⚠️ | `getElementById` itu murah. Masalah sebenarnya adalah render ulang penuh dan kode render yang diduplikasi (B6). |
| 9 | Pencarian tanpa throttle/debounce | ⚠️ | Benar secara konsep, tetapi fungsinya **tidak pernah dipanggil** (B6). |
| 10 | Tidak ada umpan balik saat tambah ke keranjang | ✅ | Perlu *toast* atau animasi pada badge. |
| 11 | Query & operasi DOM berulang | ⚠️ | Dampak terbesarnya: `innerHTML` ulang memicu **bug B1**. |
| 12 | Tidak ada status loading/error saat checkout | ✅ | Ditambah risiko klik ganda (B2). |
| 13 | Tidak ada event delegation | ✅ | Semua tombol memakai `onclick` inline. |
| 14 | Event `resize` tanpa debounce | ⚠️ | Listener-nya hanya `console.log`, jadi cukup **dihapus**. |
| 15 | Tidak ada penanganan error saat load | ✅ | Sama dengan #7. |
| 16 | Event listener tidak dibersihkan | ❌ | Pada halaman statis, listener di `document` tidak perlu dibersihkan. Masalah sebenarnya ada di **logika** listener tersebut (B1). |

---

## 4. Prioritas Perbaikan

| Prioritas | Item | Alasan |
|---|---|---|
| **P0 (segera)** | B1, B2, B3 | Bug yang dirasakan pengguna langsung dan celah keamanan. |
| **P1** | #1, #4, B4, #7/#15, #12 | Tampilan rusak di tablet/HP, tidak ada penanganan error. |
| **P2** | #6, #13, #8/#11, B6 | Refactor: modul, event delegation, satu fungsi render. |
| **P3** | #10, B5, B7, B8, B9, #5, #14 | Penyempurnaan UX, aksesibilitas, dan kebersihan kode. |

### Sketsa arah refactor
```js
(() => {
  const state = { products: [], cart: new Map() };          // tidak ada global
  const $ = { grid: byId('productsGrid'), sidebar: byId('cartSidebar'), ... }; // cache DOM sekali

  $.grid.addEventListener('click', e => {                   // event delegation
    const btn = e.target.closest('[data-add]');
    if (btn) addToCart(+btn.dataset.add);
  });

  document.addEventListener('click', e => {                 // perbaikan B1
    if (!$.sidebar.classList.contains('open')) return;
    if (!e.target.isConnected || $.sidebar.contains(e.target)
        || e.target.closest('.cart-icon')) return;
    closeCart();
  });

  function renderCard(p) {                                  // perbaikan B3
    const el = document.createElement('div');
    el.className = 'product-card';
    const title = document.createElement('div');
    title.className = 'product-title';
    title.textContent = p.name;                             // aman dari XSS
    el.append(title /* , harga, tombol [data-add] ... */);
    return el;
  }
})();
```

---

## 5. Metode Analisis
- Membaca seluruh 533 baris `index.html` (CSS + JS).
- Memverifikasi B1 dan B3 dengan menjalankan halaman di **jsdom** (Node v24): klik tombol `+` di sidebar dan menyuntikkan nama produk berisi HTML.
- B2, B4–B9 diperoleh dari pembacaan kode dan belum diuji di browser sungguhan.
