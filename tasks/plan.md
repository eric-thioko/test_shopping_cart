# Implementation Plan: React Rewrite & Cart Features

> Spec: [SPEC.md](../SPEC.md) · Task checklist: [todo.md](todo.md) · Log: [CHANGELOG.md](../CHANGELOG.md)

## Overview

This plan covers three things in order:
1. Tidy the repository documentation.
2. Rebuild the legacy single-file shop as a React 19 + TypeScript app in `my-app/`, fixing every analysed defect.
3. Deliver features F1–F5: confirm dialogs, add-to-cart toasts, total quantity, search, and multi-step quantity updates.

The structure is chosen to score on the evaluation criteria: Code Structure 60%, Problem Solving 30%, AI Usage 10%. Work is sliced vertically: each task leaves a runnable, tested app.

## Architecture Decisions

| # | Decision | Criterion served | Rationale | Alternatives rejected |
|---|---|---|---|---|
| AD1 | **Zustand store** (`cartStore`) with `persist` middleware | State management tool (3 pts) | A recognised state tool. Actions hold the business rules (merge, clamp, remove) as testable pure logic. Persistence comes for free (B9) | `useReducer` + Context (may not count as a "tool"); Redux Toolkit (heavier for 1 slice) |
| AD2 | **Six custom hooks** (`useProducts`, `useProductSearch`, `useCartTotals`, `useToast`, `useConfirm`, `useCheckout`) | Custom hooks; modern features | Components stay declarative. Logic is reusable and unit-testable | Logic inside components |
| AD3 | **Derived totals** via `useCartTotals` | Correct data handling (F3) | Totals can never drift from line items | Storing totals in state |
| AD4 | **Native `<dialog>` + `showModal()`** for confirm dialogs and the cart drawer, exposed through a promise-based `useConfirm` | Modern features; fixes B1 | Focus trap, `Esc`, backdrop and inert background built in. Clicks inside never count as "outside" | Custom overlay + focus-trap library |
| AD5 | **`useDeferredValue`** for search | Optimization (#9) | Typing stays responsive without timers; idiomatic React 19 | Hand-written debounce |
| AD6 | **CSS Modules + design tokens** | CSS organisation | Scoped class names (no deep selectors, #5), zero runtime, native in Vite | CSS-in-JS, Tailwind (new dependency) |
| AD7 | **Toasts in a fixed `aria-live` region** via a Toast Context. The success toast fires after the drawer closes; checkout errors appear inline (`role="alert"`) | UX + a11y (F2) | A modal `<dialog>` makes the rest of the page inert and hidden from assistive tech, so feedback goes where focus is | `popover` top layer (inconsistent inertness across browsers and jsdom) |
| AD8 | **Mock API module** (`api/`) returning Promises with abort support | Data handling; readability | Components are written as if a real backend exists. Tests mock one module | `setTimeout` inside components |
| AD9 | **Vitest + Testing Library** (already installed) | Accuracy (AI usage); readability | Shares Vite transforms. Tests user-visible behaviour | Jest |
| AD10 | **AI usage log** (`docs/AI_USAGE.md`) maintained per phase | AI usage (10%) | Shows prompts, verification evidence and human corrections | No record |

## Dependency Graph

```
types.ts · strings.ts · lib/ (formatPrice, matchesQuery, clampQuantity)
   │
   ├── api/products ──► useProducts ──► ProductGrid / ProductCard
   │                                        │
   │                          useProductSearch ◄── SearchBox            (F4)
   │
   ├── cartStore (Zustand + persist) ──► useCartTotals ──► CartButton badge (F3)
   │        │                                   └────────► CartSummary
   │        └──► CartDrawer ─► CartLineItem ─► QuantityInput              (F5)
   │
   ├── Toaster + useToast ◄── ProductCard "add"                           (F2)
   ├── ConfirmDialog + useConfirm ◄── CartLineItem "remove"               (F1.2)
   │
   └── api/orders ──► useCheckout ──► CartSummary "checkout"     (F1.1, F1.5, F2.4)
```

## Phases & Tasks

Detailed acceptance criteria are in [todo.md](todo.md).

### Phase 0: Documentation *(done)*
- **T0.1** Restructure: `legacy/`, `docs/analysis/`, root `.gitignore`, fixed links.
- **T0.2** `SPEC.md`, `tasks/plan.md`, `tasks/todo.md`, `CHANGELOG.md`.

### Phase 1: Foundation
- **T1.1** Tooling: test scripts, Vitest config (jsdom, setup file), `<dialog>` polyfill, add `zustand`, remove the Vite demo content. *(S)*
- **T1.2** Domain core: `types.ts`, `strings.ts`, `lib/*`, `api/products.ts`, `api/orders.ts`, with unit tests. *(S)*
- **T1.3** Cart store: `cartStore.ts` (actions, clamp, merge, persist, versioned key) + `useCartTotals`, with unit tests written first. *(S)*

**Checkpoint A:** unit tests green, `npm run build` passes.

### Phase 2: Vertical slices
- **T2.1** Catalogue: `useProducts`, `ProductGrid`, `ProductCard`, `Header`, `App` layout. Loading, error and retry. *(M)*
- **T2.2** Cart drawer: `CartButton` (badge F3.1), `CartDrawer` (native dialog), `CartLineItem`, `QuantityInput` (F5), `CartSummary` (F3.2). Write the B1 regression test first. *(M)*
- **T2.3** Notifications: `ToastProvider`, `Toaster`, `useToast`. Wire "add to cart" (F2). *(S)*

**Checkpoint B:** browse → add → adjust works end-to-end; F2, F3 and F5 tests green.

- **T2.4** Confirm: `ConfirmDialog`, `ConfirmProvider`, `useConfirm`. Wire remove and "−" at 1 (F1.2–F1.4, F1.6). *(S)*
- **T2.5** Checkout: `useCheckout`. Confirm → busy → success toast / inline error (F1.1, F1.5, F2.4). Write the B2 regression test first. *(M)*
- **T2.6** Search: `SearchBox`, `useProductSearch`, result count, empty state, `Esc` clears (F4). *(S)*

**Checkpoint C:** every F1–F5 acceptance test green.

### Phase 3: Polish & docs
- **T3.1** Responsive and accessibility pass (R5, R7, R9): tokens, breakpoints, focus-visible, reduced motion, `lang`, `<title>`, favicon. *(S)*
- **T3.2** Docs: root `README.md` (repo overview), `my-app/README.md` (architecture, hooks, store, commands), criteria coverage table. *(S)*
- **T3.3** `docs/AI_USAGE.md`: prompt log, verification evidence, corrections (A1–A4). Final `CHANGELOG.md` entry. *(S)*

**Checkpoint D (done):** `npm test && npm run lint && npm run build` green. Manual checklist done. Spec §11 success criteria met.

## Parallelisation

After T1.3, T2.3 (toasts), T2.4 (confirm) and T2.6 (search) are independent and could run in parallel. T2.5 needs T2.2–T2.4.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| jsdom lacks `showModal()` | Med: dialog tests fail | Minimal polyfill in `src/test/setup.ts` |
| Vitest 5 / jest-dom 8 / Vite 8 are new majors | Med | Smoke test first in T1.1 (fail fast). Pin working versions in `package.json` |
| Zustand `persist` state leaks between tests | Med: flaky tests | Reset the store and `localStorage` in `beforeEach` |
| Feedback is inert or hidden behind a modal | Med: F2.4 not announced | AD7: close the drawer before the success toast; errors inline |
| Nested dialogs (confirm inside drawer) | Low | Native top-layer stacking; test that the drawer stays open after a cancelled confirm |
| Reviewer reads "state management tool" as Redux-only | Low | Explain the choice in `my-app/README.md`; the store is isolated, so swapping it is cheap |

## Open Questions

See [SPEC §12](../SPEC.md#12-assumptions--open-questions): approval to add `zustand`, URL-synced search, and product-card quantity selector.
