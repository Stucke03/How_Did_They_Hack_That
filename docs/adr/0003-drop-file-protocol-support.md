# ADR 0003: Drop Direct `file://` Protocol Support

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

v1 worked by double-clicking `index.html` directly from disk (`file://`). However, modern ES module imports (`<script type="module">`), Vite code-splitting, and WebAssembly loading (`sql.js` in v2.1) are blocked by browser CORS policies under `file://`.

## Decision

Require `npm run dev` (or `npm run build && npm run preview`) for local development, and publish production builds to GitHub Pages via `.github/workflows/deploy.yml` instead of serving raw files from `main`.

## Consequences

- **Positive:** Enables ES modules, tree-shaken icons, Tailwind compilation from source, WebAssembly sandboxes, and automated CI checks prior to deployment.
- **Positive:** Relative asset paths (`base: './'`) ensure `dist/` works identically on GitHub Pages (`/How_Did_They_Hack_That/`) and any local HTTP server.
- **Trade-off:** Users can no longer double-click `index.html` from a cloned repo without running Vite or serving `dist/`. The live GitHub Pages site remains one click away with zero local setup.
