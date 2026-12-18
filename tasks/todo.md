# Task List: React Rewrite & Cart Features

> Plan: [plan.md](plan.md) · Spec: [SPEC.md](../SPEC.md) · Log: [CHANGELOG.md](../CHANGELOG.md)
> Verify commands run from `my-app/`: `npm test`, `npm run lint`, `npm run build`
> ⚠️ **Status 2026-12-18:** implementation done; verified by `npm run build` + `npm run lint`. Automated tests were **deferred at the user's request**. Every "Verify: test" step below is still open, tracked in *Deferred* at the bottom.
> Criteria tags: **[CS]** Code Structure 60% · **[PS]** Problem Solving 30% · **[AI]** AI Usage 10%

## Phase 0: Documentation

- [x] **T0.1 Restructure repository docs** *(XS)*
  - Acceptance: legacy page in `legacy/`, analysis in `docs/analysis/`, relative links resolve, `.DS_Store` ignored
  - Verify: grep of relative links
  - Files: `legacy/*`, `docs/analysis/*`, `.gitignore`
- [x] **T0.2 Spec, plan, todo, changelog** *(S)* **[AI]**
  - Acceptance: SPEC maps every evaluation criterion. The plan has decisions, risks and checkpoints
  - Verify: human review: approved ("lanjut")
  - Files: `SPEC.md`, `tasks/plan.md`, `tasks/todo.md`, `CHANGELOG.md`

## Phase 1: Foundation

- [x] **T1.1 Tooling & clean scaffold** *(S)* **[CS]** — deps: T0.2
  - Acceptance: `npm test` runs Vitest (jsdom, jest-dom, `<dialog>` polyfill). `zustand` installed. Vite demo content and assets removed
  - Verify: `npm test` (smoke) · `npm run build`
  - Files: `package.json`, `vite.config.ts`, `src/test/setup.ts`, `src/App.tsx`, `tsconfig.app.json`
- [x] **T1.2 Domain core** *(S)* **[CS][PS]** — deps: T1.1
  - Acceptance: `formatPrice(8999)` → `NT$ 8,999` (R1). `matchesQuery` is case-insensitive and trims (F4.1). `clampQuantity` covers 1–99 and invalid input (F5.3). Mock API returns products / submits orders
  - Verify: `npm test -- lib api`
  - Files: `src/types.ts`, `src/strings.ts`, `src/lib/*`, `src/api/*`
- [x] **T1.3 Cart store (Zustand)** *(S)* **[CS][PS]** — deps: T1.2
  - Acceptance: `add` merges and caps at 99 (F5.4). `setQuantity` clamps (F5.3). `remove`, `clear`. `persist` with versioned key; corrupt data ignored (R6). `useCartTotals` sums quantity and price (F3.3)
  - Verify: `npm test -- cart` (tests written first)
  - Files: `src/features/cart/cartStore.ts`, `src/features/cart/useCartTotals.ts`, tests

### Checkpoint A
- [x] Build green · [ ] unit tests (deferred)

## Phase 2: Vertical slices

- [x] **T2.1 Catalogue** *(M)* **[CS][PS]** — deps: T1.3
  - Acceptance: `useProducts` loading → success; error → Retry works (R2). 8 cards with emoji placeholder (R9)
  - Verify: `useProducts.test.ts`, `ProductGrid.test.tsx`
  - Files: `src/features/catalog/{useProducts,ProductGrid,ProductCard}.*`, `src/components/Header.*`, `src/App.tsx`
- [x] **T2.2 Cart drawer & quantities** *(M)* **[CS][PS]** — deps: T2.1
  - Acceptance: badge = sum of quantities (F3.1, F3.4). Footer quantity + total (F3.2). **B1 regression:** 3× "+" keeps the drawer open and qty = 4 (F5.1). Typed qty applies; invalid input reverts (F5.2, F5.3). ×/Esc/backdrop close; inside clicks don't (R3)
  - Verify: `CartDrawer.test.tsx` (B1 test written first)
  - Files: `src/features/cart/{CartButton,CartDrawer,CartLineItem,QuantityInput,CartSummary}.*`
- [x] **T2.3 Add-to-cart toast** *(S)* **[CS]** — deps: T2.1
  - Acceptance: toast names the product (F2.1). 3 s auto-dismiss, manual dismiss, max 3 (F2.2). `aria-live` (F2.3). Triggered only via `useToast` (F2.5)
  - Verify: `Toaster.test.tsx` (fake timers)
  - Files: `src/components/{ToastProvider,Toaster,useToast}.*`

### Checkpoint B
- [x] Browse → add → adjust implemented · [ ] F2, F3, F5 tests (deferred)

- [x] **T2.4 Remove confirmation** *(S)* **[CS][PS]** — deps: T2.2
  - Acceptance: Remove and "−" at qty 1 ask first (F1.2). Cancel/Esc keep the item; the drawer stays open (F1.3). Cancel focused (F1.4). `useConfirm` returns `Promise<boolean>` (F1.6)
  - Verify: `ConfirmDialog.test.tsx`, `CartDrawer.test.tsx` remove cases
  - Files: `src/components/{ConfirmDialog,ConfirmProvider,useConfirm}.*`, `CartLineItem.tsx`
- [x] **T2.5 Checkout flow** *(M)* **[CS][PS]** — deps: T2.2, T2.3, T2.4
  - Acceptance: confirm shows qty + total (F1.1). **B2 regression:** a double click submits once (F1.5). Success clears the cart, closes the drawer, shows a toast; error shows an inline alert and keeps the cart (F2.4)
  - Verify: `checkout.test.tsx` (B2 test written first)
  - Files: `src/features/checkout/useCheckout.ts`, `CartSummary.tsx`, tests
- [x] **T2.6 Search** *(S)* **[CS][PS]** — deps: T2.1
  - Acceptance: filters by name, deferred (F4.1, F4.2). Result count + empty state + Clear (F4.3). Esc clears (F4.4)
  - Verify: `search.test.tsx`
  - Files: `src/features/catalog/{SearchBox,useProductSearch}.*`, `ProductGrid.tsx`

### Checkpoint C
- [x] F1–F5 implemented · [ ] acceptance tests (deferred)

## Phase 3: Polish & docs

- [x] **T3.1 Responsive & a11y pass** *(S)* **[CS][PS]** — deps: T2.*
  - Acceptance: tokens in `index.css`; module CSS per component; fluid grid; drawer `min(420px, 100vw)` (R5). Focus-visible, reduced motion, `lang="zh-TW"`, title, favicon (R7)
  - Verify: build + manual checklist
  - Files: `src/index.css`, `*.module.css`, `index.html`, `public/favicon.svg`
- [x] **T3.2 READMEs** *(S)* **[CS]**
  - Acceptance: root README = repo overview. `my-app/README.md` = architecture, store, hooks, commands, criteria coverage table
  - Verify: link check
  - Files: `README.md`, `my-app/README.md`
- [x] **T3.3 AI usage log & changelog** *(S)* **[AI]**
  - Acceptance: `docs/AI_USAGE.md` lists the prompts, outputs, verification evidence (jsdom repro, regression tests) and manual corrections (A1–A4). CHANGELOG complete
  - Verify: review
  - Files: `docs/AI_USAGE.md`, `CHANGELOG.md`

### Checkpoint D (done)
- [x] `npm run lint && npm run build` green · [ ] `npm test` (deferred)
- [ ] Manual checklist below
- [ ] SPEC §11 success criteria ticked

## Manual checklist (browser)

- [ ] 320 / 768 / 1024 / 1440 px: no horizontal scroll; drawer fits
- [ ] Keyboard only: search → add → open cart → +/− → type qty → remove (confirm) → checkout (confirm)
- [ ] `Esc` closes only the top-most dialog
- [ ] Screen reader announces toast, result count, badge label
- [ ] Reload keeps the cart

## Deferred (tests)

- [ ] T1.1b Vitest config (`test` block in `vite.config.ts`, jsdom, setup file with jest-dom + `<dialog>` polyfill) and `test` scripts
- [ ] Unit: `lib/*`, `cartStore` (merge, clamp, remove, `sanitizeLines`), `computeTotals`
- [ ] Hooks: `useProducts` (loading → success / error → retry)
- [ ] Integration: B1 regression (3× "+" keeps the drawer open), F5 typed qty, F1 remove/checkout dialogs, B2 double-submit, F2 toast timing, F4 search
