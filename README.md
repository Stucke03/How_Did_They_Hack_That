# How Did They Hack That?

![How Did They Hack That? — Interactive Cybersecurity Attack & Defense Labs](./assets/og-preview.png)

An interactive, browser-based cybersecurity learning suite that breaks down how common cyberattacks and historical real-world breaches work under the hood—and how layered defenses and incident response stop them.

Every module follows a consistent **interactive slide-deck format** pairing a live HTML5 Canvas simulation, real-time synthetic telemetry, hands-on lab controls (with a **Pause / Resume** toggle for distraction-free reading), a dynamic technical log inspector, `#step-N` deep-linking, and a Knowledge Check quiz—running **100% locally with zero third-party JavaScript**.

---

## Learning Modules

Open [`index.html`](./index.html) to launch the **Navigation Hub**, filter by category, track your progress, preview interface styles, and swap seamlessly between modules (you can also switch directly between modules using the top-left **Modules** switcher inside any lab).

### Attack Anatomy Fundamentals

| # | Module | Category | CIA Triad Target | Key Concepts Covered | File |
|---|---|---|---|---|---|
| 01 | **DDoS Anatomy** | Network | Availability | IoT botnets, C2 triggers, UDP/SYN/HTTP floods, Anycast scrubbing & WAF | [`ddos_anatomy_interactive_educational_slide_deck.html`](./ddos_anatomy_interactive_educational_slide_deck.html) |
| 02 | **SQL Injection (SQLi)** | Web Application | Confidentiality · Integrity | Input probing, error leaks, auth bypass, `UNION` dumps, blind SQLi, parameterized queries | [`modules/sqli_anatomy.html`](./modules/sqli_anatomy.html) |
| 03 | **Cross-Site Scripting (XSS)** | Web Application | Confidentiality · Integrity | Stored, Reflected & DOM XSS, session cookie theft, output encoding, CSP & `HttpOnly` | [`modules/xss_anatomy.html`](./modules/xss_anatomy.html) |
| 04 | **Phishing & Credential Harvesting** | Human & Endpoint | Confidentiality · Access | Lookalike domains, AitM reverse proxies, MFA session capture, BEC, DMARC & FIDO2 passkeys | [`modules/phishing_anatomy.html`](./modules/phishing_anatomy.html) |
| 05 | **Man-in-the-Middle (MitM)** | Network | Confidentiality · Integrity | LAN discovery, ARP cache poisoning, SSL stripping, tampering, TLS 1.3, HSTS & VPNs | [`modules/mitm_anatomy.html`](./modules/mitm_anatomy.html) |
| 06 | **Ransomware Attack Lifecycle** | Human & Endpoint | Availability · Confidentiality | Initial foothold, shadow-copy wipe, lateral SMB spread, double extortion, EDR & 3-2-1 immutable backups | [`modules/ransomware_anatomy.html`](./modules/ransomware_anatomy.html) |

### Real-World Cyber Attacks (Case Studies)

Historical incident breakdowns that trace both **how attackers executed the intrusion** and **how defenders actually responded** in the field, paired with curated public **Sources & Further Reading** (CISA, DOJ, UK NCSC, SEC, GAO, Congressional & vendor reports).

| Case | Incident | Year | Impact | Key Concepts &amp; Response Covered | File |
|---|---|---|---|---|---|
| RW-01 | **2017 NotPetya Incident** | 2017 | $10B+ Global Damage | M.E.Doc supply-chain backdoor, EternalBlue + Mimikatz worm, fake-ransomware MBR wiper, physical WAN severance, Ghana offline DC recovery, `perfc` vaccine & Posteo takedown | [`incidents/notpetya_2017.html`](./incidents/notpetya_2017.html) |
| RW-02 | **2010 Stuxnet** | 2010 | ~1,000 Centrifuges Ruined | USB air-gap jump (`CVE-2010-2568`), 4 Windows zero-days, stolen certs, Siemens S7-315 PLC rootkit, 21s SCADA sensor replay, VirusBlokAda discovery & OT hardening | [`incidents/stuxnet_2010.html`](./incidents/stuxnet_2010.html) |
| RW-03 | **2017 Equifax Breach** | 2017 | 147.9M Records Exposed | Missed Apache Struts patch (`CVE-2017-5638`), plaintext DB credentials, 19-month expired SSL inspection cert, 76-day exfiltration, cert-renewal discovery & crisis response | [`incidents/equifax_2017.html`](./incidents/equifax_2017.html) |
| RW-04 | **2021 Colonial Pipeline** | 2021 | 45% East Coast Fuel Halted | Reused password on password-only legacy VPN, DarkSide IT billing encryption, 6-day precautionary pipeline shutdown, $4.4M BTC ransom & historic FBI 63.7 BTC seizure | [`incidents/colonial_pipeline_2021.html`](./incidents/colonial_pipeline_2021.html) |
| RW-05 | **2023 MGM Resorts** | 2023 | $100M+ · 10-Day Outage | LinkedIn OSINT + 10-minute IT help-desk vishing call, Okta Super Admin takeover, 100+ VMware ESXi hypervisors encrypted, refusing ransom ($0 paid) & 10-day clean rebuild | [`incidents/mgm_resorts_2023.html`](./incidents/mgm_resorts_2023.html) |

---

## Consistent Multi-Stage Module Flow

Each fundamental module walks through 7 stages (`Baseline → Recon → Positioning/Weaponization → Delivery → Active Exploit → Impact → Defense in Depth`), while real-world case studies add a dedicated **Incident Response** stage:

1. **Baseline & Context**: Understand healthy operations and trust boundaries before compromise.
2. **Reconnaissance / Supply-Chain Setup**: Observe how attackers map targets or infiltrate trusted infrastructure.
3. **Weaponization & Trigger**: See how payloads, botnets, lookalike proxies, or malicious updates are staged and launched.
4. **Propagation & Active Exploitation**: Experiment with interactive controls while live telemetry reacts in real time.
5. **Impact & Fallout**: Inspect concrete operational, confidentiality, integrity, or availability consequences.
6. **Real-World Incident Response** *(Case Studies)*: Explore how defenders actually contained the breach and recovered under crisis conditions.
7. **Defense in Depth & Knowledge Check**: Toggle modern security controls on and off to verify impact, then complete the interactive quiz.

### Built-In Lab Features
- **Live Canvas Visualization + Pause/Resume**: 60 fps animated network, query, browser DOM, routing, and enterprise topologies, with a **Pause** button that halts traffic animation and locks lab settings until resumed.
- **Interactive Lab Controls & Technical Inspector**: Per-slide sliders, payload selectors, attack triggers, incident-response toggles, defense controls, and live synthetic forensic logs.
- **5 Interface Styles + Slide-Out Preview Drawer & Light/Dark Mode**: Open the slide-out **Interface Styles** side view anytime to preview and switch between **Cyber Lab**, **Field Guide**, **Matrix** (falling green digital rain), **Japanese** (drifting cherry blossoms, samurai serenity & humility), and **Fun** (CoolMath skate-graffiti takeover)—each supporting **Light Mode** and **Dark Mode** with automatic Canvas 2D color adaptation.
- **URL Deep-Linking (`#step-N`) & Progress Tracking**: Link directly to any slide (e.g. `incidents/notpetya_2017.html#step-6`), navigate via `←` / `→` keys, and track quiz completion automatically in `localStorage`.
- **Self-Hosted, Offline-Ready & Accessible**: Zero third-party JavaScript (precompiled `tailwind.min.css` + self-hosted `lucide.min.js`), strict Content Security Policy (`connect-src 'none'`), lazy-loaded layout fonts, skip-to-content link, modal/drawer keyboard focus traps, and 375px mobile support.

---

## Running Locally

No build step or package installation is required—all modules are static HTML/CSS/JS files.

- **Option 1 — Open directly**: Double-click [`index.html`](./index.html) in your browser.
- **Option 2 — Serve locally**:
  ```bash
  python3 -m http.server 8080
  ```
  Then open `http://localhost:8080`.
- **Option 3 — GitHub Pages**: Enable GitHub Pages on the `main` branch root (`/`) to publish the entire interactive suite directly from this repository.

---

## Project Structure

```text
How_Did_They_Hack_That/
├── index.html                                           # Main Navigation Hub (Fundamentals + Real-World Attacks)
├── 404.html                                             # Themed 404 recovery page
├── ddos_anatomy_interactive_educational_slide_deck.html # Module 01: DDoS Anatomy
├── assets/
│   ├── modules.js                                       # Module catalog, progress, 5-style drawer, ambient animations, sources modal, deep-linking & a11y
│   ├── theme.css                                        # 5-layout × Light/Dark theme stylesheet, drawer, sources modal & mobile polish
│   ├── tailwind.min.css                                 # Precompiled production Tailwind CSS (27 KB)
│   ├── lucide.min.js                                    # Self-hosted Lucide icons (zero external JS)
│   ├── favicon.svg                                      # SVG favicon
│   └── og-preview.png                                   # 1200×630 Open Graph / social share banner
├── modules/
│   ├── sqli_anatomy.html                                # Module 02: SQL Injection Anatomy
│   ├── xss_anatomy.html                                 # Module 03: Cross-Site Scripting (XSS) Anatomy
│   ├── phishing_anatomy.html                            # Module 04: Phishing & Credential Harvesting Anatomy
│   ├── mitm_anatomy.html                                # Module 05: Man-in-the-Middle (MitM) Anatomy
│   └── ransomware_anatomy.html                          # Module 06: Ransomware Attack Lifecycle Anatomy
├── incidents/
│   ├── notpetya_2017.html                               # Case RW-01: 2017 NotPetya Incident & Response
│   ├── stuxnet_2010.html                                # Case RW-02: 2010 Stuxnet Air-Gapped OT Sabotage
│   ├── equifax_2017.html                                # Case RW-03: 2017 Equifax Apache Struts Breach
│   ├── colonial_pipeline_2021.html                      # Case RW-04: 2021 Colonial Pipeline Attack
│   └── mgm_resorts_2023.html                            # Case RW-05: 2023 MGM Resorts Help-Desk Vishing
├── CONTRIBUTING.md                                      # Guidelines for contributing new labs or case studies
├── LICENSE                                              # MIT License
└── README.md
```

---

## Contributing & License

Contributions, technical corrections, and new case study suggestions are welcome—see [`CONTRIBUTING.md`](./CONTRIBUTING.md) or [open an issue](https://github.com/Stucke03/How_Did_They_Hack_That/issues). Released under the [MIT License](./LICENSE).

## Educational Disclaimer

All simulations, packet flows, SQL statements, payloads, and logs in this repository are **100% synthetic and run locally in the browser for defensive cybersecurity education**. Nothing in this project performs real network scanning, exploitation, or traffic generation.
