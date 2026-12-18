# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-18

React rewrite of the shop in `my-app/` with features F1–F5 ([SPEC.md](SPEC.md)).

### Added
- **F1 Confirmation dialogs** for checkout and item removal. Native `<dialog>` via a promise-based `useConfirm()` (`ConfirmProvider`, `ConfirmDialog`). Cancel is focused first for destructive actions. Esc and backdrop are ignored while busy.
- **F2 Toast notifications** on add-to-cart and checkout success (`ToastProvider`, `Toaster`, `useToast`): `aria-live`, 3 s auto-dismiss, max 3, manual dismiss.
- **F3 Total quantity**: the header badge and cart footer show the sum of quantities, derived via `useCartTotals()` / `computeTotals()`.
- **F4 Search box** (`SearchBox`, `useProductSearch` with `useDeferredValue`): case-insensitive, result count, empty state with Clear, Esc clears.
- **F5 Quantity by multiples**: `QuantityInput` stepper with an editable field (1–99). +/− can be pressed repeatedly; typed values apply on Enter/blur; invalid input reverts; Esc cancels the edit.
- **Zustand cart store** (`cartStore.ts`) with `persist` (versioned key, only `lines` saved, `sanitizeLines` validation).
- Custom hooks: `useProducts`, `useProductSearch`, `useCartTotals`, `useAddToCart`, `useCheckout`, `useConfirm`, `useToast`, `useModalDialog`.
- Mock API layer (`src/api/`): `fetchProducts`, `submitOrder`, abortable `delay`.
- Loading skeleton, load error with Retry, busy checkout state, inline checkout error.
- Design tokens in `index.css` (light/dark, reduced motion), CSS Modules per component, shared `Button`.
- `zustand` 5.1 runtime dependency.
- Docs: root `README.md`, `my-app/README.md` (architecture, store, hooks, fixes), `docs/AI_USAGE.md`.

### Changed
- `my-app/index.html`: `lang="zh-TW"`, title 精品商店, description, theme colour, `<noscript>`. New cart favicon.
- `my-app` version `0.0.0` → `0.1.0`.
- `SPEC.md` status: approved and implemented. `tasks/todo.md` ticked, with deferred tests listed.

### Fixed (relative to the legacy page)
- B1: the cart no longer closes when pressing +/−. The modal dialog only closes on ×, Esc or a backdrop click.
- B2: checkout can no longer be submitted twice, and the cart no longer re-opens after checkout.
- B3: XSS. All text is rendered through React, with no `innerHTML`.
- B4 / #1–#4: no horizontal scroll at any width. The drawer is capped at the viewport.
- B5 / #5: clean emoji placeholders; flat, scoped selectors.
- B7: prices formatted with thousands separators (`NT$ 8,999`).
- B8: accessibility (real buttons, labels, focus management, visible focus, live regions).
- B9: the cart survives a reload.
- #6, #13, #14: no globals, no inline handlers, no `resize` listener.

### Removed
- Vite starter content: `src/assets/*`, `src/App.css`, `public/icons.svg`.

### Not done
- Automated tests deferred at the user's request. Vitest + Testing Library are installed; the plan is in `tasks/todo.md` → *Deferred*.

## [0.0.2] - 2026-12-18

### Added
- `SPEC.md` v2 with an evaluation-criteria mapping (Code Structure 60%, Problem Solving 30%, AI Usage 10%).
- `tasks/plan.md` (architecture decisions, dependency graph, phases, risks) and `tasks/todo.md` (tasks with acceptance criteria).
- Root `.gitignore` (`.DS_Store`, `node_modules/`, `dist/`).
- `my-app` dev dependencies: `vitest` 5.1, `@testing-library/react` 16.3, `@testing-library/user-event`, `@testing-library/jest-dom` 8, `@testing-library/dom`, `jsdom`.

### Changed
- Repository layout: the legacy page moved to `legacy/`, the analysis to `docs/analysis/`. All links updated.
- Scope briefly switched to "vanilla `index.html` only", then back to the React rewrite after weighing it against the evaluation criteria.

### Removed
- `.DS_Store` removed from the git index.

## [0.0.1] - 2026-12-18

### Added
- Code analysis of the legacy page in Indonesian (`ANALISIS.md`): 16 `問題` comments validated, 9 new findings (B1–B9). B1 and B3 reproduced in jsdom.
- `README.md` (English) for the legacy page.
- `VISUALISASI.md`: 11 Mermaid diagrams.
