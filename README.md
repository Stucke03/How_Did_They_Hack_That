# How Did They Hack That?

An interactive, browser-based cybersecurity learning suite that breaks down how common cyberattacks and exploits work under the hood—and how layered defenses stop them.

Every module follows a consistent **7-stage interactive slide-deck format** pairing a live HTML5 Canvas simulation, real-time synthetic telemetry, hands-on lab controls, a dynamic technical log inspector, and a Knowledge Check quiz.

---

## Learning Modules

Open [`index.html`](./index.html) to launch the **Navigation Hub**, filter by attack surface, track your progress, and swap seamlessly between modules (you can also switch directly between modules using the top-left **Modules** switcher inside any lab).

| # | Module | Category | CIA Triad Target | Key Concepts Covered | File |
|---|---|---|---|---|---|
| 01 | **DDoS Anatomy** | Network | Availability | IoT botnets, C2 triggers, UDP/SYN/HTTP floods, Anycast scrubbing & WAF | [`ddos_anatomy_interactive_educational_slide_deck.html`](./ddos_anatomy_interactive_educational_slide_deck.html) |
| 02 | **SQL Injection (SQLi)** | Web Application | Confidentiality · Integrity | Input probing, error leaks, auth bypass, `UNION` dumps, blind SQLi, parameterized queries | [`modules/sqli_anatomy.html`](./modules/sqli_anatomy.html) |
| 03 | **Cross-Site Scripting (XSS)** | Web Application | Confidentiality · Integrity | Stored, Reflected & DOM XSS, session cookie theft, output encoding, CSP & `HttpOnly` | [`modules/xss_anatomy.html`](./modules/xss_anatomy.html) |
| 04 | **Phishing & Credential Harvesting** | Human & Endpoint | Confidentiality · Access | Lookalike domains, AitM reverse proxies, MFA session capture, BEC, DMARC & FIDO2 passkeys | [`modules/phishing_anatomy.html`](./modules/phishing_anatomy.html) |
| 05 | **Man-in-the-Middle (MitM)** | Network | Confidentiality · Integrity | LAN discovery, ARP cache poisoning, SSL stripping, tampering, TLS 1.3, HSTS & VPNs | [`modules/mitm_anatomy.html`](./modules/mitm_anatomy.html) |
| 06 | **Ransomware Attack Lifecycle** | Human & Endpoint | Availability · Confidentiality | Initial foothold, shadow-copy wipe, lateral SMB spread, double extortion, EDR & 3-2-1 immutable backups | [`modules/ransomware_anatomy.html`](./modules/ransomware_anatomy.html) |

---

## Consistent 7-Stage Module Flow

Each module walks the learner through the full lifecycle of an attack using the same interactive layout:

1. **Step 1 — Normal Baseline Operations**: Understand healthy traffic, queries, or workflows before anything goes wrong.
2. **Step 2 — Reconnaissance & Probing**: Observe how attackers map targets, test inputs, or set up infrastructure.
3. **Step 3 — Weaponization / Positioning**: See how payloads, botnets, lookalike proxies, or poisoned caches are staged.
4. **Step 4 — Delivery & Trigger**: Watch the exploit reach the target or trigger across systems.
5. **Step 5 — Active Exploitation**: Experiment with interactive sliders and toggles while live telemetry reacts in real time.
6. **Step 6 — Impact & Compromise**: Inspect concrete operational, confidentiality, integrity, or availability consequences.
7. **Step 7 — Defense in Depth (Mitigation)**: Toggle real-world security controls on and off to verify how layered defenses stop the attack, then take the **Knowledge Check Quiz**.

### Built-In Lab Features
- **Live Canvas Visualization**: 60 fps animated network, query, browser DOM, routing, and enterprise topologies.
- **Interactive Lab Controls**: Per-slide sliders, payload selectors, attack triggers, and defense toggles.
- **Technical Inspector**: Live synthetic logs (packet captures, raw SQL queries, DOM trees, SMTP headers, ARP tables, and EDR telemetry).
- **Navigation & Progress Tracking**: Top-bar **Modules** hub button, one-click **Swap Module** dropdown, keyboard `←` / `→` slide navigation, and automatic `localStorage` progress & quiz score tracking.

---

## Running Locally

No build step or package installation is required—all modules are static HTML/JS files.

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
├── index.html                                         # Main Navigation Hub & module catalog UI
├── ddos_anatomy_interactive_educational_slide_deck.html  # Module 01: DDoS Anatomy
├── assets/
│   └── modules.js                                     # Shared module registry, progress storage & nav switcher
├── modules/
│   ├── sqli_anatomy.html                              # Module 02: SQL Injection Anatomy
│   ├── xss_anatomy.html                               # Module 03: Cross-Site Scripting (XSS) Anatomy
│   ├── phishing_anatomy.html                          # Module 04: Phishing & Credential Harvesting Anatomy
│   ├── mitm_anatomy.html                              # Module 05: Man-in-the-Middle (MitM) Anatomy
│   └── ransomware_anatomy.html                        # Module 06: Ransomware Attack Lifecycle Anatomy
└── README.md
```

### Adding a New Module
1. Create a new 7-step interactive deck in `modules/<attack>_anatomy.html` following the existing layout and include `<script src="../assets/modules.js"></script>`.
2. Call `window.initModuleNav('<id>', '../')` on load and hook `HDHTProgress.recordSlide(...)` and `HDHTProgress.recordQuiz(...)`.
3. Register the module entry in `MODULES` inside [`assets/modules.js`](./assets/modules.js)—it will automatically appear on the Navigation Hub and in every module's Swap Module dropdown.

---

## Educational Disclaimer

All simulations, packet flows, SQL statements, payloads, and logs in this repository are **100% synthetic and run locally in the browser for defensive cybersecurity education**. Nothing in this project performs real network scanning, exploitation, or traffic generation.
