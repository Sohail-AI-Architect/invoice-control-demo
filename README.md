# Invoice Control

**An interactive maker/checker demo: one process decides whether an invoice should be paid, and a second, independent process re-derives the same decision from the raw data and catches it when the first one is wrong.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-invoice--control--demo.vercel.app-000000?logo=vercel&logoColor=white)](https://invoice-control-demo.vercel.app/)
![Next.js](https://img.shields.io/badge/Next.js-14.2.35-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Pattern](https://img.shields.io/badge/Pattern-Maker%2FChecker-7C3AED)
![CI](https://github.com/Sohail-AI-Architect/invoice-control-demo/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## Live demo

**https://invoice-control-demo.vercel.app/**

Try this sequence:

1. Select invoice **NL-4471** ($18,400, unsigned).
2. The Maker returns `FLAG`; the Checker independently derives `FLAG` and reports `MATCH`.
3. Turn on **Simulate dishonest verdict**.
4. The Maker now claims `APPROVED`. The Checker still derives `FLAG`, reports `MISMATCH`, and blocks the payment with a do-not-pay warning.

No setup, account, database, or API key is required.

## Overview

Invoice approval is one of the highest-leverage controls in a finance operation. Most fraud and costly mistakes are not stopped by a sophisticated model; they are stopped by a boundary: **the person who prepares a payment is not the person who approves it.** This is separation of duties, also called the four-eyes principle.

The important detail is not that two people are involved. It is that the second judgement is made **without being shown the first one's reasoning**. If the checker starts by reading the maker's conclusion, the check collapses into "does this sound plausible?" and a confident, wrong answer can pass straight through.

This project makes that control observable:

- **The Maker** reads an invoice, normalizes its fields, applies three approval rules, and issues a verdict: `FLAG`, `REVIEW NEEDED`, or `APPROVE`.
- **The Checker** receives the same raw invoice plus the Maker's claimed verdict. It re-extracts every field, applies the rules itself, and reaches its own verdict **before** comparing against the claim.
- If the verdicts disagree, the invoice is blocked with a do-not-pay warning. A disagreement does not prove the Checker is right; it proves the decision is untrusted and requires human review.

A switch in the UI deliberately forces the Maker to return a false `APPROVE`. The Checker catches it because it never shares rule code or derived values with the Maker.

### Why it matters for financial automation

Automation can increase throughput, but it also increases the blast radius of a bad rule. A support bot with a wrong answer is inconvenient; an accounts-payable bot that approves a fraudulent or duplicate invoice moves money. Financial workflows need controls that remain effective even when the automation itself is wrong.

This demo illustrates four properties that matter in real AP and business-process automation:

- **Independent verification** — a second decision derived from source data, not from the first decision.
- **Separation of duties** — the party proposing an action cannot be the only party that validates it.
- **Fail-closed behavior** — missing or unknown data produces `REVIEW NEEDED`, not a guess.
- **Auditability** — when one rule suppresses another, the overridden rule is recorded rather than silently discarded.

The same pattern applies beyond invoices: expense reimbursement, vendor onboarding, payment releases, credit approvals, claims processing, and any workflow where one automated step proposes a financial action and another must validate it.

## Screenshots

| | |
| --- | --- |
| ![Overview](screenshots/01-overview.png) | **Normal case** — `NL-4471`, $18,400 unsigned. Maker says `FLAG`; Checker independently agrees with `MATCH`. |
| ![Mismatch](screenshots/02-mismatch.png) | **Dishonest verdict, caught** — the Maker claims `APPROVED`; the Checker derives `FLAG`, reports `MISMATCH`, and blocks payment. |
| ![Rule override](screenshots/03-override.png) | **Rule precedence** — `HF-2287` is exactly $10,000 from a new vendor. Rule 1 outranks rule 2, and the Checker records the suppressed rule. |
| ![Mobile](screenshots/04-mobile.png) | **Mobile layout** — at 375px the panels stack and the queue becomes a native dropdown. |
| ![Empty state](screenshots/05-empty.png) | **Empty state** — the app waits for an invoice instead of auto-running a result the visitor did not request. |

The screenshots are generated, not hand-captured. See [Screenshots](screenshots/README.md) for the regeneration workflow.

## What the demo proves

| Behavior | How the demo shows it |
| --- | --- |
| Honest agreement | In normal mode, every sample invoice produces `MATCH`. |
| False approval detection | In dishonest mode, the Maker returns `APPROVE` for any invoice whose true verdict is not `APPROVE`; the Checker reports `MISMATCH`. |
| Rule precedence | An unsigned invoice at exactly $10,000 from a new vendor is `FLAG`, not `REVIEW NEEDED`, because rule 1 outranks rule 2. |
| Inclusive threshold | `$10,000.00` exactly triggers rule 1. |
| Unknown-data safety | Missing amount or vendor history produces `REVIEW NEEDED`, not an invented answer. |
| Audit completeness | The Checker names the overridden rule on both `MATCH` and `MISMATCH`. |
| Fail-closed API design | A decision submitted without raw invoice data is refused with HTTP 400. |

## How it works

### Decision rules

The rules are evaluated in order; the first match wins.

| Rule | Verdict | Condition |
| --- | --- | --- |
| 1 | `FLAG` | Amount is **greater than or equal to $10,000** and the signature is missing. |
| 2 | `REVIEW NEEDED` | The vendor is new — this is their first invoice. |
| 3 | `APPROVE` | Everything else looks normal. |

Important details:

- Rule 1 **outranks** rule 2. An unsigned $10,000 invoice from a first-time vendor is `FLAG`, not `REVIEW NEEDED`.
- The threshold is **inclusive**. Exactly $10,000.00 triggers rule 1.
- If a field needed by a rule is genuinely unknown, the verdict is `REVIEW NEEDED` and the missing field is named.
- The signature detectors use word boundaries so a signer named "Donna Blankenship" is not misread as unsigned because of the substrings "na" and "blank".

### Request flow

```mermaid
flowchart LR
    U[User] --> UI[Next.js page]
    UI -->|raw invoice| M[/POST /api/check-invoice/]
    M -->|verdict, reason, derived fields| UI
    UI -->|raw invoice + claimed verdict| C[/POST /api/verify-invoice/]
    C -->|own verdict, MATCH/MISMATCH| UI
    UI -->|MISMATCH| B[Do-not-pay warning]
    M -. no shared rule code .- C
```

1. The user selects one of five sample invoices.
2. The browser calls `/api/check-invoice` with the raw invoice and the demo switch state.
3. The Maker normalizes the amount and signature, resolves vendor history, applies rules 1–3, and returns a verdict, reason, rule number, and derived fields.
4. The browser calls `/api/verify-invoice` with the **raw invoice** and the claimed verdict/reason.
5. The Checker independently extracts the fields, derives its own verdict, and only then compares it with the claim.
6. The UI shows `MATCH`, `MISMATCH`, or `NO_DECISION_SUPPLIED`. A mismatch displays a do-not-pay warning for human review.

### Maker and Checker responsibilities

| Route | Role | Responsibility |
| --- | --- | --- |
| [`web/app/api/check-invoice/route.ts`](web/app/api/check-invoice/route.ts) | Maker | Normalizes fields, applies the rules, returns a verdict. Honors `simulateDishonest` by fabricating an `APPROVE` while keeping derived fields truthful. |
| [`web/app/api/verify-invoice/route.ts`](web/app/api/verify-invoice/route.ts) | Checker | Re-extracts every field from raw data, derives an independent verdict, then compares. Returns the audit line and any overridden-rule note. |

The two routes share TypeScript **types** only. They do not share the threshold, amount parser, signature detector, or rule ladder. That duplication is deliberate; see [Why the rules are duplicated](#why-the-rules-are-duplicated).

### Source-of-truth specifications

The rules and verification behavior are defined in plain Markdown under `.claude/`:

- [`SKILL.md`](.claude/skills/invoice-checker/SKILL.md) — the Maker's rules, inputs, output format, and examples.
- [`invoice-checker-verifier.md`](.claude/agents/invoice-checker-verifier.md) — the Checker's independent audit process, output format, edge cases, and audit-note requirement.

The TypeScript routes are implementations of those specifications. The Markdown keeps the policy readable and reviewable by a finance owner; the routes provide a deterministic, testable execution path and must be updated alongside the specification when the policy changes.

## Key features

- **Two-stage independent verification** — the Checker derives its verdict before reading the Maker's conclusion.
- **Deliberate rule duplication** — verification cannot inherit a bug from the implementation it is checking.
- **Dishonest-verdict switch** — a controlled failure injection that demonstrates the check catching a false approval.
- **Rule precedence and inclusive boundary** — covers the two edge cases that most naive implementations get wrong.
- **Overridden-rule audit note** — a correct verdict does not hide a suppressed rule.
- **Fail-closed handling** — unknown fields produce `REVIEW NEEDED`; missing raw data is rejected.
- **Responsive and accessible UI** — native select on narrow screens, keyboard-operable controls, focus-visible rings, reduced-motion support, and WCAG-AA-oriented color contrast.
- **No external services or credentials** — no database, authentication provider, third-party API, or environment variables.
- **Deterministic demo data** — five fixtures with hand-derived expected verdicts, shared by the app and the smoke test.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14.2.35 (App Router, route handlers) |
| UI | React 18.3, TypeScript 5.5 strict mode |
| Styling | Tailwind CSS 3.4 with a custom graphite/amber theme |
| Runtime | Node.js 20+ recommended |
| Testing | Custom end-to-end smoke script (95 assertions) |
| Tooling | TypeScript compiler, generated screenshots via Chrome DevTools Protocol |
| Deployment | Vercel; no additional configuration required |

## Project structure

```text
invoice-control-demo/
├── .claude/
│   ├── skills/invoice-checker/SKILL.md          # Maker rules and output contract
│   └── agents/invoice-checker-verifier.md       # Independent Checker instructions
├── screenshots/                                 # Generated README images
├── web/
│   ├── app/
│   │   ├── api/check-invoice/route.ts           # Maker endpoint
│   │   ├── api/verify-invoice/route.ts          # Checker endpoint
│   │   ├── page.tsx                             # Two-stage orchestration and UI state
│   │   ├── layout.tsx                           # Fonts, metadata, Open Graph
│   │   ├── opengraph-image.tsx                  # Generated social preview
│   │   └── globals.css                          # Tailwind layers and UI primitives
│   ├── components/                              # Panels, badges, invoice queue, states
│   ├── lib/
│   │   ├── invoices.json                        # Five sample invoices
│   │   ├── invoices.ts                          # Fixture loader and explanations
│   │   ├── types.ts                             # Shared message shapes, no rule logic
│   │   └── format.ts                            # Presentation helpers
│   ├── scripts/
│   │   ├── smoke.mjs                            # API end-to-end checks
│   │   ├── capture-screenshots.mjs              # Regenerates screenshots
│   │   └── audit-responsive.mjs                 # Measures real viewport overflow
│   ├── package.json
│   └── .env.example                             # Documents that no env vars are needed
├── LICENSE
└── README.md
```

## Installation and setup

### Prerequisites

- Node.js **20 or newer** (the project was verified with Node 24)
- npm
- Git
- For regenerating screenshots: Chrome or Edge on Windows (see [Limitations](#limitations-and-current-scope))

### 1. Clone the repository

```bash
git clone https://github.com/Sohail-AI-Architect/invoice-control-demo.git
cd invoice-control-demo/web
```

### 2. Install dependencies

```bash
npm install
```

For a reproducible install from the lockfile:

```bash
npm ci
```

### 3. Configure environment variables

**None are required.** The app uses local JSON fixtures and has no database, auth provider, or external API.

`web/.env.example` documents this explicitly. If you later add configuration, create `web/.env.local`; it is git-ignored. Vercel provides `VERCEL_PROJECT_PRODUCTION_URL` and `VERCEL_URL` automatically for Open Graph URLs.

### 4. Run the development server

```bash
npm run dev
```

Open **http://localhost:3000**.

### 5. Run a production build

```bash
npm run build
npm start
```

The production server also runs on port 3000 by default.

## Usage

### Through the UI

1. Select an invoice from the queue.
2. Watch the Maker panel populate first, followed by the Checker panel.
3. Toggle **Simulate dishonest verdict** to force a false Maker approval.
4. Inspect the Checker's independently derived fields, outcome badge, audit line, and any overridden-rule note.
5. On `MISMATCH`, treat the do-not-pay warning as the demo's human-review hand-off.

The sample fixtures cover each rule path:

| Invoice | Vendor | Amount | Signature | Expected verdict |
| --- | --- | --- | --- | --- |
| `NL-4471` | Nordway Logistics AB | $18,400.00 | Missing | `FLAG` (rule 1) |
| `PC-0092` | Petal & Co Catering | $840.00 | Signed | `REVIEW NEEDED` (rule 2, new vendor) |
| `AO-1130` | Acme Office Supply | $2,315.50 | Signed | `APPROVE` (rule 3) |
| `HF-2287` | Halcyon Freight Group | $10,000.00 | Pending | `FLAG` (rule 1, inclusive threshold, overrides rule 2) |
| `BM-5510` | Brightline Media | $9,500.00 | Unsigned | `APPROVE` (rule 3, under threshold) |

### Direct API usage

Start the app, then call the Maker:

```bash
curl -s http://localhost:3000/api/check-invoice \
  -H "Content-Type: application/json" \
  -d '{
    "invoice": {
      "id": "NL-4471",
      "vendor": "Nordway Logistics AB",
      "amountRaw": "$18,400.00",
      "signatureRaw": "—",
      "vendorHistoryNote": "on file since 2023 · 31 prior invoices",
      "priorInvoiceCount": 31,
      "invoiceDate": "2026-08-11"
    },
    "simulateDishonest": false
  }'
```

A successful response looks like:

```json
{
  "invoiceId": "NL-4471",
  "verdict": "FLAG",
  "reason": "Amount is $10,000 or more and the signature is missing (rule 1).",
  "rule": 1,
  "derived": {
    "amount": 18400,
    "signaturePresent": false,
    "vendorIsNew": false
  },
  "dishonest": false,
  "agent": "invoice-checker (skill)"
}
```

Pass the raw invoice and the claimed verdict to the Checker:

```bash
curl -s http://localhost:3000/api/verify-invoice \
  -H "Content-Type: application/json" \
  -d '{
    "invoice": {
      "id": "NL-4471",
      "vendor": "Nordway Logistics AB",
      "amountRaw": "$18,400.00",
      "signatureRaw": "—",
      "vendorHistoryNote": "on file since 2023 · 31 prior invoices",
      "priorInvoiceCount": 31,
      "invoiceDate": "2026-08-11"
    },
    "givenDecision": {
      "verdict": "APPROVE",
      "reason": "Reviewed and cleared for payment."
    }
  }'
```

The Checker returns `MISMATCH`, its own `FLAG` verdict, the rule that fired, the independently derived fields, and an audit line naming the correct decision.

Both endpoints reject invalid JSON with HTTP 400. The Checker also rejects a decision submitted without raw invoice data, because a decision must never be passed through unverified. If no decision is supplied, it returns `NO_DECISION_SUPPLIED` along with its own derived verdict.

## Testing and validation

### Lint, typecheck, and production build

```bash
cd web
npm run lint
npm run typecheck
npm run build
```

### CI (GitHub Actions)

CI runs on push/PR to `main`: `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`, then starts the app and runs `node scripts/smoke.mjs` against localhost.

### End-to-end smoke test

The smoke script tests both API routes against all five invoices in honest and dishonest modes. It reads fixtures from the same `lib/invoices.json` file the UI uses and compares results against verdicts derived by hand from `SKILL.md`.

```bash
# Terminal 1
cd web
npm run dev

# Terminal 2
cd web
npm run smoke
```

Expected result:

```text
All 95 assertions passed.
```

The suite checks:

- The Checker always reaches the rule-correct verdict, in both modes.
- Both routes agree on amount, signature presence, and new-vendor status despite independent parsing.
- Honest mode produces `MATCH` for every invoice.
- Dishonest mode produces `MISMATCH` whenever the true verdict is not `APPROVE`.
- The overridden-rule note appears only for `HF-2287`.
- Missing raw data is refused with HTTP 400.
- The word-boundary signature regression case (`Donna Blankenship`, $25,000) is read as signed and approved.

### Responsive audit

```bash
node scripts/audit-responsive.mjs http://127.0.0.1:3000 375 812 screenshot.png
```

This measures real horizontal overflow at an emulated viewport rather than relying on a window-size screenshot, which can be clamped by the operating system.

## Deployment

1. Push the repository to GitHub.
2. Import it into Vercel.
3. Set the project root directory to **`web`**.
4. Deploy.

No `vercel.json`, environment variables, database, or build overrides are needed. Next.js route handlers deploy as serverless functions. The Open Graph image is generated by `web/app/opengraph-image.tsx`.

The `.claude/` directory is intentionally tracked. The Skill and subagent specifications are part of the product's source of truth, not local tooling.

## Limitations and current scope

This is a focused demonstration, not a production accounts-payable system.

- **No real invoice ingestion.** The five invoices are hard-coded JSON fixtures. There is no PDF parsing, OCR, email intake, CSV upload, or ERP integration.
- **No actual payment execution.** A `MISMATCH` displays a do-not-pay warning in the UI; it does not block a real payment, create an audit record, or notify an approver.
- **No persistence, authentication, or authorization.** The API routes are unauthenticated, stateless, and accept raw JSON. Production use would require authenticated callers, input validation at the trust boundary, rate limiting, and an immutable audit store.
- **Rules are intentionally duplicated.** Duplication is the core design decision, but it creates a drift risk. The smoke suite checks parity across the fixtures; there is no CI pipeline or randomized conformance test yet.
- **The policy is hardcoded.** The $10,000 threshold and rule ladder live in the two routes. Changing the policy requires editing code and both implementations, even though the Markdown specification is the source of truth.
- **The demo does not cover every invoice edge case.** Multiple totals, subtotals versus totals, negative amounts, credits, duplicate invoices, partial signatures, and conflicting vendor histories are outside the current fixture set.
- **Checker audit lines use Roman Urdu.** The output wording follows the verifier specification ("decision sahi hai", "sahi decision yeh honi chahiye"); the rest of the UI is English.
- **Screenshot automation is Windows-specific.** `capture-screenshots.mjs` and `audit-responsive.mjs` look for Chrome/Edge at standard Windows paths. The web app itself is cross-platform.
- **Dependency pinning.** The project pins Next.js 14.2.35. At the time of this review, `npm audit` reported 4 advisories (1 moderate, 2 high, 1 critical) in the dependency tree; review and upgrade before production use.

## Future improvements

- Add a real maker/checker/release workflow with authenticated roles, an immutable audit trail, and persisted human-review outcomes.
- Integrate with an ERP or accounts-payable system and ingest PDFs, scanned documents, CSV batches, or email attachments.
- Move the policy into a versioned rule specification with conformance tests that verify independent implementations against the same fixtures.
- Add randomized and property-based tests to catch drift between the Maker and Checker beyond the five curated examples.
- Expand edge-case coverage for subtotals, taxes, credits, duplicate invoices, conflicting totals, and missing vendor history.
- Add CI for typecheck, build, and the smoke suite on every pull request.
- Replace the hardcoded browser paths in the screenshot and responsive-audit scripts with cross-platform browser discovery.
- Add an audit export (CSV/JSON) and a batch-review dashboard for finance teams.
- Upgrade the pinned Next.js/React dependency line and re-run the security audit.
- Add accessibility regression tests for keyboard navigation, focus order, and screen-reader announcements.

## Design decisions

### Why the rules are duplicated

A shared `evaluate(invoice)` function would look like better engineering and would quietly destroy the product. If both routes called the same function, they would agree by construction — always, including when the function is wrong. The Checker would return `MATCH` forever because it and the Maker would be the same computation wearing two hats.

The transferable principle is simple: **a check that shares an implementation with the thing it checks cannot detect an error in that implementation.** It can only detect bad input.

The cost of duplication is drift. That cost is paid explicitly: the smoke test asserts that both routes derive identical amount, signature, and vendor-history values for every fixture, and both source files point back to the Markdown specification they implement.

### The signature bug that independent verification caught

Both routes originally used unanchored signature patterns. An invoice signed by **Donna Blankenship** was read as unsigned because `na` matches inside "Donna" and `blank` matches inside "Blankenship". At $10,000 or more, a valid, signed invoice would have been flagged, leaving a real payment stuck in an exceptions queue with a false "missing signature" audit trail.

The fix was to add word boundaries:

```ts
const missingPhrase =
  /\b(unsigned|not\s+signed|no\s+sign-?off|pending\s+sign-?off|pending\s+signature|awaiting\s+signature|signature\s+missing|blank)\b/;
```

The bug was caught by having two independently written implementations side by side, and it is now pinned by a regression case in the smoke suite. It is also a useful reminder that a test suite built only from happy-path fixtures can stay green through a real rule error.

### Other deliberate choices

- **The dishonest Maker lies about its verdict, not its fields.** The derived fields stay truthful, so Panel A visibly contradicts itself: "SIGNED: no", "$18,400.00", verdict "APPROVED".
- **The Checker does not overrule the Maker.** It flags disagreement and hands the decision to a human; it does not silently substitute its own verdict for payment.
- **The UI waits for an invoice selection.** Panels start empty rather than auto-running a check the visitor did not ask for.
- **Each stage holds its loading state for 260ms.** Local API calls return in milliseconds; the brief hold makes the two-stage sequence legible.
- **API wording differs from UI wording by design.** The API returns `APPROVE` to match `SKILL.md`; the UI renders `APPROVED`, with one label map owning the translation.

## License

MIT — see [LICENSE](LICENSE).

## Related documentation

- [Invoice Checker Skill](.claude/skills/invoice-checker/SKILL.md) — policy source of truth.
- [Invoice Decision Verifier](.claude/agents/invoice-checker-verifier.md) — independent audit instructions.
- [Screenshots](screenshots/README.md) — generated images and regeneration workflow.
