import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createMgmScene, getMgmHardeningStrength, getMgmIrStrength, type MgmState } from './scene';

export const mgmLesson = defineLesson<MgmState>({
  meta: getLessonMeta('mgm_resorts_2023'),
  pageDescription:
    'Interactive 8-step case study of the 2023 MGM Resorts cyberattack: LinkedIn OSINT, 10-minute IT help-desk vishing call, Okta Super Admin takeover, ESXi encryption, refusing the ransom, and identity hardening.',
  headerBadge: 'CASE STUDY',
  stageLabel: 'SEP 2023 // HELP DESK & OKTA CLOUD STAGE',
  legend: [
    { label: 'Normal SSO', dotClass: 'bg-sky-400' },
    { label: 'Vishing / MFA', dotClass: 'bg-amber-400' },
    { label: 'ESXi Lockout', dotClass: 'bg-rose-500' },
    { label: 'Contained', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Historical educational case study based on SEC 8-K filings and public threat-intelligence reports on the September 2023 MGM Resorts incident.',
  createInitialState: () => ({
    vishStage: 'reset',
    esxiLocked: 104,
    outageDay: 10,
    compareMode: 'mgm',
    ir: { isolate: true, rebuild: true, fbiOp: true },
    hardening: { helpdeskId: true, fidoOkta: true, esxiIso: true },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Cloud Identity & Hospitality',
      bulletsTitle: 'A Fully Digital Las Vegas Enterprise',
      badgeColor: 'sky',
      title: 'Modern Cloud Identity & Outsourced Help Desk',
      summary:
        'MGM Resorts operates iconic properties like Bellagio, Aria, MGM Grand, and Mandalay Bay. Behind the scenes, hotel room keys, slot machines, check-in kiosks, and restaurant POS all depended on centralized cloud identity (Okta + Azure AD) and VMware ESXi server clusters.',
      bullets: [
        'Employees logged in with Multi-Factor Authentication (MFA) managed through Okta.',
        'When employees lost their phone or forgot credentials, they called an outsourced IT Help Desk for an MFA reset.',
        'Strong technical MFA is only as strong as the human recovery workflow allowed to reset it!',
      ],
      inspectorTitle: 'Normal Cloud SSO Telemetry',
      inspectorBadge: 'OKTA HEALTHY',
      takeaway:
        'Every MFA deployment has an account-recovery backdoor (usually the IT Help Desk)—attackers now target that human reset process directly.',
      getInspectorLog: () =>
        `[OKTA]     SSO + MFA active across 30+ resort properties\n[ESXI]     100+ VMware hypervisors running room-key, booking & slot backends\n[HELPDESK] Phone-based password & MFA reset relies on basic KBV questions`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // OSINT & VISHING',
      category: 'Sept 9–10, 2023 · 10-Minute Phone Call',
      bulletsTitle: 'No Malware Needed—Just LinkedIn & A Phone Call',
      badgeColor: 'amber',
      title: 'The 10-Minute Help-Desk Vishing Call',
      summary:
        'Young, native English-speaking threat actors known as Scattered Spider (UNC3944) found an MGM employee on LinkedIn, looked up basic personal details, and simply called the IT Help Desk impersonating that employee. In roughly 10 minutes, the help desk reset the employee’s password AND MFA device!',
      bullets: [
        'Voice Phishing ("Vishing") bypassed email filters, firewalls, and endpoint security completely—because the attack happened over a phone call.',
        'Attackers answered basic Knowledge-Based Verification (date of birth, employee ID, manager name) gathered from public OSINT and data brokers.',
        'The help desk registered the ATTACKER’S phone as the victim’s new MFA authenticator!',
      ],
      inspectorTitle: 'Help-Desk Reset Transcript',
      inspectorBadge: 'MFA RESET',
      takeaway:
        'Never trust knowledge-based questions (DOB, employee ID, address) to verify identity for MFA resets—that information is widely public or breached.',
      attackTechniques: ['T1589', 'T1566.004', 'T1098.005'],
      getInspectorLog: (state) => {
        const steps = {
          osint: `[OSINT]  Located MGM IT engineer on LinkedIn + breached consumer lookup\n[INFO]   Full name, work email, DOB, phone number & department compiled`,
          call: `[CALL]   "Hi, I lost my phone traveling and can't log into Okta before a meeting..."\n[VERIFY] Help Desk asked basic DOB + Employee ID -> Attacker answered cleanly`,
          reset: `[TICKET] Help Desk issued temporary password + cleared existing MFA token!\n[ENROLL] Scattered Spider enrolled THEIR OWN MFA device in <10 minutes`,
        };
        return steps[state.vishStage];
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // OKTA TAKEOVER',
      category: 'Cloud Identity Escalation',
      bulletsTitle: 'Hijacking the Keys to the Cloud Kingdom',
      badgeColor: 'amber',
      title: 'Okta Super-Admin & Identity Federation Hijack',
      summary:
        'Once authenticated as a legitimate employee with a newly enrolled MFA token, Scattered Spider pivoted rapidly to elevate privileges inside Okta and Microsoft Azure AD—gaining Okta Super Administrator rights and syncing their own rogue identity provider.',
      bullets: [
        'Okta Super Admin privileges let attackers bypass MFA policies, mint sessions for any user, and access federated cloud apps.',
        'Attackers inspected internal Slack, Confluence, and password vaults to locate VMware vCenter & ESXi virtualization credentials.',
        'Because every action came from a "legitimate" Okta admin session, traditional malware scanners saw nothing suspicious.',
      ],
      inspectorTitle: 'Okta System Audit Event',
      inspectorBadge: 'SUPER ADMIN',
      takeaway:
        'Identity is the new enterprise perimeter: compromising an identity provider (Okta / Entra ID) hands attackers control over the entire cloud and on-prem estate.',
      attackTechniques: ['T1078.004', 'T1484.002', 'T1552'],
      getInspectorLog: () =>
        `[OKTA]    Privileged role escalated -> OKTA SUPER ADMINISTRATOR\n[FEDERATE] Rogue Identity Provider (IdP) added for silent persistence\n[VAULT]   Harvested VMware vCenter + ESXi root credentials from internal docs`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // ESXI ENCRYPTION',
      category: 'Sept 10–11, 2023 · ALPHV / BlackCat',
      bulletsTitle: 'Hitting the Hypervisors Directly',
      badgeColor: 'rose',
      title: 'Encrypting 100+ VMware ESXi Hypervisors',
      summary:
        'After MGM defenders noticed suspicious Okta activity and began shutting down sync servers to stop them, Scattered Spider—working with ALPHV/BlackCat ransomware—deployed Linux-based encryptors directly onto 100+ VMware ESXi hypervisors, locking thousands of virtual machines at once!',
      bullets: [
        'Targeting the VMware ESXi hypervisor layer encrypts dozens of guest virtual machines per physical host in minutes—and bypasses Windows-only antivirus.',
        'Attackers also exfiltrated customer PII (names, contact info, driver’s licenses, and some SSNs) from pre-2019 records for double extortion.',
        'Within hours, resort systems across Las Vegas began collapsing simultaneously.',
      ],
      inspectorTitle: 'Hypervisor Ransomware Execution',
      inspectorBadge: '100+ ESXI LOCKED',
      takeaway:
        'Virtualization hosts (VMware ESXi) are crown-jewel targets—one compromised hypervisor takes down dozens of critical production servers simultaneously.',
      attackTechniques: ['T1021.004', 'T1486', 'T1567'],
      getInspectorLog: (state) =>
        `[ESXI]    SSH enabled via vCenter -> Deployed ALPHV/BlackCat Linux ELF encryptor\n[IMPACT]  ${state.esxiLocked} VMware ESXi hypervisors encrypted simultaneously\n[VMS]     Hotel check-in, digital key cards, POS & slot accounting offline!`,
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // VEGAS PARALYSIS',
      category: 'Sept 10–20 · 10-Day Physical Fallout',
      bulletsTitle: 'A Digital Attack Visible on Every Casino Floor',
      badgeColor: 'rose',
      title: '10 Days of Resort Chaos & $100M+ Impact',
      summary:
        'For 10 days across Las Vegas and nationwide properties, guests walked into silent banks of dead slot machines, waited hours in manual pen-and-paper hotel check-in lines, and had staff physically escort them to rooms because digital room keys stopped working.',
      bullets: [
        'Slot machines showed blue/error screens; payouts had to be verified and paid manually by hand.',
        'MGM’s website, mobile app, restaurant reservations, and credit-card terminals went offline across major Strip resorts.',
        'In an SEC 8-K filing, MGM disclosed roughly $100 million in EBITDAR business-interruption impact plus $10M+ in one-time response costs.',
      ],
      inspectorTitle: 'Operational Fallout Report',
      inspectorBadge: '$100M+ IMPACT',
      takeaway:
        'Modern hospitality, retail, and healthcare rely so heavily on cloud identity and virtualization that an identity breach instantly halts physical operations.',
      attackTechniques: ['T1486', 'T1489'],
      getInspectorLog: (state) =>
        `[DAY ${state.outageDay}/10] Strip resorts operating on manual pen-and-paper fallback\n[GUESTS]   Digital key cards, mobile check-in, slot servers & POS: DOWN\n[SEC 8-K]  Disclosed ~$100M EBITDAR impact + $10M+ remediation costs`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // THE RANSOM CHOICE',
      category: 'MGM vs. Caesars · Two Different Paths',
      bulletsTitle: 'Refusing to Pay the Extortionists',
      badgeColor: 'amber',
      title: 'Why MGM Refused to Pay (Unlike Caesars)',
      summary:
        'Just weeks earlier, rival Caesars Entertainment was hit by the exact same Scattered Spider crew and reportedly paid ~$15 million to prevent data leakage and avoid operational downtime. MGM took the opposite stand: it REFUSED to pay a single dollar in ransom.',
      bullets: [
        'MGM chose to absorb the ~10-day rebuild pain rather than fund a criminal syndicate or trust attackers’ deletion promises.',
        'Compare both executive decisions below—highlighting the real-world trade-off between short-term downtime and refusing extortion.',
        'MGM’s cyber insurance policy helped cover a large portion of the ~$100M disruption losses.',
      ],
      inspectorTitle: 'Executive Decision Comparison',
      inspectorBadge: 'NO RANSOM PAID',
      takeaway:
        'Having tested rebuild playbooks and cyber insurance gives leadership the operational courage to refuse ransomware extortion.',
      getInspectorLog: (state) =>
        state.compareMode === 'mgm'
          ? `[MGM 2023]     Decision: REFUSED TO PAY ($0 ransom)\n[OUTCOME]      10 days manual ops (~$100M impact, largely insured) -> Clean rebuild`
          : `[CAESARS 2023] Decision: Reportedly PAID ~$15M ransom (same Scattered Spider crew)\n[OUTCOME]      Avoided casino floor outage, but attackers still had copied loyalty DB`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // INCIDENT RESPONSE',
      category: 'How MGM Responded (Sept 2023)',
      bulletsTitle: 'Containment, Clean Rebuild & Law Enforcement',
      badgeColor: 'sky',
      title: 'Incident Response: Rapid Shutdown & Clean Rebuild',
      summary:
        'Once MGM spotted the Okta compromise, IT teams aggressively severed corporate networks to protect unaffected systems, pivoted resort operations to pen-and-paper continuity, engaged federal law enforcement, and rebuilt clean infrastructure from scratch over 10 days. Toggle each response action below.',
      bullets: [
        'Aggressive Containment: Immediately took Okta integrations, internal apps, and resort IT networks offline to stop wider spread across properties.',
        'Clean Rebuild Without Paying: Forensically rebuilt Okta, Active Directory, and 100+ ESXi hypervisors cleanly—restoring full operations by September 20.',
        'FBI Partnership & Disruption: Coordinated closely with the FBI and CISA; in December 2023, an international FBI-led operation seized ALPHV/BlackCat’s infrastructure and released a decryptor for hundreds of victims!',
      ],
      inspectorTitle: 'Real-World MGM & FBI Response',
      inspectorBadge: 'RESPONSE LOG',
      takeaway:
        'Cleanly rebuilding compromised identity providers and hypervisors takes days of painful downtime—but guarantees attackers leave zero hidden backdoors behind.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.ir.isolate) active.push('NETWORK_SHUTDOWN');
        if (state.ir.rebuild) active.push('CLEAN_10D_REBUILD');
        if (state.ir.fbiOp) active.push('FBI_ALPHV_DISRUPT');
        if (active.length === 0) return `[PENDING] Toggle the real-world September 2023 response milestones below.`;
        const lines = [`[IR OPS]  Executed: ${active.join(' + ')}`];
        if (state.ir.isolate)
          lines.push(`[SEP 10]  Severed Okta & corporate networks to contain Scattered Spider spread`);
        if (state.ir.rebuild)
          lines.push(`[SEP 20]  Refused ransom -> Clean rebuild of Okta + 100+ ESXi clusters complete`);
        if (state.ir.fbiOp)
          lines.push(`[DEC 23]  FBI + global partners disrupted ALPHV/BlackCat & arrested Scattered Spider actors`);
        return lines.join('\n');
      },
    },
    {
      id: 8,
      phaseCode: 'PHASE 08 // HARDENING',
      category: 'Post-Incident Lessons Learned',
      bulletsTitle: 'Closing the Help-Desk & Cloud Identity Gap',
      badgeColor: 'emerald',
      title: 'Hardening Help-Desk Verification & Cloud Identity',
      summary:
        'Scattered Spider exposed the Achilles’ heel of modern enterprises: outsourced help desks resetting MFA over the phone. Toggle the modern identity controls below to break every step of the MGM kill chain.',
      bullets: [
        'Strict Out-of-Band Video + Manager Approval for MFA Resets stops 10-minute phone vishing cold (never rely on DOB or employee ID!).',
        'Hardware FIDO2 Security Keys + Separate Break-Glass Admin Accounts block Okta Super-Admin takeovers and rogue IdP enrollment.',
        'Isolated ESXi Management Network + MFA on vCenter ensures even a corporate identity breach can NEVER encrypt virtualization hypervisors!',
      ],
      inspectorTitle: 'Modern Identity Defense Check',
      inspectorBadge: 'HARDENED',
      takeaway:
        'Treat your IT Help Desk as a Tier-0 security boundary: require government-ID/video verification and manager sign-off before resetting any MFA factor.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.hardening.helpdeskId) active.push('VIDEO_ID+MGR_VERIFY');
        if (state.hardening.fidoOkta) active.push('FIDO2+TIER0_OKTA');
        if (state.hardening.esxiIso) active.push('ISOLATED_ESXI_MGMT');
        if (active.length === 0)
          return `[EXPOSED] Phone KBV reset still active — 10-minute vishing call owns Okta!\n[ACTION]  Toggle modern identity & hypervisor defenses below.`;
        const lines = [`[DEFENSE] Active: ${active.join(' + ')}`];
        if (state.hardening.helpdeskId)
          lines.push(`[HELPDESK] Mandatory live video + manager callback rejected vishing caller!`);
        if (state.hardening.fidoOkta)
          lines.push(`[OKTA]     Hardware FIDO2 + dual-approval blocks rogue Super-Admin & IdP changes`);
        if (state.hardening.esxiIso)
          lines.push(`[ESXI]     Dedicated out-of-band mgmt VLAN + SSH disabled protects all hypervisors`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'How did Scattered Spider initially break into MGM Resorts in September 2023?',
      options: [
        'By exploiting a brand-new zero-day vulnerability in slot machines',
        'By finding an employee on LinkedIn and making a ~10-minute phone call (vishing) to the IT Help Desk to reset the employee’s password and MFA',
        'By mailing an infected USB flash drive to the hotel front desk',
      ],
      answer: 1,
      explain:
        'Scattered Spider bypassed technical controls entirely by socially engineering the outsourced IT Help Desk over the phone into resetting MFA.',
    },
    {
      q: 'Why did targeting VMware ESXi hypervisors directly cause such rapid, massive operational disruption?',
      options: [
        'Encrypting a single ESXi hypervisor simultaneously locks dozens of guest virtual machines running critical hotel, key-card, and casino services—while evading Windows-only antivirus',
        'VMware ESXi controls the Las Vegas electrical grid',
        'ESXi hypervisors automatically email customers when encrypted',
      ],
      answer: 0,
      explain:
        'Compromising the virtualization layer lets ransomware knock out dozens of servers per host in minutes outside Windows EDR visibility.',
    },
    {
      q: 'What is the most effective way to stop Help-Desk vishing attacks that reset employee MFA?',
      options: [
        'Asking callers for their date of birth and department name',
        'Requiring strict live video/photo-ID verification and out-of-band manager confirmation before any MFA reset, plus phishing-resistant FIDO2 keys',
        'Disabling Multi-Factor Authentication altogether',
      ],
      answer: 1,
      explain:
        'Knowledge-based verification fails against OSINT; strong identity proofing (video ID + manager callback) secures the MFA recovery workflow.',
    },
  ],
  computeTelemetry(state, idx) {
    let entry = 'SSO OK';
    let esxi = '100+ OK';
    let ransom = '$0';
    let up = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      entry = '10m VISH';
      up = 82;
      status = 'warn';
    } else if (idx === 2) {
      entry = 'OKTA ADM';
      esxi = 'AT RISK';
      up = 55;
      status = 'warn';
    } else if (idx === 3) {
      entry = 'ALPHV';
      esxi = `${state.esxiLocked} LOCKED`;
      ransom = 'Extorted';
      up = 18;
      status = 'danger';
    } else if (idx === 4) {
      entry = 'OUTAGE';
      esxi = '100+ DOWN';
      ransom = '$0 (Refused)';
      up = 12;
      status = 'danger';
    } else if (idx === 5) {
      entry = state.compareMode === 'mgm' ? 'MGM' : 'CAESARS';
      esxi = state.compareMode === 'mgm' ? 'REBUILDING' : 'ONLINE';
      ransom = state.compareMode === 'mgm' ? '$0 (Refused)' : '~$15M Paid';
      up = state.compareMode === 'mgm' ? 28 : 85;
      status = 'warn';
    } else if (idx === 6) {
      const ir = getMgmIrStrength(state);
      entry = 'CONTAINED';
      esxi = state.ir.rebuild ? 'REBUILT' : 'OFFLINE';
      ransom = '$0 (Refused)';
      up = Math.round(25 + ir * 75);
      status = ir >= 0.7 ? 'healthy' : 'warn';
    } else if (idx === 7) {
      const h = getMgmHardeningStrength(state);
      entry = state.hardening.helpdeskId ? 'BLOCKED' : 'VISH RISK';
      esxi = state.hardening.esxiIso ? 'ISOLATED' : 'EXPOSED';
      ransom = '$0';
      up = Math.round(15 + h * 85);
      status = h >= 0.7 ? 'healthy' : h >= 0.35 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'SEP 2023 // HELP DESK & OKTA CLOUD STAGE',
      statusDotClass: idx === 0 || idx === 6 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Entry Vector', value: entry, valueClass: 'text-sky-300' },
        { label: 'ESXi Hosts', value: esxi, valueClass: palette.text },
        { label: 'Ransom Paid', value: ransom, valueClass: 'text-emerald-400' },
        {
          label: 'Resort Uptime',
          value: `${up}%`,
          valueClass: palette.text,
          bar: { pct: up, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Test Normal Okta SSO Flow',
        accent: 'sky',
        onClick: () => {
          triggerBurst('sso');
          toast('Cloud SSO & VMware clusters serving 30+ resorts smoothly.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'osint', label: '1. LinkedIn OSINT' },
          { value: 'call', label: '2. 10-Min Phone Call' },
          { value: 'reset', label: '3. MFA Reset!' },
        ],
        value: state.vishStage,
        accent: 'amber',
        onChange: (v) => {
          state.vishStage = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addActionButton(container, {
        label: 'Simulate Okta Super-Admin Pivot',
        accent: 'amber',
        onClick: () => {
          triggerBurst('pivot');
          toast('Rogue Identity Provider synced—VMware vCenter creds harvested!', 'amber');
        },
      });
    } else if (slideIndex === 3) {
      addSlider(container, {
        label: 'Encrypted ESXi Hosts:',
        min: 10,
        max: 120,
        step: 2,
        value: state.esxiLocked,
        formatValue: (v) => `${v} hosts`,
        onChange: (v) => {
          state.esxiLocked = v;
          refresh();
        },
      });
    } else if (slideIndex === 4) {
      addSlider(container, {
        label: 'Resort Outage Day:',
        min: 1,
        max: 10,
        value: state.outageDay,
        formatValue: (v) => `Day ${v}`,
        onChange: (v) => {
          state.outageDay = v;
          refresh();
        },
      });
    } else if (slideIndex === 5) {
      addChoiceGroup(container, {
        choices: [
          { value: 'mgm', label: 'MGM ($0 Refused)' },
          { value: 'caesars', label: 'Caesars (~$15M Paid)' },
        ],
        value: state.compareMode,
        accent: state.compareMode === 'mgm' ? 'emerald' : 'amber',
        onChange: (v) => {
          state.compareMode = v;
          refresh();
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'sky',
        items: [
          { key: 'isolate', label: 'Sever Okta & Corp Nets (Containment)', checked: state.ir.isolate },
          { key: 'rebuild', label: '10-Day Clean Rebuild ($0 Ransom)', checked: state.ir.rebuild },
          { key: 'fbiOp', label: 'FBI ALPHV Disruption (Dec 2023)', checked: state.ir.fbiOp },
        ],
        onToggle: (key, next) => {
          state.ir[key as keyof MgmState['ir']] = next;
          refresh();
        },
      });
    } else if (slideIndex === 7) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'helpdeskId', label: 'Video ID + Mgr Callback (Stops Vishing)', checked: state.hardening.helpdeskId },
          { key: 'fidoOkta', label: 'FIDO2 + Tier-0 Okta (Protects IdP)', checked: state.hardening.fidoOkta },
          { key: 'esxiIso', label: 'Isolated ESXi Mgmt VLAN (Protects VMs)', checked: state.hardening.esxiIso },
        ],
        onToggle: (key, next) => {
          state.hardening[key as keyof MgmState['hardening']] = next;
          refresh();
          if (getMgmHardeningStrength(state) === 1) {
            toast('Video-verified help-desk resets + isolated ESXi block Scattered Spider cold!', 'emerald');
          }
        },
      });
    }
  },
  scene: createMgmScene(),
});
