# ADR 0001: TypeScript + Vite without a UI Framework

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

The v1 codebase consisted of 11 standalone HTML files (12,500+ lines of duplicated DOM, state, quiz, and Canvas 2D code) plus a 2,100-line global script (`assets/modules.js`). To support executable simulations (`v2.1`) and a SOC workbench (`v2.2`), we needed strict typing, modular code splitting, and automated testing.

We evaluated three stacks:
1. Plain ES modules with JSDoc (no build step).
2. TypeScript + Vite + vanilla DOM / Canvas 2D.
3. TypeScript + Vite + React.

## Decision

Adopt **TypeScript + Vite with vanilla DOM and Canvas 2D** (no UI framework).

## Consequences

- **Positive:** Strict compile-time checking across lesson state, simulations, and future query/Sigma parsers; tiny runtime bundles (zero virtual DOM overhead); direct, frictionless integration with `CanvasRenderingContext2D`, WebAssembly (`sql.js`), and sandboxed `<iframe>` elements.
- **Positive:** Vite's multi-page build + virtual HTML plugin preserves every legacy URL (`modules/*.html`, `incidents/*.html`) with zero duplicated HTML.
- **Trade-off:** Interactive views (such as the upcoming SOC log table and rule editor) require careful DOM helper abstractions rather than JSX components.
