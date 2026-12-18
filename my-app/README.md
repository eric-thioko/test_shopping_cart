# 精品商店 — React Shopping Cart

React 19 + TypeScript rewrite of the legacy single-file shop ([`../legacy/index.html`](../legacy/index.html)). It fixes the defects found in the [analysis](../docs/analysis/ANALISIS.md) and adds five features. Requirements: [SPEC.md](../SPEC.md).

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build → dist/
npm run lint
npm run preview   # serve dist/
```

## Features

| # | Feature | How |
|---|---|---|
| F1 | Confirmation dialog before **checkout** and **removing** an item | Native `<dialog>` via the promise-based `useConfirm()`. Checkout keeps the dialog open in a busy state until the order settles, so a double submit is impossible |
| F2 | **Toast** when an item is added | `useToast().notify()`: `aria-live` region, auto-dismiss 3 s, max 3 visible |
| F3 | **Total quantity** of the cart | `useCartTotals()` derives the quantity sum and subtotal from the store. Shown on the header badge and the cart footer |
| F4 | **Search box** | `useProductSearch()` + `useDeferredValue`. Case-insensitive, result count, empty state, `Esc` clears |
| F5 | **Quantity can change by multiples** | +/− can be pressed repeatedly (the legacy bug closed the cart after one press), the number can be typed directly (1–99), invalid input reverts |

## Architecture

```
src/
├── main.tsx                  # providers: Toast → Confirm → App
├── App.tsx                   # layout: Header + Catalog + CartDrawer
├── index.css                 # design tokens, reset, utilities
├── types.ts · strings.ts     # domain types · all UI copy (zh-TW)
├── lib/                      # pure helpers: formatPrice, filterProducts, clamp/parseQuantity
├── api/                      # mock backend: fetchProducts, submitOrder (abortable delay)
├── hooks/useModalDialog.ts   # React state ↔ native <dialog>
├── components/
│   ├── Button, Header
│   ├── toast/                # ToastProvider, Toaster, useToast
│   └── confirm/              # ConfirmProvider, ConfirmDialog, useConfirm
└── features/
    ├── catalog/              # Catalog, SearchBox, ProductGrid, ProductCard, useProducts, useProductSearch
    ├── cart/                 # cartStore (Zustand), CartButton, CartDrawer, CartLineItem,
    │                         #   QuantityInput, CartSummary, useCartTotals, useAddToCart
    └── checkout/             # useCheckout
```

### State management: Zustand

[`features/cart/cartStore.ts`](src/features/cart/cartStore.ts) is the single source of truth for the cart:

- **State:** `lines` (product + quantity) and `isOpen` (drawer).
- **Actions:** `add`, `setQuantity`, `remove`, `clear`, `open`, `close`. Business rules live here: merging duplicates and clamping to 1–99.
- **Persistence:** `persist` middleware stores only `lines` under a versioned key. Data loaded from `localStorage` is validated (`sanitizeLines`), so corrupt data cannot break the app.
- **Selectors:** components subscribe to the smallest slice (`useCartStore((s) => s.lines)`), which avoids needless re-renders.

Totals are **derived**, never stored ([`cartTotals.ts`](src/features/cart/cartTotals.ts)), so they cannot drift.

Toasts and confirm dialogs are app-wide *services*, not data. They use React Context with a small hook API.

### Custom hooks

| Hook | Responsibility |
|---|---|
| `useProducts` | Fetch the catalogue: loading / error / retry, abort on unmount |
| `useProductSearch` | Query state + deferred filtering |
| `useCartTotals` | Derived `totalQuantity` and `subtotal` |
| `useAddToCart` | Add to the store + success toast |
| `useCheckout` | Confirm → submit (busy) → clear, close, toast; inline error on failure |
| `useConfirm` | `await confirm({...})` → `boolean` |
| `useToast` | `notify(message, { tone })` |
| `useModalDialog` | Sync `open` with `showModal()`/`close()`, backdrop-click handling |

### Styling

- **Tokens** (colour, spacing, type, radius, shadow, motion) are defined once in `index.css`, with a dark-mode override and `prefers-reduced-motion`.
- There is **one CSS Module per component**, giving scoped class names and flat selectors. Native CSS nesting and logical properties are used throughout.
- The layout is **fluid**: grid `repeat(auto-fill, minmax(min(100%, 220px), 1fr))`, container `max-width: 1200px`, drawer `min(420px, 100vw)`. The page doesn't scroll horizontally at any width.
- Modern CSS: `@starting-style` drawer animation, `:has(dialog:modal)` scroll lock, `clamp()` typography.

## Legacy problems fixed

| Legacy problem | Fix |
|---|---|
| B1 · +/− closed the cart | The drawer is a modal `<dialog>`; only backdrop clicks close it. React reconciles instead of `innerHTML` |
| B2 · Double checkout, cart re-opening | The busy confirm dialog disables Confirm and ignores Esc/backdrop. The drawer closes explicitly instead of toggling |
| B3 · XSS via `innerHTML` | All text rendered through React (auto-escaped) |
| B4, #1–#4 · Fixed width, broken mobile | Fluid grid and container, drawer capped at the viewport |
| B5, #5 · Overlapping placeholder, deep selectors | Emoji tile, CSS Modules |
| B6 · Dead code (search, remove) | Both are now real features |
| B7 · `NT$ 8999` | `Intl.NumberFormat` → `NT$ 8,999` |
| B8 · Accessibility | Real buttons, labels, `aria-live`, focus management, visible focus ring |
| B9 · Cart lost on reload | Zustand `persist` |
| #6, #13 · Globals, inline `onclick` | Modules, hooks, React event handlers |
| #7, #12, #15 · No loading/error states | Skeleton, error + retry, busy checkout, inline checkout error |
| #14 · Useless `resize` listener | Removed |

## Notes

- Products and checkout are mocked in `src/api/` (1.5 s and 2 s latency). Replace those functions with `fetch` calls to connect a backend.
- UI copy is Traditional Chinese, centralised in `src/strings.ts`.
- Automated tests are deferred (see [tasks/todo.md](../tasks/todo.md)). Vitest + Testing Library are already installed.
