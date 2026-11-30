import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import {
  createRansomwareScene,
  getRansomwareDefenseStrength,
  type RansomwareState,
} from './scene';

export const ransomwareLesson = defineLesson<RansomwareState>({
  meta: getLessonMeta('ransomware'),
  pageDescription:
    'Interactive 7-step educational lab visualizing the modern ransomware intrusion lifecycle from initial foothold and lateral movement to double extortion, encryption, and immutable backup recovery.',
  stageLabel: 'ENTERPRISE NETWORK & BACKUP STAGE',
  legend: [
    { label: 'Normal I/O', dotClass: 'bg-sky-400' },
    { label: 'Lateral/Exfil', dotClass: 'bg-amber-400' },
    { label: 'Encrypt', dotClass: 'bg-rose-500' },
    { label: 'Contained', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Educational simulation only — models enterprise ransomware intrusion stages and modern containment/recovery strategies.',
  createInitialState: () => ({
    entryVector: 'phish',
    probedBackups: true,
    infectedHosts: 4,
    exfilGB: 145,
    encryptedPct: 78,
    defenses: {
      edr: true,
      segment: true,
      immutable: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Baseline Operations',
      badgeColor: 'sky',
      title: 'Normal Enterprise Operations',
      summary:
        'During routine business hours, employee workstations authenticate through Active Directory (AD) and read/write documents on shared File Servers. Nightly snapshots sync cleanly to a backup vault.',
      bullets: [
        'Disk write rates stay steady and predictable across endpoints and file shares.',
        'Authentication requests follow normal user working hours and expected subnets.',
        'Clean baseline telemetry makes sudden lateral scans or mass file renames stand out.',
      ],
      inspectorTitle: 'Healthy Enterprise Telemetry',
      inspectorBadge: 'BASELINE OK',
      takeaway:
        'Modern ransomware is rarely a single instant click—it is a multi-stage human-operated intrusion that leaves early warning signals before encryption begins.',
      getInspectorLog: () =>
        `[AD-AUTH]  Workstations A/B/C -> Kerberos TGT issued normally\n[FILESRV]  SMB read/write rate: 42 files/min (Normal)\n[BACKUP]   Last verified snapshot: 02:00 UTC | Status: HEALTHY`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // INITIAL ACCESS',
      category: 'Entry Vector',
      badgeColor: 'amber',
      title: 'Initial Access & Foothold',
      summary:
        'Ransomware operators buy or earn initial access into a single machine—most commonly through a phishing attachment, an exposed Remote Desktop (RDP) port with weak passwords, or an unpatched internet-facing VPN appliance.',
      bullets: [
        'Malicious Loader: A trojanized download or macro spawns an encoded PowerShell script.',
        'Exposed RDP / VPN: Brute-forced or stolen credentials give attackers direct interactive access.',
        'At this stage, ONLY Workstation A is compromised—zero files have been encrypted yet.',
      ],
      inspectorTitle: 'Endpoint Process Creation',
      inspectorBadge: 'FOOTHOLD',
      takeaway:
        'Patching internet-facing VPNs, disabling exposed RDP, and requiring MFA eliminates the top three ransomware entry points.',
      attackTechniques: ['T1566.001', 'T1133', 'T1190'],
      getInspectorLog: (s) => {
        const vecs = {
          phish: `[PROC]  winword.exe -> powershell.exe -enc SQBFAFgA...\n[NET]   Workstation A -> C2 198.51.100.44:443 (Beacon established)`,
          rdp: `[AUTH]  3389/TCP RDP Login succeeded on Workstation A (user: svc_temp)\n[WARN]  Password spray succeeded — MFA was NOT enforced on RDP`,
          vpn: `[EDGE]  Unpatched VPN appliance CVE exploited -> Webshell dropped\n[PIVOT] Attacker tunneled into internal subnet -> Workstation A`,
        };
        return vecs[s.entryVector];
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // EVASION',
      category: 'Privilege & Sabotage',
      badgeColor: 'amber',
      title: 'Privilege Escalation & Shadow Copy Wipe',
      summary:
        'Before announcing themselves, attackers escalate to local Administrator, establish persistence, and sabotage built-in recovery mechanisms—such as deleting Windows Volume Shadow Copies so victims cannot easily restore files.',
      bullets: [
        'Attackers dump local credentials from memory to find accounts with broader network privileges.',
        'Running `vssadmin delete shadows /all` is one of the loudest behavioral signatures of imminent ransomware.',
        'If backups are reachable over the same admin credentials, attackers attempt to wipe online backups too!',
      ],
      inspectorTitle: 'Suspicious Admin Activity',
      inspectorBadge: 'DEFENSE EVASION',
      takeaway:
        'Monitoring for shadow-copy deletion and credential-dumping behavior gives defenders a critical window to isolate hosts before encryption starts.',
      attackTechniques: ['T1003', 'T1490'],
      getInspectorLog: (s) =>
        `[PRIV]  Workstation A escalated to NT AUTHORITY\\SYSTEM\n[CMD]   vssadmin.exe delete shadows /all /quiet  [CRITICAL ALERT!]\n[STATE] Local restore points wiped | Online backup probe: ${s.probedBackups ? 'ATTEMPTED' : 'PENDING'}`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // LATERAL MOVE',
      category: 'Network Spread',
      badgeColor: 'amber',
      title: 'Lateral Movement & Domain Takeover',
      summary:
        'Rather than encrypting just one laptop, attackers quietly move sideways across the flat internal network—compromising the Active Directory Domain Controller so they can push the ransomware payload to every server and workstation at once.',
      bullets: [
        'Attackers scan internal SMB (port 445) and WinRM to locate File Servers and Domain Controllers.',
        'Over-privileged "Domain Admin" accounts allow a single stolen credential to unlock the entire company.',
        'Adjust the lateral spread slider below to see how an unsegmented flat network accelerates blast radius.',
      ],
      inspectorTitle: 'Internal SMB / AD Pivot Log',
      inspectorBadge: 'LATERAL SPREAD',
      takeaway:
        'Flat internal networks let one compromised laptop reach every server—network segmentation and least privilege contain the blast radius.',
      attackTechniques: ['T1021.002', 'T1047', 'T1078.002'],
      getInspectorLog: (s) =>
        `[SCAN]  SMB/445 sweep from Workstation A -> Discovered AD-DC + File Server\n[PIVOT] PsExec / WMI lateral exec using stolen Domain Admin hash\n[SCOPE] Compromised enterprise hosts: ${s.infectedHosts} / 5 (Blast radius expanding)`,
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // DOUBLE EXTORTION',
      category: 'Data Exfiltration',
      badgeColor: 'rose',
      title: 'Data Exfiltration (Double Extortion)',
      summary:
        'Modern ransomware groups steal sensitive data BEFORE encrypting anything. Even if the victim has perfect backups and refuses to pay for decryption, attackers threaten to publish stolen customer records and intellectual property on leak sites.',
      bullets: [
        'Attackers archive sensitive HR, legal, and finance folders using everyday admin tools (`rclone`, `7z`).',
        'Gigabytes of data silently upload outbound over HTTPS to disguise exfiltration as normal cloud traffic.',
        'Double extortion turns an Availability incident into BOTH an Availability AND a Confidentiality breach.',
      ],
      inspectorTitle: 'Outbound Egress Anomaly',
      inspectorBadge: 'DATA EXFIL',
      takeaway:
        'Backups alone cannot undo data theft—detecting unusual bulk outbound uploads (DLP / egress monitoring) is essential.',
      attackTechniques: ['T1560', 'T1567.002'],
      getInspectorLog: (s) =>
        `[STAGE] Compressing \\\\FILESRV\\Finance & \\\\FILESRV\\HR into archive.7z\n[EGRESS] rclone.exe -> Mega/S3 attacker bucket (443/TCP)\n[TOTAL] Sensitive corporate data exfiltrated: ${s.exfilGB} GB`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // ENCRYPTION',
      category: 'Impact',
      badgeColor: 'rose',
      title: 'Mass Encryption & Ransom Demand',
      summary:
        'Often timed for a Friday night or holiday weekend when IT teams are off-duty, the attacker triggers the encryptor across all compromised hosts simultaneously—locking files using fast symmetric encryption (AES/ChaCha20) wrapped in the attacker’s public RSA key.',
      bullets: [
        'Hybrid Cryptography: Each file gets a random symmetric key encrypted with the attacker’s public key—so decryption is mathematically impossible without their private key.',
        'Thousands of files per minute are overwritten with `.locked` extensions and a `README_RESTORE.txt` ransom note.',
        'Try triggering an encryption wave below to observe rapid file-system lockout.',
      ],
      inspectorTitle: 'File Server High-Entropy I/O',
      inspectorBadge: 'FILES LOCKED',
      takeaway:
        'Paying a ransom never guarantees full recovery, does not erase stolen data, and funds further attacks—resilience comes from prevention and immutable backups.',
      attackTechniques: ['T1486'],
      getInspectorLog: (s) =>
        `[CRYPTO] Fast hybrid AES-256 + RSA-4096 sweep across ${s.infectedHosts} hosts\n[RENAME] Q4_Payroll.xlsx -> Q4_Payroll.xlsx.locked\n[IMPACT] File shares encrypted: ${s.encryptedPct}% | Ransom note dropped on desktops`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // MITIGATION',
      category: 'Defense & Recovery',
      badgeColor: 'emerald',
      title: 'Mitigation: EDR, Segmentation & 3-2-1 Backups',
      summary:
        'Resilient organizations stop ransomware before encryption spreads—and guarantee clean recovery even in a worst-case breach. Toggle the three defense pillars below to watch the attack get contained and restored.',
      bullets: [
        'EDR Behavioral Containment spots shadow-copy wipes or rapid file encryption and automatically isolates the infected host in seconds.',
        'Network Segmentation & Least Privilege prevents Workstation A from reaching the Domain Controller or File Server.',
        'Immutable 3-2-1 Offline Backups (WORM / Air-Gapped) cannot be altered or deleted—even by a compromised Domain Admin!',
      ],
      inspectorTitle: 'SOC Containment & Vault Log',
      inspectorBadge: 'DEFENSE ACTIVE',
      takeaway:
        'The 3-2-1 rule (3 copies, 2 media types, 1 offline/immutable copy) paired with EDR and segmentation turns a company-ending catastrophe into a manageable incident.',
      getInspectorLog: (s) => {
        const active: string[] = [];
        if (s.defenses.edr) active.push('EDR_ISOLATE');
        if (s.defenses.segment) active.push('ZERO_TRUST_SEG');
        if (s.defenses.immutable) active.push('IMMUTABLE_321');
        if (active.length === 0) {
          return `[EXPOSED] All ransomware controls OFF — Flat network encrypted & online backups wiped!\n[ACTION]  Enable EDR, Segmentation, and Immutable Backups below.`;
        }
        const lines = [`[SHIELDS] Active: ${active.join(' + ')}`];
        if (s.defenses.edr) lines.push(`[EDR]     Killed vssadmin wipe & auto-quarantined Workstation A in 1.4s`);
        if (s.defenses.segment) lines.push(`[NET]     Lateral SMB/445 blocked — AD-DC & File Server untouched`);
        if (s.defenses.immutable) lines.push(`[VAULT]   Immutable WORM snapshot verified -> 100% clean restore ready`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'What is "Double Extortion" in modern ransomware attacks?',
      options: [
        'Encrypting every file twice with two different passwords',
        'Stealing sensitive data before encrypting it, then threatening to leak the data publicly even if the victim restores from backups',
        'Attacking two different companies on the same day',
      ],
      answer: 1,
      explain:
        'Double extortion combines data exfiltration with encryption, creating pressure even when the victim has reliable backups.',
    },
    {
      q: 'Why must enterprise backups be "immutable" or offline (air-gapped) to protect against ransomware?',
      options: [
        'Because attackers with stolen admin credentials actively search for and delete/encrypt any online network-accessible backups before launching encryption',
        'Because immutable backups use less hard-drive space',
        'Because offline backups automatically patch software vulnerabilities',
      ],
      answer: 0,
      explain:
        'Ransomware operators specifically target online backup servers and shadow copies; immutable (write-once-read-many) or offline copies cannot be wiped.',
    },
    {
      q: 'Which early behavioral command is a major red flag that ransomware is preparing to encrypt a Windows endpoint?',
      options: [
        'Opening a web browser to check documentation',
        'Deleting Volume Shadow Copies (`vssadmin delete shadows /all`)',
        'Running a routine DNS lookup',
      ],
      answer: 1,
      explain:
        'Ransomware routinely deletes Volume Shadow Copies right before encryption to stop quick built-in Windows recovery; EDR tools watch closely for this.',
    },
  ],
  computeTelemetry(state, idx) {
    let hosts = '0 / 5';
    let exfil = '0';
    let enc = '0%';
    let rec = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      hosts = '1 / 5';
      rec = 92;
      status = 'warn';
    } else if (idx === 2) {
      hosts = '1 / 5';
      rec = 65;
      status = 'warn';
    } else if (idx === 3) {
      hosts = `${state.infectedHosts} / 5`;
      rec = 42;
      status = 'warn';
    } else if (idx === 4) {
      hosts = `${state.infectedHosts} / 5`;
      exfil = `${state.exfilGB}`;
      rec = 35;
      status = 'danger';
    } else if (idx === 5) {
      hosts = '5 / 5';
      exfil = `${state.exfilGB}`;
      enc = `${state.encryptedPct}%`;
      rec = 10;
      status = 'danger';
    } else if (idx === 6) {
      const def = getRansomwareDefenseStrength(state);
      const contained = state.defenses.edr || state.defenses.segment;
      hosts = state.defenses.edr ? '1 (ISOLATED)' : state.defenses.segment ? '1 / 5' : '5 / 5';
      exfil = contained ? '0' : '120';
      enc = state.defenses.edr ? '0%' : state.defenses.segment ? '4%' : '82%';
      rec = state.defenses.immutable ? 100 : contained ? 78 : 12;
      status = def >= 0.7 ? 'healthy' : def >= 0.34 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'ENTERPRISE NETWORK & BACKUP STAGE',
      statusDotClass: idx === 0 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Infected Hosts', value: hosts, valueClass: palette.text },
        { label: 'Exfiltrated', value: exfil, unit: 'GB', valueClass: 'text-slate-200' },
        { label: 'Encrypted Files', value: enc, valueClass: palette.text },
        {
          label: 'Recovery Ready',
          value: `${rec}%`,
          valueClass: palette.text,
          bar: { pct: rec, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Verify Nightly Backup Snapshot',
        accent: 'sky',
        onClick: () => {
          triggerBurst('snap');
          toast('Clean encrypted snapshot verified in offline backup vault.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'phish', label: 'Phishing Macro' },
          { value: 'rdp', label: 'Exposed RDP' },
          { value: 'vpn', label: 'Unpatched VPN' },
        ],
        value: state.entryVector,
        accent: 'amber',
        onChange: (v) => {
          state.entryVector = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addActionButton(container, {
        label: 'Simulate Shadow Copy Wipe + Backup Probe',
        accent: 'amber',
        onClick: () => {
          state.probedBackups = true;
          triggerBurst('vss');
          refresh();
          toast('ALERT: vssadmin shadow deletion executed on Workstation A!', 'amber');
        },
      });
    } else if (slideIndex === 3) {
      addSlider(container, {
        label: 'Lateral Spread:',
        min: 1,
        max: 5,
        step: 1,
        value: state.infectedHosts,
        formatValue: (v) => `${v} / 5`,
        onChange: (v) => {
          state.infectedHosts = v;
          refresh();
        },
      });
    } else if (slideIndex === 4) {
      addSlider(container, {
        label: 'Exfil Volume:',
        min: 25,
        max: 500,
        step: 25,
        value: state.exfilGB,
        formatValue: (v) => `${v} GB`,
        onChange: (v) => {
          state.exfilGB = v;
          refresh();
        },
      });
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: `Trigger Encryption Sweep (+15%) · Locked: ${state.encryptedPct}%`,
        accent: 'rose',
        onClick: () => {
          state.encryptedPct = Math.min(100, state.encryptedPct + 15);
          triggerBurst('enc-wave');
          refresh();
          toast(`High-entropy file encryption sweep: ${state.encryptedPct}% of shares locked!`, 'rose');
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'edr', label: 'EDR Auto-Isolate (Stops Host A)', checked: state.defenses.edr },
          { key: 'segment', label: 'Zero-Trust Segment (Blocks Lateral)', checked: state.defenses.segment },
          { key: 'immutable', label: 'Immutable 3-2-1 Vault (100% Recovery)', checked: state.defenses.immutable },
        ],
        onToggle: (key, next) => {
          state.defenses[key as keyof RansomwareState['defenses']] = next;
          refresh();
          if (getRansomwareDefenseStrength(state) === 1) {
            toast('Intrusion contained on Workstation A; immutable backups intact!', 'emerald');
          }
        },
      });
    }
  },
  scene: createRansomwareScene(),
});
