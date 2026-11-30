# How Did They Hack That?

[![Live Demo](https://img.shields.io/badge/demo-GitHub%20Pages-0284c7?style=flat-square)](https://stucke03.github.io/How_Did_They_Hack_That/)
[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a?style=flat-square)](./LICENSE)

An interactive, browser-based cybersecurity learning suite that breaks down how common attacks and historical real-world breaches work—and how layered defenses and incident response stop them.

**[Launch the live labs →](https://stucke03.github.io/How_Did_They_Hack_That/)**

![How Did They Hack That? — Interactive Cybersecurity Attack & Defense Labs](./public/assets/og-preview.png)

## What You Learn

Every module follows a consistent multi-stage flow (`Baseline → Recon → Delivery → Exploitation → Impact → [Incident Response] → Defense in Depth`) pairing a live HTML5 Canvas visualization, interactive controls with Pause/Resume, a technical log inspector, `#step-N` deep-linking, and a Knowledge Check quiz.

### Attack Anatomy Fundamentals

| # | Module | Category | CIA Target | Key Concepts |
|---|---|---|---|---|
| 01 | **DDoS Anatomy** | Network | Availability | Botnets, C2 triggers, UDP/SYN/HTTP floods, Anycast scrubbing, WAF |
| 02 | **SQL Injection (SQLi)** | Web Application | Confidentiality · Integrity | Error probing, auth bypass, `UNION` dumps, blind SQLi, parameterized queries |
| 03 | **Cross-Site Scripting (XSS)** | Web Application | Confidentiality · Integrity | Stored/Reflected/DOM XSS, session theft, output encoding, CSP, `HttpOnly` |
| 04 | **Phishing & Credential Harvesting** | Human & Endpoint | Confidentiality · Access | Lookalike domains, AitM reverse proxies, MFA capture, BEC, DMARC, FIDO2 |
| 05 | **Man-in-the-Middle (MitM)** | Network | Confidentiality · Integrity | LAN discovery, ARP poisoning, SSL stripping, TLS 1.3, HSTS |
| 06 | **Ransomware Attack Lifecycle** | Human & Endpoint | Availability · Confidentiality | Initial foothold, shadow-copy wipe, SMB spread, double extortion, EDR, 3-2-1 backups |

### Real-World Cyber Attacks

Historical case studies tracing both **how attackers executed the intrusion** and **how defenders actually responded**, backed by public advisories and filings (CISA, DOJ, UK NCSC, SEC, GAO).

| Case | Incident | Year | Impact | Key Concepts & Response |
|---|---|---|---|---|
| RW-01 | **2017 NotPetya** | 2017 | \$10B+ Global Damage | M.E.Doc supply-chain backdoor, EternalBlue + Mimikatz worm, MBR wiper, WAN severance, offline DC recovery |
| RW-02 | **2010 Stuxnet** | 2010 | ~1,000 Centrifuges Ruined | USB air-gap jump (`CVE-2010-2568`), 4 zero-days, Siemens S7-315 PLC rootkit, 21s sensor replay |
| RW-03 | **2017 Equifax Breach** | 2017 | 147.9M Records Exposed | Unpatched Apache Struts (`CVE-2017-5638`), expired SSL inspection cert, 76-day exfiltration |
| RW-04 | **2021 Colonial Pipeline** | 2021 | 45% East Coast Fuel Halted | Reused password on legacy VPN without MFA, DarkSide billing encryption, pipeline shutdown, FBI BTC seizure |
| RW-05 | **2023 MGM Resorts** | 2023 | \$100M+ · 10-Day Outage | Help-desk vishing, Okta Super Admin takeover, ESXi encryption, refusing ransom, clean rebuild |

## Running Locally

Built with **TypeScript**, **Vite**, **Tailwind CSS**, and **Zod** (strict CSP `connect-src 'none'`, zero third-party JavaScript).

```bash
npm ci
npm run dev               # Start local Vite dev server
npm run typecheck         # TypeScript strict check
npm run validate:lessons  # Zod schema + runtime smoke validation
npm run build             # Build production multi-page site into dist/
```

## Architecture Overview

- `src/engine/` — Shared lesson runner (`deck.ts`), declarative lab controls, Canvas 2D stage, Knowledge Check quiz modal, Pause/Resume controller, Light/Dark theme + Canvas color adapter, and progress persistence.
- `src/schema/lesson.schema.ts` — Compile-time `defineLesson<TState>()` types and runtime Zod validation (slide invariants, MITRE ATT&CK technique IDs, quiz bounds, forensic sources).
- `src/lessons/` — One typed folder per lesson (`lesson.ts` + `scene.ts`), code-split via `registry.ts`, with metadata in `catalog.ts`.
- `vite-plugins/lesson-pages.ts` — Generates all 11 lesson HTML pages at their canonical URLs from a single template.

See [`docs/architecture.md`](./docs/architecture.md) for diagrams and ADRs, or [`docs/adding-a-lesson.md`](./docs/adding-a-lesson.md) to add a new lab.

## Roadmap

Development is tracked in GitHub Milestones:

1. **[v2.0 Foundations](https://github.com/Stucke03/How_Did_They_Hack_That/milestone/1)** — Single Light/Dark theme, shared TypeScript + Vite lesson engine (replacing duplicated HTML), Vitest + Playwright + axe + Lighthouse CI.
2. **[v2.1 Real Simulations](https://github.com/Stucke03/How_Did_They_Hack_That/milestone/2)** — Real in-browser exploit sandboxes: SQLite via WebAssembly (`sql.js`) for SQLi, sandboxed `iframe` + real CSP for XSS, RFC 5322 email header / DMARC analyzer, and an ARP state machine.
3. **[v2.2 SOC Workbench](https://github.com/Stucke03/How_Did_They_Hack_That/milestone/3)** — Blue-team investigation mode: deterministic Sysmon/Windows/Zeek/Okta telemetry, KQL-style query language, Sigma-subset detection rule editor with precision/recall scoring, and MITRE ATT&CK Navigator export.

## Contributing & License

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) or [open an issue](https://github.com/Stucke03/How_Did_They_Hack_That/issues). Released under the [MIT License](./LICENSE).

> **Educational Disclaimer:** All traffic, payloads, and logs in this repository are synthetic and run locally in the browser for defensive cybersecurity education.
