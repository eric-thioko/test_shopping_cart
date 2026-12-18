# Shopping Cart Demo (精品商店)

A single-file product listing page with a slide-in shopping cart, built with plain HTML, CSS and JavaScript (no framework, no build step). The UI text is in Traditional Chinese (`zh-TW`) and prices are in NT$.

The code deliberately contains marked problems (`問題1`–`問題16` comments), so it works as a **code review / refactoring exercise**.

- 📋 Full analysis (Indonesian): [ANALISIS.md](../docs/analysis/ANALISIS.md)
- 📊 Diagrams: [VISUALISASI.md](../docs/analysis/VISUALISASI.md)

---

## Features

| Feature | Status |
|---|---|
| Product grid (8 mock products, simulated 1.5 s API load) | ✅ Works |
| Add to cart, cart count badge | ✅ Works |
| Slide-in cart sidebar with quantity `+` / `−` and total | ⚠️ Works, but `+`/`−` closes the sidebar (bug B1) |
| Checkout (simulated 2 s request + `alert`) | ⚠️ No loading state, double-submit possible (bug B2) |
| Close cart by clicking outside | ✅ Works |
| Product search | ❌ Function exists but there is no search input |
| Remove item from cart | ❌ Function exists but there is no remove button |

## Getting Started

No dependencies are required.

```bash
# Option 1: open directly
open index.html

# Option 2: serve locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project Structure

```
legacy/
├── index.html      # Markup, styles (<style>) and logic (<script>) in one file
└── README.md       # This file

docs/analysis/
├── ANALISIS.md     # Detailed code analysis (Indonesian)
└── VISUALISASI.md  # Mermaid diagrams of architecture, flows and findings
```

> This page is **frozen** as the reference implementation. Active development happens in [`my-app/`](../my-app/) (React rewrite). See the [root README](../README.md).

## How It Works

**State** (global variables):

| Variable | Type | Purpose |
|---|---|---|
| `products` | `Array<{id, name, price, image}>` | Product catalogue |
| `cart` | `Array<{product, quantity}>` | Cart line items |
| `isLoading` | `boolean` | Set during load, never read |

**Main functions:**

| Function | Responsibility |
|---|---|
| `loadProducts()` | Simulates an API call, fills `products`, calls `renderProducts()` |
| `renderProducts()` | Rebuilds the product grid |
| `addToCart(id)` | Adds a product or increments its quantity |
| `updateQuantity(id, ±1)` | Changes quantity; removes the line at 0 |
| `updateCartDisplay()` | Recomputes count and total, re-renders the cart via `innerHTML` |
| `toggleCart()` | Opens or closes the sidebar |
| `checkout()` | Simulated checkout, then clears the cart |

## Known Issues

The 16 marked problems were reviewed, and 9 more were found that the comments miss. Highlights:

| ID | Severity | Issue |
|---|---|---|
| B1 | 🔴 High | Clicking `+`/`−` in the cart **closes the sidebar**. `innerHTML` re-render detaches the clicked button, so the outside-click handler misfires. *Verified with jsdom.* |
| B2 | 🔴 High | Checkout can be submitted twice. `toggleCart()` after the timeout can **re-open** a closed cart. |
| B3 | 🔴 High | **XSS**: product names are injected via `innerHTML`. *Verified with jsdom.* |
| B4 | 🟠 Medium | Fixed `1200px` container causes horizontal scroll at 769–1199 px. The `400px` sidebar is wider than most phones. |
| B5–B9 | 🟡 Low | Broken image placeholder, dead code, no thousands separators, accessibility gaps, cart not persisted. |

See [ANALISIS.md](../docs/analysis/ANALISIS.md) for line references, fixes and the verdict on each `問題` comment.

## Roadmap

- [ ] Fix outside-click detection (`sidebar.contains(e.target)` / `isConnected`)
- [ ] Disable the checkout button while processing; close the cart explicitly instead of toggling
- [ ] Replace string-built `innerHTML` with `textContent` / `createElement`
- [ ] Fluid layout: `max-width: 1200px`, `width: min(400px, 100vw)` for the sidebar, extra breakpoints
- [ ] Wrap the script in a module or IIFE, use event delegation instead of inline `onclick`
- [ ] Add a search input (debounced) and a remove-item button, or delete the dead code
- [ ] Persist the cart in `localStorage`
- [ ] Accessibility: `<button>` for the cart icon, `aria-label`, `aria-live`, `Esc` to close

## Tech

HTML5 · CSS3 (Grid, Flexbox) · Vanilla JavaScript (ES5 style)
