# AI Usage Log

How an AI coding assistant (Claude Code) was used on this project: the prompts, what came back, how it was checked, and where the output was corrected.

## Approach

The work used **staged prompts with review gates** rather than one "build everything" prompt:

```
Analyse → Spec → Plan → Todo → Implement → Verify → Document
```

Each stage produced a file a human can review ([ANALISIS.md](analysis/ANALISIS.md), [SPEC.md](../SPEC.md), [plan.md](../tasks/plan.md), [todo.md](../tasks/todo.md)) before the next stage started. Requirements were reframed as numbered, testable acceptance criteria (F1.1–F5.4, R1–R9), so the output could be checked against something concrete.

## Prompt log

| # | Prompt (summary) | Output | Verification |
|---|---|---|---|
| 1 | "Analyse `index.html`, results in Indonesian; README in English; visualisation as a Markdown file" | `ANALISIS.md` (16 marked issues validated + 9 new findings B1–B9), `README.md`, `VISUALISASI.md` (11 Mermaid diagrams) | **B1** (cart closes on +/−) and **B3** (XSS) reproduced by running the page in jsdom. All 11 Mermaid diagrams parsed with Mermaid 11 |
| 2 | "Plan to tidy docs; spec + plan for 5 features; rewrite to React in `my-app` with best practices; log changes" | Docs moved to `legacy/` and `docs/analysis/`. `SPEC.md`, `tasks/plan.md`, `tasks/todo.md`, `CHANGELOG.md` | Link-check script over every Markdown file |
| 3 | "No React rewrite, just `index.html`" + the evaluation criteria | AI pointed out that Code Structure (60%) rewards a framework, hooks, a state tool and custom hooks, and asked which approach to take | Human decision: **use `my-app`** |
| 4 | "Make plan, spec and todo" (against the criteria) | SPEC v2 with an evaluation-criteria mapping table, Zustand proposal, six-hook contract | Human review |
| 5 | "Continue / no tests for now, just continue" | Full implementation in `my-app/src` (~1,170 lines TS/TSX + CSS Modules) | `npm run build` (tsc + Vite) and `npm run lint` both clean |

## Where human judgement or AI self-correction changed the result

| Issue | Correction |
|---|---|
| The legacy page has 16 `問題` comments; the AI could have just repeated them | Each was checked against the code: 9 correct, 6 partly correct, 1 off-target (#16, "listeners not cleaned up": the real bug is the listener's logic, B1) |
| Interpreting feature 5 ("quantity couldn't update by multiples") | Traced to a root cause: B1 closed the cart after one +/− press. The spec covers both the B1 fix and typed quantities, and states this as an assumption |
| First toast design used `popover` to sit above modal dialogs | Dropped: a modal `<dialog>` makes the rest of the page inert, which also hides it from assistive tech. The success toast now fires after the drawer closes, and errors show inline (AD7) |
| `autoFocus` on dialog buttons | React applies it before `showModal()` runs, so it would not work. Replaced with ref-based focus after opening |
| `:nth-child(3)` selector in `CartLineItem.module.css` | Replaced with a named grid-area wrapper (readability, robustness) |
| SPEC status said "Approved" before any human approval | Corrected to "Draft, awaiting approval" |
| The user narrowed scope to vanilla `index.html` | The AI flagged the conflict with the 60% criterion and asked rather than guessing |

## What was verified vs. not

- ✅ Verified: B1/B3 reproduced in jsdom; Mermaid diagrams parse; TypeScript build; ESLint clean; doc links resolve.
- ⏳ Not yet verified: automated tests for F1–F5 (deferred at the user's request; Vitest + Testing Library installed). Manual browser checklist in [todo.md](../tasks/todo.md).

## Guidelines followed

- Every AI-claimed bug needs evidence (a reproduction or a failing test) before it is called a bug.
- The AI never commits, publishes or deletes without being asked.
- Generated code must pass the same gates as hand-written code: type-check, lint, build.
