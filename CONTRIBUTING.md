# Contributing to How Did They Hack That?

Thank you for helping make cybersecurity concepts more visual, accurate, and approachable!

## Core Principles

1. **Defensive & Educational Only**: All packet captures, SQL statements, payloads, domains, IPs, and telemetry must be **100% synthetic** and run locally in the browser. Never include live exploit scripts, real credentials, or active targets.
2. **Typed & Schema-Validated**: Every lesson is a TypeScript module under `src/lessons/<id>/` validated by Zod (`src/schema/lesson.schema.ts`). Zero third-party runtime JavaScript; strict CSP (`connect-src 'none'`).
3. **Historical Accuracy & Citations**: Real-world incident case studies must cover **both** the attacker's kill chain and how defenders actually responded, backed by reputable public sources (CISA/NCSC advisories, government reports, SEC/DOJ filings, or peer-reviewed/investigative analyses).

---

## Local Development

```bash
npm ci
npm run dev               # Local dev server with HMR
npm run typecheck         # Strict TypeScript check
npm run validate:lessons  # Zod schema + runtime smoke validation
npm run build             # Production multi-page build -> dist/
npm run preview           # Preview the built dist/ bundle
```

## Adding a New Module or Case Study

See the step-by-step guide in [`docs/adding-a-lesson.md`](./docs/adding-a-lesson.md) and the system overview in [`docs/architecture.md`](./docs/architecture.md).

---

## Pre-PR Verification Checklist

Before opening a pull request, please verify:

- [ ] `npm run typecheck`, `npm run validate:lessons`, and `npm run build` all pass.
- [ ] **Zero Console / Page / CSP Errors** in DevTools across modified pages.
- [ ] **Light & Dark Mode**: Spot-check both modes, including Canvas readability.
- [ ] **Pause / Resume**: Confirm pausing halts traffic, clears active packets, and locks controls.
- [ ] **Deep-Linking**: Confirm opening `#step-4` jumps straight to Step 4 and navigating updates the URL hash.
- [ ] **Mobile & Keyboard Accessibility**: Test at `375px` width (no horizontal scroll) and verify `Tab` / `Escape` navigation in modals.

## Reporting Inaccuracies or Ideas

Spotted a technical inaccuracy or want to propose a new module or historical breach? Please [open a GitHub Issue](https://github.com/Stucke03/How_Did_They_Hack_That/issues).
