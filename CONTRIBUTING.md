# Contributing to How Did They Hack That?

Thank you for helping make cybersecurity concepts more visual, approachable, and accurate!

## Core Principles

1. **Defensive & Educational Only**: All packet captures, SQL statements, payloads, domains, IPs, and telemetry must be **100% synthetic** and run locally in the browser. Never include live exploit scripts, real credentials, or active targets.
2. **Zero-Build Static Architecture**: Every page must work both via static hosting (GitHub Pages) and local `file://` URLs with **zero external JavaScript dependencies** (use the self-hosted `assets/tailwind.min.css`, `assets/lucide.min.js`, and `assets/modules.js`).
3. **Historical Accuracy & Citations**: Real-world incident case studies must cover **both** the attacker's kill chain and how defenders actually responded, backed by reputable public sources (CISA/NCSC advisories, government reports, SEC/DOJ filings, or peer-reviewed/investigative analyses).

---

## Adding a New Module or Real-World Case Study

1. **Create the HTML deck**:
   - Attack Fundamentals (7 steps): `modules/<attack>_anatomy.html`
   - Real-World Case Studies (8 steps, including Incident Response): `incidents/<incident>_<year>.html`
   - Copy an existing file from the corresponding folder as a template so the header, CSP meta tag, favicon, OG tags, and responsive structure stay consistent.

2. **Use Local Assets Only**:
   ```html
   <link rel="icon" type="image/svg+xml" href="../assets/favicon.svg" />
   <link rel="stylesheet" href="../assets/tailwind.min.css" />
   <script src="../assets/lucide.min.js"></script>
   <script src="../assets/modules.js"></script>
   ```

3. **Wire Shared Lab Controllers**:
   - Call `window.initModuleNav('<id>', '../')` to automatically mount the module switcher, **Interface Styles** slide-out preview drawer, **Light / Dark** toggle, **Sources** button/modal (for case studies), skip link, and footer feedback link.
   - Call `window.initSimPauseController({ onPauseChange })` so learners can pause animations and lock lab controls while reading.
   - Call `window.HDHTProgress.recordSlide('<id>', idx, total)` (which also powers `#step-N` URL deep-linking) and `window.HDHTProgress.recordQuiz('<id>', score, total)`.

4. **Register in `assets/modules.js`**:
   - Add an entry to the `MODULES` array inside [`assets/modules.js`](./assets/modules.js) with `section: 'fundamentals'` or `section: 'incidents'`.
   - For real-world case studies, include a `sources` array (`{ title, org, url, note }`) so the **Sources & Further Reading** modal populates automatically.

5. **Rebuild Tailwind CSS (Only If Adding New Utility Classes)**:
   If your new module uses Tailwind utility classes not already present in [`assets/tailwind.min.css`](./assets/tailwind.min.css), regenerate the minified stylesheet with Tailwind CLI v3.4.17 scanning `*.html`, `modules/*.html`, `incidents/*.html`, and `assets/modules.js` (with `colors: { obsidian: '#070B14', panel: '#0F172A', card: '#162033' }`).

---

## Pre-PR Verification Checklist

Before opening a pull request, please verify:

- [ ] **Zero Console / Page Errors**: Check DevTools for JS errors, 404s, or CSP violations.
- [ ] **All 5 Interface Styles × Light & Dark Mode**: Spot-check Cyber Lab, Field Guide, Matrix, Japanese, and Fun—including canvas readability.
- [ ] **Pause / Resume**: Confirm pausing halts traffic, clears active packets, and locks `#slide-controls` + `#btn-reset-slide`.
- [ ] **Deep-Linking**: Confirm opening `#step-4` jumps straight to Step 4 and navigating updates the URL hash.
- [ ] **Mobile & Keyboard Accessibility**: Test at `375px` width (no horizontal scroll) and verify `Tab` / `Escape` navigation in modals and drawers.

## Reporting Inaccuracies or Ideas

Spotted a technical inaccuracy or want to propose a new module or historical breach? Please [open a GitHub Issue](https://github.com/Stucke03/How_Did_They_Hack_That/issues).
