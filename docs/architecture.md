# Architecture

*How Did They Hack That?* is a static, client-side cybersecurity learning platform built with **TypeScript**, **Vite**, **Tailwind CSS**, and **Zod**. Every lesson runs 100% in the browser under a strict Content Security Policy (`connect-src 'none'`).

## System Overview

```mermaid
flowchart TD
  subgraph Content["Content Layer (src/lessons/)"]
    CAT[catalog.ts<br/>Metadata, ATT&CK IDs, Sources]
    REG[registry.ts<br/>Lazy Dynamic Imports]
    L["<id>/lesson.ts<br/>Slides, Controls, Telemetry, Quiz"]
    S["<id>/scene.ts<br/>Canvas 2D Topology"]
  end

  subgraph Schema["Validation (src/schema/)"]
    ZOD[lesson.schema.ts<br/>TypeScript types + Zod invariants]
  end

  subgraph Engine["Shared Lesson Engine (src/engine/)"]
    DECK[deck.ts<br/>Shell, Slide Router, Keyboard, #step-N]
    CTRL[controls.ts<br/>Choice, Action, Slider, Toggle]
    CANV[canvas.ts<br/>DPR Canvas, RAF Loop, Toast]
    QUIZ[quiz.ts<br/>Modal + Focus Trap]
    NAV[nav.ts<br/>Switcher + Sources Modal]
    PAUSE[pause.ts<br/>Freeze Traffic & Lock Controls]
    THEME[theme.ts<br/>Light/Dark + Canvas Color Adapter]
    PROG[progress.ts<br/>localStorage + URL Hash]
  end

  subgraph Build["Vite Multi-Page Build"]
    PLUG[vite-plugins/lesson-pages.ts<br/>Virtual HTML Generator]
    DIST["dist/<br/>index.html, 404.html, modules/*.html, incidents/*.html"]
  end

  CAT --> PLUG --> DIST
  CAT --> NAV
  REG --> DECK
  L --> DECK
  S --> CANV
  ZOD -. validates .-> CAT & L
  DECK --> CTRL & CANV & QUIZ & NAV & PAUSE & THEME & PROG
```

## Key Design Principles

1. **Zero HTML duplication.** All 11 lesson pages share one HTML template inside [`vite-plugins/lesson-pages.ts`](../vite-plugins/lesson-pages.ts) and one TypeScript entrypoint ([`src/main-lesson.ts`](../src/main-lesson.ts)). The plugin emits the exact legacy file paths (`modules/sqli_anatomy.html`, `incidents/notpetya_2017.html`, `ddos_anatomy_interactive_educational_slide_deck.html`) so bookmarked links and `#step-N` deep links never break.
2. **Code-split by lesson.** [`src/lessons/registry.ts`](../src/lessons/registry.ts) uses dynamic `import()` so opening SQLi only downloads the SQLi chunk plus the small shared engine.
3. **Compile-time + runtime schema enforcement.** [`defineLesson<TState>()`](../src/schema/lesson.schema.ts) guarantees type safety between each lesson's state, controls, inspector logs, telemetry, and canvas scene. `npm run validate:lessons` additionally validates every lesson with Zod (slide counts, MITRE ATT&CK technique ID regex, quiz answer bounds, and incident forensic sources) and smoke-tests every slide's inspector and telemetry output.
4. **Automatic Light-mode Canvas adaptation.** Lesson scenes draw against the dark cyber-lab palette. In Light mode, [`patchCanvasForTheme()`](../src/engine/theme.ts) intercepts `CanvasRenderingContext2D` color setters and translates colors to high-contrast light equivalents without per-lesson theme branching.
5. **Strict Content Security Policy.** Every generated page ships `script-src 'self'; connect-src 'none'; object-src 'none'`. Icons (`lucide`) and styles (`tailwindcss`) are tree-shaken and bundled at build time—zero third-party JavaScript is loaded at runtime.

## Slide Render Lifecycle

1. User clicks **Next**, presses `→`, clicks a step dot, or navigates to `#step-N`.
2. [`deck.ts`](../src/engine/deck.ts) updates `currentSlide`, clears transient canvas particles, and renders the slide narrative, MITRE ATT&CK badges, and inline-code-formatted bullets.
3. `lesson.renderControls()` populates `#slide-controls` using the declarative builders in [`controls.ts`](../src/engine/controls.ts); `pauseCtrl.sync()` locks them if the simulation is paused.
4. `slide.getInspectorLog(state)` updates the technical inspector, and `lesson.computeTelemetry(state, slideIndex)` updates the 4-card telemetry strip.
5. `ProgressStore.recordSlide()` persists `maxSlide` to `localStorage` (`hdht_progress_v1`) and updates the URL hash via `history.replaceState`.

## Architecture Decision Records

- [ADR 0001 — TypeScript + Vite without a UI framework](./adr/0001-typescript-vite-no-framework.md)
- [ADR 0002 — Lessons as typed data modules](./adr/0002-lessons-as-typed-data.md)
- [ADR 0003 — Drop direct `file://` support in favor of a build step](./adr/0003-drop-file-protocol-support.md)
