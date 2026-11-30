import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createPhishingScene, getPhishingDefenseStrength, type PhishingState } from './scene';

export const phishingLesson = defineLesson<PhishingState>({
  meta: getLessonMeta('phishing'),
  pageDescription:
    'Interactive 7-step educational lab visualizing lookalike domains, Adversary-in-the-Middle (AitM) MFA capture, Business Email Compromise, and DMARC + FIDO2 Passkey defense.',
  stageLabel: 'LIVE IDENTITY & MAIL FLOW',
  legend: [
    { label: 'Trusted', dotClass: 'bg-sky-400' },
    { label: 'Phish Lure', dotClass: 'bg-amber-400' },
    { label: 'Stolen Creds', dotClass: 'bg-rose-500' },
    { label: 'Blocked', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Educational simulation only — demonstrates social engineering mechanics, AitM credential capture, and phishing-resistant authentication.',
  createInitialState: () => ({
    domainStyle: 'typo',
    lureType: 'it',
    batchSize: 120,
    capturedCreds: 3,
    becCount: 1,
    lastBecAction: 'Created hidden inbox rule: auto-delete emails containing "security alert"',
    defenses: {
      dmarc: true,
      fido2: true,
      training: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Baseline Operations',
      badgeColor: 'sky',
      title: 'Trusted Email & SSO Login',
      summary:
        'In normal daily operations, legitimate company emails pass cryptographic SPF, DKIM, and DMARC checks. When employees sign in, their browser connects directly to the real corporate Single Sign-On (SSO) domain.',
      bullets: [
        'Mail gateways verify the sender IP (SPF) and cryptographic signature (DKIM) against DNS records.',
        'Employees authenticate directly to `login.acme-corp.com` over verified HTTPS.',
        'Password managers automatically verify the exact domain before autofilling credentials.',
      ],
      inspectorTitle: 'Verified Mail & Login Log',
      inspectorBadge: 'SPF/DKIM PASS',
      takeaway:
        'Legitimate logins always bind directly to the official domain—phishing works by tricking humans into ignoring subtle domain mismatches.',
      getInspectorLog: () =>
        `[MAIL]  From: hr@acme-corp.com -> SPF=PASS DKIM=PASS DMARC=PASS\n[LOGIN] Browser -> https://login.acme-corp.com/oauth2\n[SSO]   Session issued cleanly to employee workstation`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // OSINT & SETUP',
      category: 'Reconnaissance',
      badgeColor: 'amber',
      title: 'OSINT & Lookalike Domain Setup',
      summary:
        'Rather than attacking software bugs, phishing targets human psychology. Attackers gather public info (LinkedIn titles, vendor tools, email formats) and register convincing lookalike domains with valid HTTPS certificates.',
      bullets: [
        'Typosquatting swaps characters like `rn` for `m` (`acrne-corp.com`) or adds suffixes (`acme-sso-verify.co`).',
        'Attackers obtain free TLS certificates so the fake site still displays a browser padlock icon!',
        'Public org charts let spear-phishers tailor lures to specific teams like Finance or IT.',
      ],
      inspectorTitle: 'Lookalike Infrastructure Recon',
      inspectorBadge: 'TYPOSQUAT DNS',
      takeaway:
        'An HTTPS padlock only means the connection is encrypted—it does NOT mean the website is trustworthy or authentic.',
      attackTechniques: ['T1589.002', 'T1583.001'],
      getInspectorLog: (state) => {
        const doms = {
          typo: `acrne-corp.com ("rn" mimics "m") | TLS Cert: VALID (Let's Encrypt)`,
          sub: `login.acme-corp.com.verify-auth.co (fake subdomain!) | TLS Cert: VALID`,
          tld: `acme-corp-sso.net (brand + keyword) | TLS Cert: VALID`,
        };
        return `[OSINT] Harvested 42 employee emails (first.last@acme-corp.com)\n[DNS]   Registered: ${doms[state.domainStyle]}\n[READY] Cloned SSO login template hosted on attacker VPS`;
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // LURE & AITM',
      category: 'Weaponization',
      badgeColor: 'amber',
      title: 'Lure Crafting & AitM Reverse Proxy',
      summary:
        'Modern phishing campaigns craft urgent pretexts ("Payroll Discrepancy", "MFA Expiring") paired with an Adversary-in-the-Middle (AitM) reverse proxy that sits live between the victim and the real SSO portal.',
      bullets: [
        'Psychological triggers—urgency, fear of lockout, authority—push victims to click before inspecting the URL.',
        'An AitM reverse proxy relays the real SSO page live, meaning even 6-digit SMS or app OTP codes can be captured!',
        'Custom branding and personalized names make the email nearly indistinguishable from real IT notices.',
      ],
      inspectorTitle: 'Phishing Lure Template',
      inspectorBadge: 'LURE ARMED',
      takeaway:
        'Traditional SMS and 6-digit TOTP codes are no longer phishing-proof because an AitM proxy relays them in real time.',
      attackTechniques: ['T1583.003', 'T1557'],
      getInspectorLog: (state) => {
        const lures = {
          it: `Subject: [URGENT] Mandatory SSO Password Reset (Expires in 2h)\nCTA URL: https://acrne-corp.com/reset?u=jordan`,
          payroll: `Subject: Action Required: Q4 Direct Deposit Verification\nCTA URL: https://acrne-corp.com/hr-portal/verify`,
          doc: `Subject: CFO shared "2026_Compensation_Plan.pdf" with you\nCTA URL: https://acrne-corp.com/docs/view?id=881`,
        };
        return `${lures[state.lureType]}\n[PROXY] AitM reverse proxy armed to relay login + OTP -> capture session cookie`;
      },
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // DELIVERY',
      category: 'Delivery',
      badgeColor: 'amber',
      title: 'Campaign Delivery & Inbox Arrival',
      summary:
        'The attacker dispatches the phishing wave through compromised mail servers or newly warmed domains. Without strict DMARC enforcement (`p=reject`) and link inspection, many lures land straight in employee inboxes.',
      bullets: [
        'Broad phishing sends thousands of generic emails; spear-phishing targets a handful of high-value employees.',
        'HTML tracking pixels silently report back the moment a recipient opens the email.',
        'If the target organization has DMARC set to `p=none`, spoofed lookalikes slip past basic spam filters.',
      ],
      inspectorTitle: 'Mail Gateway Delivery Log',
      inspectorBadge: 'INBOX REACHED',
      takeaway:
        'An organization only needs one busy employee to click—so email authentication and technical controls must stop lures before humans ever see them.',
      attackTechniques: ['T1566.002'],
      getInspectorLog: (state) => {
        const delivered = Math.round(state.batchSize * 0.78);
        return `[SMTP]   Dispatched ${state.batchSize} targeted emails (Lure: ${state.lureType.toUpperCase()})\n[DMARC]  Policy=none (monitor only) -> Spoofed mail NOT rejected\n[INBOX]  ${delivered} emails reached employee inboxes | Open rate: ~34%`;
      },
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // HARVESTING',
      category: 'Active Attack',
      badgeColor: 'rose',
      title: 'The Click & Real-Time MFA Capture',
      summary:
        'An employee clicks the link, sees an identical SSO login screen, and enters their username, password, and 6-digit MFA code. The AitM proxy forwards them to the real SSO, logs them in, and silently copies the resulting session token.',
      bullets: [
        'The victim sees the real corporate dashboard after logging in, suspecting nothing.',
        'Meanwhile, the attacker’s proxy captures BOTH the password AND the authenticated session cookie.',
        'Try clicking "Simulate Victim Login" below to watch the live AitM relay capture the session token.',
      ],
      inspectorTitle: 'AitM Proxy Capture Console',
      inspectorBadge: 'SESSION STOLEN',
      takeaway:
        'With AitM phishing, the victim’s password AND their live MFA-verified session cookie are captured in one seamless flow.',
      attackTechniques: ['T1557', 'T1111', 'T1539'],
      getInspectorLog: (state) =>
        `[PROXY]  Victim submitted creds -> user=jordan@acme-corp.com | pass=********\n[RELAY]  Forwarded 6-digit TOTP (482910) -> Real SSO returned 200 OK\n[STOLEN] Session Cookie: ESTSAUTH=0.AS8A_DEMO_HIJACKED_TOKEN\n[COUNT]  Total compromised employee sessions: ${state.capturedCreds}`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // BEC IMPACT',
      category: 'Compromise',
      badgeColor: 'rose',
      title: 'Account Takeover & Lateral Phishing',
      summary:
        'With a hijacked mailbox and cloud SSO session, the attacker sets hidden inbox rules to conceal alerts, registers their own MFA device, and uses the trusted employee’s real account to launch Business Email Compromise (BEC).',
      bullets: [
        'Hidden Inbox Rules auto-archive security notifications so the real owner never notices.',
        'Internal Phishing: Emails sent from a compromised coworker’s real address pass SPF/DKIM/DMARC!',
        'Attackers alter vendor wire instructions or exfiltrate confidential cloud documents.',
      ],
      inspectorTitle: 'Cloud Audit & Mailbox Alert',
      inspectorBadge: 'BEC ACTIVE',
      takeaway:
        'One phished account frequently becomes the launchpad for internal phishing, cloud data theft, or fraudulent wire transfers.',
      attackTechniques: ['T1078', 'T1564.008', 'T1534'],
      getInspectorLog: (state) =>
        `[AUDIT]  New login from 185.220.101.4 (Unfamiliar ASN) using stolen cookie\n[ACTION] ${state.lastBecAction}\n[ALERT]  Compromised mailbox actions executed: ${state.becCount}`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // MITIGATION',
      category: 'Defense in Depth',
      badgeColor: 'emerald',
      title: 'Mitigation: DMARC, FIDO2 & Isolation',
      summary:
        'Stopping modern phishing combines cryptographic email authentication with phishing-resistant MFA (FIDO2 / Passkeys) that cryptographically binds every login to the true website domain. Toggle each layer below.',
      bullets: [
        'SPF + DKIM + DMARC (`p=reject`) blocks spoofed domains at the mail gateway before reaching inboxes.',
        'FIDO2 / Passkeys (WebAuthn) verify the exact origin domain inside the hardware/OS authenticator—making AitM proxies mathematically fail!',
        'URL Sandboxing & Security Training catch lookalike links and encourage instant reporting.',
      ],
      inspectorTitle: 'Identity & Mail Defense Log',
      inspectorBadge: 'DEFENSE ACTIVE',
      takeaway:
        'FIDO2 / Passkeys are the gold standard against credential phishing because the authenticator refuses to sign a challenge for `acrne-corp.com` when registered to `acme-corp.com`.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.defenses.dmarc) active.push('DMARC_REJECT');
        if (state.defenses.fido2) active.push('FIDO2_PASSKEY');
        if (state.defenses.training) active.push('LINK_SANDBOX');
        if (active.length === 0) {
          return `[EXPOSED] All defenses OFF — Spoofed lures reach inbox and AitM steals OTP sessions!\n[ACTION]  Enable DMARC, FIDO2 Passkeys, and Link Isolation below.`;
        }
        const lines = [`[SHIELDS] Active: ${active.join(' + ')}`];
        if (state.defenses.dmarc) lines.push(`[MAIL]    DMARC p=reject dropped spoofed sender at SMTP gateway`);
        if (state.defenses.fido2) {
          lines.push(`[WEBAUTHN] Origin mismatch (acrne-corp.com != acme-corp.com) -> Auth REFUSED!`);
        }
        if (state.defenses.training) lines.push(`[USER]    Lookalike URL flagged & reported to SOC in 45s`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'Why can an Adversary-in-the-Middle (AitM) phishing site bypass traditional 6-digit SMS or authenticator-app codes?',
      options: [
        'Because it forwards the victim’s password and 6-digit code to the real site in real time and steals the resulting session cookie',
        'Because 6-digit codes are always the same number every day',
        'Because HTTPS encryption is disabled whenever SMS is used',
      ],
      answer: 0,
      explain:
        'An AitM reverse proxy relays the victim’s live credentials and OTP directly to the real service, capturing the authenticated session token.',
    },
    {
      q: 'Why do FIDO2 security keys and Passkeys (WebAuthn) stop lookalike-domain phishing?',
      options: [
        'They require a 30-character memorized password',
        'They cryptographically bind the login signature to the exact registered domain origin, so a lookalike domain fails automatically',
        'They block all incoming emails automatically',
      ],
      answer: 1,
      explain:
        'WebAuthn checks the browser’s real origin domain—an authenticator registered to `acme-corp.com` will never sign a challenge for `acrne-corp.com`.',
    },
    {
      q: 'What does an HTTPS padlock icon on a phishing website actually prove?',
      options: [
        'That the website officially belongs to your company or bank',
        'Only that traffic between your browser and that server is encrypted—attackers can easily get valid TLS certificates for lookalike domains',
        'That the site has been audited by antivirus software',
      ],
      answer: 1,
      explain:
        'TLS encrypts the channel to whichever domain is in the address bar; always verify the exact domain name and rely on FIDO2/Passkeys.',
    },
  ],
  computeTelemetry(state, idx) {
    let auth = 'DMARC OK';
    let risk = 'Low';
    let creds = '0';
    let safety = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      auth = 'TYPOSQUAT';
      risk = 'Medium';
      safety = 85;
      status = 'warn';
    } else if (idx === 2) {
      auth = 'AITM READY';
      risk = 'High';
      safety = 70;
      status = 'warn';
    } else if (idx === 3) {
      auth = 'p=none';
      risk = 'High';
      safety = 52;
      status = 'warn';
    } else if (idx === 4) {
      auth = 'BYPASSED';
      risk = 'Critical';
      creds = `${state.capturedCreds}`;
      safety = 22;
      status = 'danger';
    } else if (idx === 5) {
      auth = 'HIJACKED';
      risk = 'Critical';
      creds = `${state.capturedCreds + state.becCount}`;
      safety = 10;
      status = 'danger';
    } else if (idx === 6) {
      const def = getPhishingDefenseStrength(state);
      auth = state.defenses.dmarc ? 'p=reject' : 'p=none';
      risk = def >= 0.8 ? 'Minimal' : def >= 0.4 ? 'Moderate' : 'Critical';
      creds = state.defenses.fido2 ? '0' : state.defenses.dmarc ? '1' : '4';
      safety = Math.round(12 + def * 88);
      status = def >= 0.8 ? 'healthy' : def >= 0.35 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'LIVE IDENTITY & MAIL FLOW',
      statusDotClass: idx === 0 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Email Auth', value: auth, valueClass: palette.text },
        { label: 'Click Risk', value: risk, valueClass: palette.text },
        { label: 'Stolen Accounts', value: creds, unit: 'users', valueClass: 'text-slate-200' },
        {
          label: 'Identity Safety',
          value: `${safety}%`,
          valueClass: palette.text,
          bar: { pct: safety, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Verify Legit Email & SSO Login',
        accent: 'sky',
        onClick: () => {
          triggerBurst('legit');
          toast('SPF, DKIM, and DMARC verified; SSO login completed safely.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'typo', label: 'Homoglyph (rn→m)' },
          { value: 'sub', label: 'Fake Subdomain' },
          { value: 'tld', label: 'Lookalike .net' },
        ],
        value: state.domainStyle,
        accent: 'amber',
        onChange: (v) => {
          state.domainStyle = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addChoiceGroup(container, {
        choices: [
          { value: 'it', label: 'IT Password Reset' },
          { value: 'payroll', label: 'Payroll Direct Deposit' },
          { value: 'doc', label: 'Shared Executive PDF' },
        ],
        value: state.lureType,
        accent: 'amber',
        onChange: (v) => {
          state.lureType = v;
          refresh();
        },
      });
    } else if (slideIndex === 3) {
      addSlider(container, {
        label: 'Target Recipients:',
        min: 20,
        max: 400,
        step: 20,
        value: state.batchSize,
        formatValue: (v) => `${v} users`,
        onChange: (v) => {
          state.batchSize = v;
          refresh();
        },
      });
    } else if (slideIndex === 4) {
      addActionButton(container, {
        label: `Simulate Victim Login + OTP (Captured: ${state.capturedCreds})`,
        accent: 'rose',
        onClick: () => {
          state.capturedCreds++;
          triggerBurst('victim_login');
          refresh();
          toast('AitM proxy relayed OTP to real SSO and stole the session cookie!', 'rose');
        },
      });
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: 'Add Hidden Forward Rule',
        accent: 'amber',
        onClick: () => {
          state.becCount++;
          state.lastBecAction = 'Inbox rule created: forward Finance threads silently to external drop';
          triggerBurst('bec_rule');
          refresh();
          toast('Stealth mailbox forwarding rule installed!', 'amber');
        },
      });
      addActionButton(container, {
        label: 'Send Internal BEC Invoice',
        accent: 'rose',
        onClick: () => {
          state.becCount++;
          state.lastBecAction = 'Sent spoof-free internal wire update from real employee mailbox!';
          triggerBurst('bec_wire');
          refresh();
          toast('Internal BEC email sent—passes SPF/DKIM because the real account was hijacked!', 'rose');
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'dmarc', label: 'DMARC (p=reject)', checked: state.defenses.dmarc },
          { key: 'fido2', label: 'FIDO2 / Passkeys', checked: state.defenses.fido2 },
          { key: 'training', label: 'Link Isolation + Training', checked: state.defenses.training },
        ],
        onToggle: (key, next) => {
          state.defenses[key as keyof PhishingState['defenses']] = next;
          refresh();
          if (state.defenses.fido2) {
            toast('FIDO2/Passkey domain binding stops AitM credential harvesting!', 'emerald');
          }
        },
      });
    }
  },
  scene: createPhishingScene(),
});
