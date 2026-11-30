import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import {
  createEquifaxScene,
  getEquifaxHardeningStrength,
  getEquifaxIrStrength,
  type EquifaxState,
} from './scene';

export const equifaxLesson = defineLesson<EquifaxState>({
  meta: getLessonMeta('equifax_2017'),
  pageDescription:
    'Interactive 8-step case study of the 2017 Equifax breach: Apache Struts CVE-2017-5638 RCE, plaintext DB creds, 19-month expired SSL inspection cert, 147.9M records exposed, incident response, and patching governance.',
  headerBadge: 'CASE STUDY',
  stageLabel: 'ACIS PORTAL // 76-DAY EXFIL STAGE',
  legend: [
    { label: 'Normal', dotClass: 'bg-sky-400' },
    { label: 'RCE / Pivot', dotClass: 'bg-amber-400' },
    { label: 'PII Exfil', dotClass: 'bg-rose-500' },
    { label: 'Detected', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Historical educational case study based on the U.S. House Oversight Report & GAO findings on the 2017 Equifax breach. All telemetry is synthetic.',
  createInitialState: () => ({
    rceCmd: 'whoami && id',
    dwellDays: 76,
    certRenewed: true,
    ir: { containment: true, disclosure: true, overhaul: true },
    hardening: { sbomPatch: true, segVault: true, certDlp: true },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // MISSED PATCH',
      category: 'March 2017 · Governance Failure',
      bulletsTitle: 'A Known Vulnerability Left Unpatched',
      badgeColor: 'sky',
      title: 'The Missed Apache Struts Patch',
      summary:
        'On March 7, 2017, Apache disclosed a critical Remote Code Execution flaw (`CVE-2017-5638`, CVSS 10.0) in the Apache Struts 2 Java web framework—and released a patch the same day. US-CERT alerted Equifax on March 8, yet an incomplete asset inventory caused Equifax’s March 15 vulnerability scan to miss its public ACIS credit-dispute portal.',
      bullets: [
        'The vulnerability was NOT a zero-day—a fix existed 2 full months before the breach began!',
        'Equifax lacked a complete Software Bill of Materials (SBOM) or accurate inventory of where Struts 2 ran.',
        'Compounding the risk, Equifax’s SSL traffic-inspection certificate had quietly expired 19 months earlier—leaving encrypted traffic blind.',
      ],
      inspectorTitle: 'March 2017 Patch Audit',
      inspectorBadge: 'PATCH MISSED',
      takeaway:
        'You cannot patch what you don’t know you run—incomplete asset inventories turn known N-day vulnerabilities into catastrophic breaches.',
      getInspectorLog: () =>
        `[2017-03-07] Apache Advisory: CVE-2017-5638 (CVSS 10.0) -> PATCH AVAILABLE\n[2017-03-15] Equifax Scanner ran on wrong directory -> ACIS Portal MISSED!\n[MONITORING] SSL Visibility Appliance cert: EXPIRED 19 MONTHS AGO (BLIND)`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // STRUTS RCE',
      category: 'May 13, 2017 · Initial Exploitation',
      bulletsTitle: 'One HTTP Header Grants Remote Code Execution',
      badgeColor: 'amber',
      title: 'Exploiting CVE-2017-5638 via HTTP Header',
      summary:
        'On May 13, 2017, attackers sent an HTTP request to Equifax’s ACIS dispute portal with a malicious OGNL expression inside the `Content-Type` header. Struts’s Jakarta Multipart parser evaluated the error message as executable Java code—handing the attackers instant OS command execution.',
      bullets: [
        'No login or password was needed—a single crafted HTTP header executed arbitrary shell commands on the web server.',
        'Attackers immediately uploaded ~30 custom web shells to maintain persistent hidden access even if the initial path closed.',
        'Because the SSL inspection appliance’s certificate was expired, the exploit flew straight past Equifax’s IDS inside encrypted HTTPS.',
      ],
      inspectorTitle: 'Malicious HTTP Request Capture',
      inspectorBadge: 'OGNL RCE',
      takeaway:
        'Web framework parsers that evaluate untrusted input as expressions turn ordinary HTTP headers into remote shells.',
      attackTechniques: ['T1190', 'T1505.003'],
      getInspectorLog: (state) =>
        `[2017-05-13] POST /acis/dispute HTTP/1.1\n  Content-Type: %{(#cmd='${state.rceCmd}').(#p=new ProcessBuilder(#cmd))...}\n[RESULT]     Remote OS command executed as ACIS web-server user!\n[PERSIST]    Deployed hidden JSP web shells across application nodes`,
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // PLAINTEXT CREDS',
      category: 'Internal Reconnaissance',
      bulletsTitle: 'Flat Network + Unencrypted Passwords',
      badgeColor: 'amber',
      title: 'Discovering Plaintext Database Credentials',
      summary:
        'Once inside the ACIS portal, attackers searched local configuration files and found an unencrypted file containing plaintext usernames and passwords for dozens of backend databases—and the internal network had minimal segmentation blocking the portal from reaching them.',
      bullets: [
        'A single consumer dispute portal could directly reach 48+ unrelated internal consumer databases!',
        'Stored credentials were NOT vaulted, rotated, or scoped with least-privilege permissions.',
        'With valid admin credentials, attackers needed zero additional exploits to roam the database tier.',
      ],
      inspectorTitle: 'Internal Credential Discovery',
      inspectorBadge: 'SECRETS LEAKED',
      takeaway:
        'Never store plaintext database credentials in config files—and strictly segment internet-facing portals from core PII databases.',
      attackTechniques: ['T1552.001', 'T1078'],
      getInspectorLog: () =>
        `[SHELL]   cat /opt/acis/config/db_connections.properties\n[FOUND]   Plaintext admin credentials for 48+ backend consumer databases!\n[NETWORK] Firewall check ACIS -> Core PII DB tier: ALLOW (Unsegmented!)`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // 76-DAY EXFIL',
      category: 'May 13 – July 29, 2017',
      bulletsTitle: '9,000 Silent Queries Under Expired SSL Inspection',
      badgeColor: 'rose',
      title: '76 Days of Unseen Mass Exfiltration',
      summary:
        'Over 76 straight days, attackers ran roughly 9,000 SQL queries across 48 databases, compressing massive tables of consumer PII into encrypted archives and slowly downloading them through web shells—completely undetected because Equifax’s SSL decryption device had an expired certificate.',
      bullets: [
        'Attackers queried tables in batches and staged encrypted `.zip`/`.txt` files on the web server before pulling them over HTTPS.',
        'Equifax’s network security sensors were completely blind to encrypted outbound traffic due to the 19-month expired cert.',
        'Drag the dwell-day slider below to watch cumulative exposed records climb across those 76 undetected days.',
      ],
      inspectorTitle: 'Silent Database Exfiltration Log',
      inspectorBadge: 'BLIND SPOT',
      takeaway:
        'Security monitoring appliances only protect you if their certificates, health checks, and alerts are actively maintained.',
      attackTechniques: ['T1560', 'T1041'],
      getInspectorLog: (state) => {
        const queries = Math.round((state.dwellDays / 76) * 9000);
        const recs = ((state.dwellDays / 76) * 147.9).toFixed(1);
        return `[DAY ${state.dwellDays}/76] Cumulative SQL queries executed: ~${queries.toLocaleString()}\n[SSL IDS]   Status: BLIND (Inspection cert expired Nov 2015)\n[EXFIL]     Staged & downloaded ~${recs}M consumer PII records undetected!`;
      },
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // MASSIVE SCOPE',
      category: 'Data Exposure',
      bulletsTitle: 'What Was Stolen',
      badgeColor: 'rose',
      title: '147.9 Million Consumers Exposed',
      summary:
        'Nearly half the population of the United States had their most sensitive, unchangeable identity attributes exposed—Social Security Numbers, full names, dates of birth, home addresses, and in many cases driver’s license and credit card numbers.',
      bullets: [
        '147.9 million U.S. consumers’ SSNs, names, birth dates, and addresses (plus ~15M UK & ~19K Canadian citizens).',
        '~209,000 payment card numbers and ~182,000 dispute documents containing personal identifying information.',
        'Unlike a password or credit card, a stolen Social Security Number and birth date cannot simply be reset.',
      ],
      inspectorTitle: 'Forensic Exposure Summary',
      inspectorBadge: '147.9M RECORDS',
      takeaway:
        'Sensitive PII like SSNs has a lifetime risk—minimizing retention and encrypting sensitive columns limits catastrophic exposure.',
      attackTechniques: ['T1213', 'T1041'],
      getInspectorLog: () =>
        `[BREACH]  U.S. SSNs + DOBs + Addresses : 147,900,000 individuals\n[BREACH]  Driver’s License Numbers     :  10,900,000 individuals\n[BREACH]  Payment Card Records         :     209,000 accounts\n[COST]    Total breach remediation, fines & settlement: ~$1.4 Billion+`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // DISCOVERY',
      category: 'July 29, 2017 · The Cert Renewal',
      bulletsTitle: 'How the Breach Was Finally Spotted',
      badgeColor: 'amber',
      title: 'Discovered the Moment the SSL Cert Was Renewed',
      summary:
        'On July 29, 2017—76 days after the intrusion started—Equifax engineers finally updated the expired SSL visibility certificate. Almost IMMEDIATELY, the newly functioning inspection tool lit up with alerts showing massive suspicious outbound traffic from the ACIS portal!',
      bullets: [
        'Within hours of restoring HTTPS inspection, analysts saw traffic leaving ACIS to an external IP linked to attackers.',
        'The very next day (July 30), Equifax spotted another suspicious query and took the ACIS web application completely offline.',
        'Click "Renew Expired SSL Cert" below to see visibility snap back online and catch the exfiltration stream.',
      ],
      inspectorTitle: 'SSL Visibility Restoration Alert',
      inspectorBadge: 'ALERT TRIGGERED',
      takeaway:
        'The attackers were caught within hours once visibility was restored—proving the blind spot was the primary reason they stayed hidden for 76 days.',
      getInspectorLog: (state) =>
        state.certRenewed
          ? `[2017-07-29] SSL Inspection Cert RENEWED -> Decrypted traffic flowing!\n[ALERT!]     Anomalous outbound data stream detected from ACIS portal!\n[2017-07-30] Emergency containment: ACIS application taken OFFLINE`
          : `[2017-07-28] SSL Inspection Cert still EXPIRED -> Outbound exfil invisible!\n[ACTION]     Click "Renew Expired SSL Cert" below to restore visibility.`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // INCIDENT RESPONSE',
      category: 'How Equifax Responded (Aug–Sep 2017)',
      bulletsTitle: 'Containment, Mandiant Forensics & Public Fallout',
      badgeColor: 'sky',
      title: 'Incident Response & Public Disclosure Lessons',
      summary:
        'Equifax’s technical containment moved fast once discovered, but its public disclosure on September 7, 2017 became a textbook lesson in crisis communication mistakes. Toggle each real-world response event below.',
      bullets: [
        'Technical Containment (Jul 30 – Aug 2): Took ACIS offline, patched Struts, and retained Mandiant to conduct a full forensic investigation across all 48+ databases.',
        'Botched Public Disclosure (Sep 7): Announced 40 days later via a newly registered `equifaxsecurity2017.com` domain that looked like a phishing site—Equifax’s own Twitter even accidentally tweeted a fake lookalike URL!',
        'Governance & Settlement: CEO, CISO, and CIO departed; U.S. Congressional investigation; $575M–$700M FTC/CFPB/state settlement and ~$1.4B total security transformation.',
      ],
      inspectorTitle: 'Real-World IR & Crisis Log',
      inspectorBadge: 'RESPONSE LOG',
      takeaway:
        'Incident response isn’t only technical forensics—clear, trustworthy public communication and pre-tested crisis playbooks are equally vital.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.ir.containment) active.push('ACIS_OFFLINE+MANDIANT');
        if (state.ir.disclosure) active.push('PUBLIC_DISCLOSURE');
        if (state.ir.overhaul) active.push('FTC_SETTLEMENT+OVERHAUL');
        if (active.length === 0) {
          return `[PENDING] Toggle the real-world 2017 Equifax response milestones below.`;
        }
        const lines = [`[IR OPS]  Milestones: ${active.join(' + ')}`];
        if (state.ir.containment)
          lines.push(`[JUL 30]  ACIS taken offline; Mandiant scoped 76-day intrusion & 30 web shells`);
        if (state.ir.disclosure)
          lines.push(`[SEP 07]  Disclosed 147.9M breach; stand-alone lookup site caused phishing confusion`);
        if (state.ir.overhaul)
          lines.push(`[REFORM]  $575M–$700M settlement + $1.4B cloud/security rebuild & board oversight`);
        return lines.join('\n');
      },
    },
    {
      id: 8,
      phaseCode: 'PHASE 08 // HARDENING',
      category: 'Post-Incident Lessons Learned',
      bulletsTitle: 'Preventing Another Equifax',
      badgeColor: 'emerald',
      title: 'SBOM Patching, Vaulted Secrets & Cert Monitoring',
      summary:
        'Every single step of the Equifax breach resulted from preventable operational gaps. Toggle the modern enterprise engineering controls below to verify how each link in the chain breaks.',
      bullets: [
        'Automated Asset Inventory / SBOM & 48h Critical SLA guarantees every instance of Apache Struts (or Log4j) is found and patched immediately.',
        'Network Micro-Segmentation & Secrets Vaulting ensures a public dispute portal can NEVER reach 48 core PII databases or read plaintext admin passwords.',
        'Automated Certificate Lifecycle Management & DLP Egress Alerts catch expired inspection certs immediately and block bulk PII downloads.',
      ],
      inspectorTitle: 'Modern Control Verification',
      inspectorBadge: 'HARDENED',
      takeaway:
        'Resilient security is built on boring fundamentals executed consistently: asset visibility, timely patching, segmentation, secrets vaulting, and monitored telemetry.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.hardening.sbomPatch) active.push('SBOM_48H_PATCH');
        if (state.hardening.segVault) active.push('MICROSEG+VAULT');
        if (state.hardening.certDlp) active.push('CERT_MON+DLP');
        if (active.length === 0) {
          return `[EXPOSED] 2017 Equifax gaps active — Unpatched Struts + expired SSL cert!\n[ACTION]  Toggle modern enterprise defense layers below.`;
        }
        const lines = [`[DEFENSE] Active: ${active.join(' + ')}`];
        if (state.hardening.sbomPatch)
          lines.push(`[PATCH]   SBOM flagged ACIS Struts 2 -> Patched within 24h (CVE blocked)`);
        if (state.hardening.segVault)
          lines.push(`[SEG]     ACIS isolated in DMZ with scoped short-lived tokens (0 plaintext)`);
        if (state.hardening.certDlp)
          lines.push(`[MONITOR] Auto-renewed TLS cert + DLP blocked anomalous bulk SQL egress`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'Was the Apache Struts vulnerability (CVE-2017-5638) exploited in the 2017 Equifax breach an unknown zero-day?',
      options: [
        'Yes, Apache did not know about it until September 2017',
        'No—Apache released a patch two full months before the breach, but Equifax’s incomplete asset inventory caused its scanner to miss the ACIS portal',
        'No, it was actually a physical break-in at an Equifax data center',
      ],
      answer: 1,
      explain:
        'Apache patched CVE-2017-5638 on March 7, 2017, but Equifax’s March 15 scan missed the vulnerable ACIS web portal.',
    },
    {
      q: 'Why did Equifax fail to detect 76 days of attackers running ~9,000 queries and downloading 147.9 million records?',
      options: [
        'The SSL traffic-inspection appliance had an expired certificate for 19 months, leaving Equifax blind to encrypted outbound traffic',
        'The attackers only queried 1 record per week',
        'Equifax had no internet connection on its dispute portal',
      ],
      answer: 0,
      explain:
        'Once engineers finally renewed the 19-month expired SSL visibility certificate on July 29, 2017, the anomalous exfiltration was spotted immediately.',
    },
    {
      q: 'What allowed attackers to pivot from a single credit-dispute web portal into 48+ unrelated backend consumer databases?',
      options: [
        'Every customer voluntarily emailed their SSN to the attackers',
        'Unencrypted plaintext database credentials stored in a config file combined with a lack of internal network segmentation',
        'A hardware flaw in Intel CPUs',
      ],
      answer: 1,
      explain:
        'Plaintext database credentials in a configuration file and a flat, unsegmented internal network let attackers query dozens of core PII databases directly.',
    },
  ],
  computeTelemetry(state, idx) {
    let dwell = 'Mar 2017';
    let ssl = 'EXPIRED';
    let pii = '0';
    let sec = 72;
    let status: 'healthy' | 'warn' | 'danger' = 'warn';

    if (idx === 1) {
      dwell = 'Day 1';
      ssl = 'EXPIRED';
      pii = '0';
      sec = 48;
      status = 'warn';
    } else if (idx === 2) {
      dwell = 'Day 4';
      ssl = 'EXPIRED';
      pii = '48 DBs';
      sec = 28;
      status = 'danger';
    } else if (idx === 3) {
      dwell = `Day ${state.dwellDays}`;
      ssl = 'BLIND';
      pii = `${((state.dwellDays / 76) * 147.9).toFixed(1)}M`;
      sec = Math.max(6, Math.round(45 - state.dwellDays * 0.5));
      status = 'danger';
    } else if (idx === 4) {
      dwell = '76 Days';
      ssl = 'BLIND';
      pii = '147.9M';
      sec = 5;
      status = 'danger';
    } else if (idx === 5) {
      dwell = 'Day 76';
      ssl = state.certRenewed ? 'RENEWED!' : 'EXPIRED';
      pii = '147.9M';
      sec = state.certRenewed ? 62 : 8;
      status = state.certRenewed ? 'healthy' : 'danger';
    } else if (idx === 6) {
      const ir = getEquifaxIrStrength(state);
      dwell = 'Contained';
      ssl = 'ACTIVE';
      pii = '147.9M (Sunk)';
      sec = Math.round(20 + ir * 65);
      status = ir >= 0.7 ? 'healthy' : 'warn';
    } else if (idx === 7) {
      const h = getEquifaxHardeningStrength(state);
      dwell = '0 Days';
      ssl = state.hardening.certDlp ? 'AUTO-RENEW' : 'MANUAL';
      pii = h >= 0.7 ? '0' : 'AT RISK';
      sec = Math.round(12 + h * 88);
      status = h >= 0.7 ? 'healthy' : h >= 0.34 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'ACIS PORTAL // 76-DAY EXFIL STAGE',
      statusDotClass: idx === 0 || idx === 6 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Dwell Time', value: dwell, valueClass: 'text-sky-300' },
        { label: 'SSL Visibility', value: ssl, valueClass: palette.text },
        { label: 'Exposed PII', value: pii, valueClass: 'text-slate-200' },
        {
          label: 'Data Security',
          value: `${sec}%`,
          valueClass: palette.text,
          bar: { pct: sec, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Run March 15 Incomplete Scan',
        accent: 'amber',
        onClick: () => {
          triggerBurst('scan');
          toast('Scanner checked wrong path—vulnerable ACIS Struts 2 server missed!', 'amber');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'whoami && id', label: 'whoami && id' },
          { value: 'ls /opt/acis/config', label: 'ls /opt/acis/config' },
          { value: 'upload webshell.jsp', label: 'upload webshell.jsp' },
        ],
        value: state.rceCmd,
        accent: 'amber',
        onChange: (v) => {
          state.rceCmd = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addActionButton(container, {
        label: 'Test Plaintext Creds Across 48 DBs',
        accent: 'rose',
        onClick: () => {
          triggerBurst('pivot');
          toast('Admin login succeeded across 48 unsegmented consumer databases!', 'rose');
        },
      });
    } else if (slideIndex === 3) {
      addSlider(container, {
        label: 'Undetected Days:',
        min: 1,
        max: 76,
        value: state.dwellDays,
        formatValue: (v) => `Day ${v}`,
        onChange: (v) => {
          state.dwellDays = v;
          refresh();
        },
      });
    } else if (slideIndex === 4) {
      const note = document.createElement('span');
      note.className = 'text-xs font-mono text-rose-300/90';
      note.textContent = '147.9M SSNs + DOBs + Addresses exfiltrated over ~9,000 SQL queries.';
      container.appendChild(note);
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: state.certRenewed ? 'SSL Cert Renewed (Exfil Caught!)' : 'Renew Expired SSL Cert',
        accent: state.certRenewed ? 'emerald' : 'amber',
        onClick: () => {
          state.certRenewed = !state.certRenewed;
          refresh();
          toast(
            state.certRenewed
              ? 'SSL inspection restored -> Suspicious ACIS exfil spotted immediately!'
              : 'SSL cert expired again -> Outbound HTTPS exfil invisible!',
            state.certRenewed ? 'emerald' : 'rose',
          );
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'sky',
        items: [
          { key: 'containment', label: 'ACIS Offline + Mandiant (Jul 30 – Aug)', checked: state.ir.containment },
          { key: 'disclosure', label: 'Sep 7 Public Disclosure (Crisis Lessons)', checked: state.ir.disclosure },
          { key: 'overhaul', label: 'FTC Settlement + Rebuild ($1.4B Overhaul)', checked: state.ir.overhaul },
        ],
        onToggle: (key, next) => {
          state.ir[key as keyof EquifaxState['ir']] = next;
          refresh();
        },
      });
    } else if (slideIndex === 7) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'sbomPatch', label: 'SBOM + 48h Patch SLA (Closes CVE)', checked: state.hardening.sbomPatch },
          { key: 'segVault', label: 'Micro-Seg + Secrets Vault (Isolates DBs)', checked: state.hardening.segVault },
          { key: 'certDlp', label: 'Auto Cert + Egress DLP (No Blind Spots)', checked: state.hardening.certDlp },
        ],
        onToggle: (key, next) => {
          state.hardening[key as keyof EquifaxState['hardening']] = next;
          refresh();
          if (getEquifaxHardeningStrength(state) === 1) {
            toast('SBOM patching, vaulted secrets, and cert monitoring eliminate all 3 Equifax failures!', 'emerald');
          }
        },
      });
    }
  },
  scene: createEquifaxScene(),
});
