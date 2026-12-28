# Invoice Control — Maker/Checker Verification Demo

[![CI](https://github.com/Sohail-AI-Architect/invoice-control-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/invoice-control-demo/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://invoice-control-demo.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

An interactive **maker/checker (four-eyes)** control demo: one process proposes an invoice verdict, and an independent checker re-derives the verdict from raw invoice data to catch mistakes or dishonest approvals.

**Live demo:** https://invoice-control-demo.vercel.app

## Try the demo

Create a sample invoice as the maker. Switch to the checker view and compare the available actions with the resulting decision history.

[Open the demo](https://invoice-control-demo.vercel.app) · [Inspect CI runs](https://github.com/Sohail-AI-Architect/invoice-control-demo/actions)

## What It Solves

**Problem:** In finance operations, a single automated decision can silently pass bad or manipulated approvals.

**Solution:** This demo shows separation of duties in software: the checker never trusts the maker’s verdict and independently recomputes the outcome from source data.

## Screenshots (Phase-2 UI)

| Dashboard (Dark) | Workflow Result (Dark) | Workflow Result (Light) |
|---|---|---|
| ![Dashboard](docs/screenshots/home.png) | ![Workflow dark](docs/screenshots/workflow-dark.png) | ![Workflow light](docs/screenshots/workflow-light.png) |

## Key Features

- **Maker/checker pipeline:** independent verification against raw invoice data.
- **Rule-based verdicts:** clear approve/review/flag outcomes with mismatch detection.
- **Dishonest-maker simulation:** demonstrates how the checker catches false approvals.
- **Dark/Light theme toggle** (system preference + `localStorage`).
- **Polished UX:** responsive layout, loading states, micro-interactions, `prefers-reduced-motion` support.
- **SEO/Sharing:** metadata + OG image.

## Architecture

```mermaid
flowchart LR
  U[User selects invoice] --> UI[Next.js UI]
  UI -->|/api/check-invoice| MAKER[Maker route\nproposes verdict]
  MAKER --> UI
  UI -->|/api/verify-invoice + raw data| CHECKER[Checker route\nre-derives verdict independently]
  CHECKER --> UI
  UI --> R[Match / Mismatch result]
```

## Tech Stack

- **Frontend:** Next.js 16.5.3, React 19, TypeScript, Tailwind CSS
- **API:** Next.js Route Handlers (`check-invoice`, `verify-invoice`)
- **Quality:** ESLint, TypeScript, smoke assertions

## Quick Start

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000.

## Verification

```bash
cd web
npm run lint
npm run typecheck
npm run build
npm run smoke   # requires running app (node scripts/smoke.mjs <port>)
```

## Security / Reliability Notes

- No secrets required for the demo.
- Checker recomputes from raw data (does not trust maker output).
- Deterministic rule logic and smoke checks for regression safety.

## License

MIT — see [LICENSE](./LICENSE).
