# Spec: Shopping Cart — React Rewrite & Cart Features

| | |
|---|---|
| **Status** | v2 approved and implemented (2026-12-18). Automated tests deferred, see [todo](tasks/todo.md#deferred-tests) |
| **Source of truth for** | `my-app/` (React app), documentation layout |
| **Related** | [Implementation plan](tasks/plan.md) · [Task list](tasks/todo.md) · [Legacy analysis (ID)](docs/analysis/ANALISIS.md) · [Changelog](CHANGELOG.md) |

---

## 1. Objective

Rewrite the legacy single-file shop ([`legacy/index.html`](legacy/index.html)) as a React + TypeScript app in [`my-app/`](my-app/). The rewrite fixes the defects found in the analysis (B1–B9 and the 16 `問題` comments) and adds five features (F1–F5).

The work is graded against the evaluation criteria in [§2](#2-evaluation-criteria-mapping). Every architectural choice in this spec traces back to one of them.

**User:** a shopper browsing a small electronics catalogue (8 products, prices in NT$) on desktop or mobile.

**Success looks like:** the shopper can find a product, add it, adjust quantities freely, and check out. Each step gives clear feedback. Nothing destructive happens without confirmation. A reviewer opening `my-app/src` sees clearly separated components, custom hooks and a dedicated state store.

### Capability map

| ID | Capability | Depends on |
|---|---|---|
| `catalog` | Load and display products, loading and error states | — |
| `search` | Filter the catalogue by name (**F4**) | `catalog` |
| `cart` | Cart store, quantities, totals, persistence (**F3**, **F5**) | `catalog` |
| `notify` | Toast notifications (**F2**) | — |
| `confirm` | Confirmation dialogs (**F1**) | — |
| `checkout` | Checkout flow | `cart`, `confirm`, `notify` |

Build order: `catalog` → `cart` → `notify`, `confirm` → `checkout`, `search`

---

## 2. Evaluation Criteria Mapping

### 2.1 Code Structure (60%)

| Criterion | How this spec meets it | Where |
|---|---|---|
| Framework used | React 19 + TypeScript, Vite 8 | `my-app/` |
| Component separation / design | One responsibility per component: `Header`, `CartButton`, `SearchBox`, `ProductGrid`, `ProductCard`, `CartDrawer`, `CartLineItem`, `QuantityInput`, `CartSummary`, `ConfirmDialog`, `Toaster`. Feature folders (`catalog`, `cart`, `checkout`) plus shared `components/` | §6 |
| Modern frontend features (hooks) | `useState`, `useEffect`, `useRef`, `useId`, `useDeferredValue`, `useTransition`, `useSyncExternalStore` (via Zustand), Context for toasts | §3 |
| Clear, readable structure | Typed domain model (`types.ts`), pure helpers in `lib/`, mock API in `api/`, all UI copy in `strings.ts`, no file > ~150 lines | §6, §7 |
| **State management tool (3 pts)** | **Zustand** cart store with `persist` middleware (localStorage) and memo-safe selectors. Business rules (merge, clamp 1–99, remove, clear) live in store actions | `features/cart/cartStore.ts` |
| Custom hooks | `useProducts` (fetch + loading/error/retry), `useProductSearch` (deferred filtering), `useCartTotals` (derived quantity & subtotal), `useToast` (notification API), `useConfirm` (promise-based dialog), `useCheckout` (async flow + busy/error state) | §5 |
| CSS organisation | Design tokens as CSS custom properties in `index.css`, a CSS Module per component (scoped classes, no deep selectors), native CSS nesting, mobile-first media queries, `prefers-reduced-motion` | §6, R5 |

### 2.2 Problem Solving & Optimization (30%)

Every legacy defect is mapped to a requirement in [§4 R](#r--rewrite-requirements-parity--legacy-fixes).

| Area (criteria wording) | Legacy problems fixed |
|---|---|
| CSS / layout: incorrect or incomplete styles | Fixed 1200 px width, missing breakpoints, sidebar wider than phones, overlapping and clipped image placeholder, deep selectors (#1–#5, B4, B5) |
| JS: incomplete implementation / poor optimization | Unused search, missing remove button, no loading or error states, no debounce, full `innerHTML` re-renders, useless `resize` listener (#7–#9, #11, #12, #14, #15, B6) |
| JS: incorrect data handling | +/− closes the cart (B1), double checkout and cart re-opening (B2), XSS via `innerHTML` (B3), no thousands separator (B7), cart lost on reload (B9) |
| Readability & structure | Globals, inline `onclick`, duplicated render code (#6, #13, #16, B6) |

### 2.3 AI Usage (10%)

- **A1** `docs/AI_USAGE.md` records how AI was used: the prompts (in order), what each produced, what was verified, and what was corrected by hand.
- **A2** Every AI-claimed bug is backed by evidence: a jsdom reproduction (as done for B1/B3) or a failing test written before the fix.
- **A3** The spec → plan → todo → implement workflow itself is documented as the prompting technique (structured, staged prompts with review gates).
- **A4** `CHANGELOG.md` and the AI usage log are kept in step, so a reviewer can trace each change to the prompt that caused it.

---

## 3. Tech Stack

| Layer | Choice |
|---|---|
| UI | React 19 (function components and hooks) |
| Language | TypeScript 6 (strict settings from the Vite template) |
| State | **Zustand 5** (`create` + `persist` middleware) for the cart. Context only for the toast service |
| Build / dev | Vite 8 + `@vitejs/plugin-react` |
| Styling | CSS Modules + global design tokens (CSS custom properties), native CSS nesting |
| Platform APIs | `<dialog>` (`showModal`), `Intl.NumberFormat`, `localStorage` |
| Tests | Vitest 5 + React Testing Library 16 + `@testing-library/user-event` + `@testing-library/jest-dom` + jsdom *(already installed)* |
| Lint | ESLint 10 (typescript-eslint, react-hooks, react-refresh) |

Runtime dependencies: `react`, `react-dom`, `zustand`.

---

## 4. Requirements & Acceptance Criteria

### F1 — Confirmation dialog for checkout and item removal
- **F1.1** Clicking **結帳 (Checkout)** with a non-empty cart opens a modal dialog. It shows the total quantity and total price, plus **Confirm** and **Cancel** buttons.
- **F1.2** Clicking **Remove** on a cart line, or pressing **−** when its quantity is 1, opens a modal dialog naming the product. The item is removed only on **Confirm**.
- **F1.3** Cancel, `Esc`, or clicking the backdrop closes the dialog and changes nothing. The cart drawer stays open.
- **F1.4** Dialogs use the native `<dialog>` element (`showModal()`) for focus trapping, `Esc` and inert background. Initial focus goes to **Cancel** for destructive actions.
- **F1.5** While checkout is processing, Confirm is disabled and shows a busy label, so it cannot be submitted twice (fixes **B2**).
- **F1.6** Components ask for confirmation through `useConfirm()`, which returns `Promise<boolean>` (`if (await confirm({...})) remove(id)`).

### F2 — Notification when an item is added
- **F2.1** Adding a product shows a toast: "已加入購物車：{product name}".
- **F2.2** Toasts disappear automatically after 3 s and can be dismissed manually. At most 3 are visible; the oldest drops first.
- **F2.3** The toast region is an `aria-live="polite"` status region, so screen readers announce it.
- **F2.4** Checkout success is reported by toast after the drawer closes. Checkout failure is shown inline in the cart (`role="alert"`) with the cart kept intact, so the user can retry.
- **F2.5** Components trigger toasts through `useToast().notify(message)`, never by touching the DOM.

### F3 — Total quantity of the cart
- **F3.1** The header cart badge shows the **sum of quantities** across all lines (2 × A + 3 × B = 5), not the number of distinct lines.
- **F3.2** The cart footer shows "共 {n} 件商品" (total quantity) and the total price.
- **F3.3** Totals are **derived** through `useCartTotals()` from store lines, never stored separately, so they cannot drift.
- **F3.4** The badge is hidden when the cart is empty and has an accessible label ("購物車，{n} 件商品").

### F4 — Product search box
- **F4.1** A labelled search input above the grid filters products by name. The match is case-insensitive, ignores surrounding whitespace, and supports partial matches.
- **F4.2** Filtering does not block typing: `useProductSearch` uses `useDeferredValue` in place of the debounce the legacy code lacked.
- **F4.3** A result count is announced ("顯示 {n} 項商品"). When nothing matches, an empty state shows the query and a **Clear search** button.
- **F4.4** Clearing the input, or pressing `Esc` in the input, restores the full list.

### F5 — Quantity can be updated by multiples
Root cause in the legacy page: pressing **+** re-rendered the cart with `innerHTML`, which detached the button. The outside-click handler then closed the sidebar, so only one step was possible per opening (**B1**). Quantities could also only change by ±1.
- **F5.1** **+** and **−** can be pressed repeatedly. The cart stays open and the quantity changes by 1 per press.
- **F5.2** Each line has a numeric input. Typing a number, for example `5`, and pressing Enter or leaving the field sets that quantity directly.
- **F5.3** Valid quantities are integers 1–99. Values above 99 are clamped to 99. Empty, zero, negative or non-numeric input reverts to the previous value. **+** is disabled at 99.
- **F5.4** Adding a product that is already in the cart increments its quantity, capped at 99.

### R — Rewrite requirements (parity + legacy fixes)

| ID | Requirement | Fixes |
|---|---|---|
| R1 | Product grid with the same 8 products, NT$ prices with thousands separators (`NT$ 8,999`) | B7 |
| R2 | Loading state while products load; an error state with a **Retry** button if loading fails | #7, #15 |
| R3 | Cart drawer opens from the header and closes via ×, `Esc`, or backdrop click. Interacting inside it never closes it | B1, #16 |
| R4 | All user text rendered through React (no `innerHTML` / `dangerouslySetInnerHTML`) | B3 |
| R5 | Fluid layout: grid `repeat(auto-fill, minmax(…))`, container `max-width`, drawer `width: min(420px, 100vw)`. No horizontal scroll from 320 px up | #1–#4, B4 |
| R6 | Cart persisted in `localStorage` (Zustand `persist`, versioned key); corrupt data ignored | B9 |
| R7 | Accessible: real `<button>`s, labelled inputs, visible focus, `aria-live`, `lang="zh-TW"`, `prefers-reduced-motion` | B8 |
| R8 | No globals, no inline handlers, no dead code, no `resize` listener, one render path per list | #6, #8, #11, #13, #14, B6 |
| R9 | Clean emoji image placeholders, no overlapping text | B5, #5 |

### D — Documentation
- **D1** Repository layout: `legacy/` (frozen original), `docs/analysis/` (analysis), `my-app/` (app), `tasks/` (plan and todo). `SPEC.md`, `CHANGELOG.md` and `README.md` sit at the root.
- **D2** All cross-links between documents resolve.
- **D3** Every change is recorded in `CHANGELOG.md` ([Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format).

---

## 5. Custom Hooks (contract)

| Hook | Returns | Purpose |
|---|---|---|
| `useProducts()` | `{ status: 'loading' \| 'error' \| 'success', products, error, retry }` | Fetch catalogue, abort-safe, retryable (R2) |
| `useProductSearch(products)` | `{ query, setQuery, results, isStale }` | Deferred, normalised filtering (F4) |
| `useCartTotals()` | `{ totalQuantity, subtotal }` | Derived totals (F3) |
| `useToast()` | `{ notify(message, opts?) }` | Toast service (F2) |
| `useConfirm()` | `(options) => Promise<boolean>` | Imperative confirm dialog (F1) |
| `useCheckout()` | `{ checkout, isPending, error }` | Confirm → submit → clear → toast (F1.1, F1.5, F2.4) |

Cart store (`useCartStore`) actions: `add(product)`, `setQuantity(id, qty)`, `increment(id)`, `decrement(id)`, `remove(id)`, `clear()`, `open()`, `close()`.

---

## 6. Project Structure

```
my-app/src/
├── main.tsx                     # entry: providers + <App/>
├── App.tsx                      # page layout only
├── index.css                    # design tokens, reset, global styles
├── types.ts                     # Product, CartLine, ProductId
├── strings.ts                   # all UI copy (zh-TW)
├── lib/                         # pure helpers: formatPrice, matchesQuery, clampQuantity
├── api/                         # mock API: fetchProducts, submitOrder
├── features/
│   ├── catalog/                 # ProductGrid, ProductCard, SearchBox, useProducts, useProductSearch
│   ├── cart/                    # cartStore, useCartTotals, CartButton, CartDrawer, CartLineItem, QuantityInput, CartSummary
│   └── checkout/                # useCheckout
├── components/                  # generic UI: Header, ConfirmDialog + useConfirm, Toaster + useToast
└── test/                        # setup (jest-dom, <dialog> polyfill), render helpers
```

Each component has a co-located `*.module.css`. Tests sit next to the code (`*.test.ts(x)`).

## 7. Code Style

```tsx
// Named exports, typed props, store selectors, derived values never stored.
type CartLineItemProps = { line: CartLine }

export function CartLineItem({ line }: CartLineItemProps) {
  const setQuantity = useCartStore((s) => s.setQuantity)
  const remove = useCartStore((s) => s.remove)
  const confirm = useConfirm()

  async function requestRemove() {
    if (await confirm({ title: strings.removeTitle(line.product.name), destructive: true })) {
      remove(line.product.id)
    }
  }

  return (
    <li className={styles.line}>
      <span className={styles.name}>{line.product.name}</span>
      <QuantityInput
        value={line.quantity}
        onChange={(q) => setQuantity(line.product.id, q)}
        onDecrementBelowMin={requestRemove}
      />
      <span className={styles.price}>{formatPrice(line.product.price * line.quantity)}</span>
    </li>
  )
}
```

- Components in `PascalCase.tsx`, hooks `useX.ts`, pure helpers in `camelCase.ts`.
- Select the smallest slice of the store (`useCartStore((s) => s.lines)`) to avoid needless re-renders.
- No `any`. No non-null assertions except at the root mount. No hard-coded copy outside `strings.ts`.

## 8. Commands

Run from `my-app/`:

```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:5173
npm test             # run the test suite once (vitest run)
npm run test:watch   # tests in watch mode
npm run lint         # ESLint
npm run build        # type-check (tsc -b) + production build to dist/
npm run preview      # serve the production build
```

## 9. Testing Strategy

| Level | What | Where |
|---|---|---|
| Unit | Cart store actions (merge, clamp 1–99, remove, clear, persistence parse), `formatPrice`, `matchesQuery`, `clampQuantity` | `src/**/*.test.ts` |
| Hook | `useProducts` (loading → success / error → retry), `useCartTotals` | `src/**/*.test.ts(x)` |
| Component / integration | Each feature F1–F5 through the real UI with user-event: dialogs, toasts, badge totals, search, repeated +/−, typed quantity, checkout | `src/**/*.test.tsx` |
| Manual | Responsive at 320 / 768 / 1024 / 1440 px, keyboard-only pass, screen reader announcements | Checklist in [tasks/todo.md](tasks/todo.md) |

Every acceptance criterion F1–F5 has at least one automated test. Bug fixes B1/B2 get a failing test first. jsdom lacks `HTMLDialogElement.showModal()`, so `src/test/setup.ts` polyfills it (sets `open`, dispatches `close`/`cancel`).

## 10. Boundaries

- **Always:** run `npm test`, `npm run lint` and `npm run build` before declaring a task done. Update `CHANGELOG.md` and `docs/AI_USAGE.md` for every change. Keep `legacy/` untouched.
- **Ask first:** runtime dependencies beyond `zustand`. Changing UI language or currency. Introducing a real backend or router.
- **Never:** render user or API strings with `innerHTML` / `dangerouslySetInnerHTML`. Commit secrets. Delete or skip failing tests to get green. Commit without being asked.

## 11. Success Criteria

- [ ] All acceptance criteria F1.1–F5.4 and R1–R9 covered by passing tests or the manual checklist
- [ ] Every row of §2.1 is demonstrably present in the code
- [ ] `npm test`, `npm run lint`, `npm run build` succeed with zero errors
- [ ] No horizontal scroll at 320 px. The drawer fits the viewport
- [ ] The whole flow (search → add → adjust → remove → checkout) works with keyboard only
- [ ] `docs/AI_USAGE.md` and `CHANGELOG.md` complete (A1–A4, D3)

## 12. Assumptions & Open Questions

Assumptions (easy to change; correct any that are wrong):

1. **UI language stays Traditional Chinese (`zh-TW`) and currency stays NT$**, matching the legacy page. Copy is centralised in `strings.ts`.
2. **F5 "update by multiples"** means repeated +/− presses work (the B1 fix) **and** the quantity can be typed directly. It does not mean fixed pack sizes.
3. Quantity limit per line is **99**.
4. Checkout and product data stay **mocked** (`api/`, 2 s and 1.5 s delays).
5. Search matches **product name only**.
6. The `my-app/` scaffold and the test dev-dependencies already installed are kept as they are.

Open questions:
- **Zustand** is proposed to score "state management tool" explicitly. Alternative: `useReducer` + Context (no new dependency, but may not count as a "tool"). OK to add `zustand`?
- Should the search query be reflected in the URL (`?q=`)?
- Should product cards get their own quantity selector as well?
