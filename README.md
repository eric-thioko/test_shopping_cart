# Shopping Cart

A small e-commerce demo (精品商店) in two generations: the original single-file page, and its React rewrite.

| Folder / file | What it is |
|---|---|
| [`my-app/`](my-app/) | **Active app**: React 19 + TypeScript + Vite + Zustand. Start here → [my-app/README.md](my-app/README.md) |
| [`legacy/`](legacy/) | Original HTML/CSS/JS page, kept unchanged as the reference → [legacy/README.md](legacy/README.md) |
| [`docs/analysis/`](docs/analysis/) | Code analysis of the legacy page (Indonesian) and Mermaid diagrams |
| [`docs/AI_USAGE.md`](docs/AI_USAGE.md) | How AI assistance was used, prompted and verified |
| [`SPEC.md`](SPEC.md) | Requirements, acceptance criteria and evaluation-criteria mapping |
| [`tasks/`](tasks/) | Implementation plan and task checklist |
| [`CHANGELOG.md`](CHANGELOG.md) | Every change, newest first |

## Quick start

```bash
cd my-app
npm install
npm run dev    # http://localhost:5173
```

The legacy page needs no build: open `legacy/index.html` in a browser.
