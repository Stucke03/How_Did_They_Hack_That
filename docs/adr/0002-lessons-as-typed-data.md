# ADR 0002: Lessons as Typed Data Modules

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

In v1, educational content (slide narratives, bullets, quiz questions, inspector outputs) was interleaved with DOM rendering, keyboard shortcuts, and quiz modal code inside every HTML file. Any UI fix had to be repeated 11 times.

## Decision

Represent every lesson as a typed TypeScript module (`src/lessons/<id>/lesson.ts` + `scene.ts`) constructed via `defineLesson<TState>()` and validated at build/test time against a Zod schema (`src/schema/lesson.schema.ts`).

We chose typed TypeScript modules over pure JSON/YAML because each slide's technical inspector (`getInspectorLog(state)`), telemetry formulas, and Canvas 2D scene depend on typed state functions.

## Consequences

- **Positive:** Eliminates ~10,000 lines of duplicated UI, navigation, quiz, and boilerplate code.
- **Positive:** `npm run validate:lessons` catches broken MITRE ATT&CK IDs, missing incident sources, mismatched slide counts, and out-of-bounds quiz answers before merge.
- **Positive:** Adding a new lesson requires one folder and one registry line—no HTML or engine changes.
