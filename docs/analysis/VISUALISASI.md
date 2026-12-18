# Visualisasi — `index.html`

> Diagram memakai **Mermaid** dan langsung tampil di GitHub, GitLab, dan VS Code (dengan ekstensi *Markdown Preview Mermaid Support*).
> Detail analisis: [ANALISIS.md](ANALISIS.md) · Ringkasan proyek: [README.md](../../legacy/README.md)

---

## 1. Struktur Halaman (DOM)

```mermaid
flowchart TB
    body["&lt;body&gt;"]
    body --> container[".container (lebar tetap 1200px)"]
    body --> sidebar["#cartSidebar .cart-sidebar (fixed, 400px)"]

    container --> header[".header"]
    header --> h1["h1 精品商店"]
    header --> icon[".cart-icon (div + onclick)"]
    icon --> badge["#cartCount"]
    container --> loading["#loading"]
    container --> grid["#productsGrid (grid 4 kolom)"]
    grid --> card["8x .product-card"]
    card --> addBtn["button.add-to-cart-btn (onclick)"]

    sidebar --> cheader[".cart-header + tombol ×"]
    sidebar --> items["#cartItems (render ulang via innerHTML)"]
    items --> qty["tombol + / − (onclick)"]
    sidebar --> total[".cart-total → #totalPrice + tombol 結帳"]

    classDef risk fill:#ffe0e0,stroke:#d33,color:#000
    class items,qty,icon risk
```

---

## 2. Arsitektur State & Fungsi

```mermaid
flowchart LR
    subgraph Global["🌐 Variabel global (masalah #6)"]
        P[(products)]
        C[(cart)]
        L[(isLoading — tidak pernah dibaca)]
    end

    load[loadProducts] -->|setTimeout 1.5s| P
    load --> rp[renderProducts]
    P --> rp
    rp --> GRID[#productsGrid]

    GRID -. onclick .-> add[addToCart]
    add --> C
    add --> ucd[updateCartDisplay]

    uq[updateQuantity] --> C
    uq --> ucd
    ucd -->|innerHTML| ITEMS[#cartItems]
    ITEMS -. onclick .-> uq

    co[checkout] -->|setTimeout 2s| C
    co --> toggle[toggleCart]

    sp[searchProducts]:::dead --> rfp[renderFilteredProducts]:::dead
    rm[removeFromCart]:::dead

    classDef dead fill:#eee,stroke:#999,stroke-dasharray:4 3,color:#777
```

*Kotak abu-abu putus-putus = kode mati (tidak pernah dipanggil).*

---

## 3. Alur Memuat Produk

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant W as window
    participant JS as Script
    participant DOM

    U->>W: Buka halaman
    W->>JS: event load
    JS->>DOM: #loading tampil
    Note over JS: setTimeout 1500ms<br/>(tanpa try/catch — #7, #15)
    JS->>JS: products = [8 item]
    JS->>DOM: renderProducts() → innerHTML per kartu
    JS->>DOM: #loading disembunyikan
```

---

## 4. Alur Tambah ke Keranjang

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant B as Tombol 加入購物車
    participant JS as addToCart()
    participant UI as updateCartDisplay()

    U->>B: klik
    B->>JS: addToCart(id)
    JS->>JS: cari produk (loop)
    alt sudah ada di cart
        JS->>JS: quantity += 1
    else belum ada
        JS->>JS: cart.push({product, quantity: 1})
    end
    JS->>UI: render ulang
    UI-->>U: badge & total berubah
    Note over U,UI: Tidak ada toast/umpan balik (#10)
```

---

## 5. 🔴 Bug B1 — Tombol `+` / `−` Menutup Sidebar

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant Btn as Tombol "+"
    participant Items as #cartItems
    participant Doc as document (listener klik)
    participant SB as #cartSidebar

    U->>Btn: klik "+"
    Btn->>Items: updateQuantity → updateCartDisplay
    Items->>Items: innerHTML = "..." (tombol lama DIHAPUS dari DOM)
    Btn-->>Doc: event bubble (target = tombol yang sudah terlepas)
    Doc->>Doc: e.target.closest('.cart-sidebar') → null ❌
    Doc->>SB: classList.remove('open')
    SB-->>U: Sidebar tertutup tiba-tiba
```

**Perbaikan:** abaikan target yang `!e.target.isConnected` atau gunakan `sidebar.contains(e.target)` sebelum render ulang.

---

## 6. State Sidebar Keranjang (termasuk Bug B2)

```mermaid
stateDiagram-v2
    [*] --> Tertutup
    Tertutup --> Terbuka: klik ikon 🛒 (toggle)
    Terbuka --> Tertutup: klik ×
    Terbuka --> Tertutup: klik di luar
    Terbuka --> Tertutup: klik + / − (BUG B1)
    Terbuka --> Memproses: klik 結帳
    Memproses --> Memproses: klik 結帳 lagi (BUG B2 — tidak di-disable)
    Memproses --> Tertutup: 2 dtk → alert → toggleCart()
    Memproses --> TerbukaLagi: pengguna menutup saat menunggu → toggleCart() membuka lagi (BUG B2)
    TerbukaLagi --> Tertutup
```

---

## 7. Perilaku Responsif per Lebar Layar

```mermaid
flowchart LR
    A["≤ 399px<br/>HP kecil"] --> A1["Grid 2 kolom ✅<br/>Sidebar 400px > layar ❌"]
    B["400–768px<br/>HP / tablet kecil"] --> B1["Grid 2 kolom ✅<br/>container 100% ✅"]
    C["769–1199px<br/>Tablet / laptop kecil"] --> C1["container 1200px<br/>scroll horizontal ❌"]
    D["≥ 1200px<br/>Desktop"] --> D1["Grid 4 kolom ✅"]

    style A1 fill:#ffe0e0,stroke:#d33,color:#000
    style C1 fill:#ffe0e0,stroke:#d33,color:#000
    style B1 fill:#e0ffe0,stroke:#3a3,color:#000
    style D1 fill:#e0ffe0,stroke:#3a3,color:#000
```

---

## 8. Distribusi Temuan (25 total)

```mermaid
pie showData
    title Temuan per kategori
    "Responsif / CSS" : 7
    "Arsitektur & kualitas kode" : 6
    "UX & aksesibilitas" : 4
    "Penanganan error & state" : 3
    "Bug fungsional" : 2
    "Performa" : 2
    "Keamanan (XSS)" : 1
```

| Kategori | Item |
|---|---|
| Responsif / CSS | #1, #2, #3, #4, #5, B4, B5 |
| Arsitektur & kualitas kode | #6, #8, #11, #13, #16, B6 |
| UX & aksesibilitas | #10, B7, B8, B9 |
| Penanganan error & state | #7, #12, #15 |
| Bug fungsional | B1, B2 |
| Performa | #9, #14 |
| Keamanan | B3 |

---

## 9. Validasi 16 Komentar `問題`

```mermaid
pie showData
    title Akurasi komentar 問題1–16
    "✅ Benar" : 9
    "⚠️ Sebagian benar" : 6
    "❌ Kurang relevan" : 1
```

---

## 10. Matriks Prioritas (Dampak vs Usaha)

```mermaid
quadrantChart
    title Prioritas perbaikan
    x-axis Usaha rendah --> Usaha tinggi
    y-axis Dampak rendah --> Dampak tinggi
    quadrant-1 Rencanakan
    quadrant-2 Kerjakan segera
    quadrant-3 Kalau sempat
    quadrant-4 Pertimbangkan ulang
    B1 sidebar menutup: [0.15, 0.92]
    B2 checkout dobel: [0.2, 0.8]
    B3 XSS: [0.3, 0.88]
    B4 responsif: [0.3, 0.72]
    Error handling: [0.4, 0.6]
    Aksesibilitas: [0.55, 0.55]
    Modul + delegation: [0.7, 0.5]
    localStorage: [0.25, 0.35]
    Format harga: [0.08, 0.25]
    Hapus dead code: [0.1, 0.18]
    Resize listener: [0.05, 0.08]
```

---

## 11. Roadmap Perbaikan

```mermaid
flowchart LR
    P0["P0 — Segera<br/>B1 · B2 · B3"] --> P1["P1<br/>Responsif #1 #4 B4<br/>Error handling #7 #12 #15"]
    P1 --> P2["P2 — Refactor<br/>Modul #6 · Delegation #13<br/>Satu fungsi render #8 #11 · B6"]
    P2 --> P3["P3 — Penyempurnaan<br/>Toast #10 · Gambar B5 · Harga B7<br/>A11y B8 · localStorage B9"]

    style P0 fill:#ffd6d6,stroke:#d33,color:#000
    style P1 fill:#ffe9c7,stroke:#e90,color:#000
    style P2 fill:#fff6c2,stroke:#cb0,color:#000
    style P3 fill:#dff2df,stroke:#3a3,color:#000
```
