import { addActionButton, addChoiceGroup, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import {
  createNotPetyaScene,
  getNotPetyaHardeningStrength,
  getNotPetyaIrStrength,
  type NotPetyaState,
} from './scene';

export const notpetyaLesson = defineLesson<NotPetyaState>({
  meta: getLessonMeta('notpetya_2017'),
  pageDescription:
    'Interactive 8-step case study of the 2017 NotPetya supply-chain wiper attack, tracing the M.E.Doc backdoor, EternalBlue + Mimikatz propagation, global $10B fallout, real-world incident response, and lessons learned.',
  headerBadge: 'CASE STUDY',
  stageLabel: 'JUNE 27, 2017 // GLOBAL WAN STAGE',
  legend: [
    { label: 'Trusted', dotClass: 'bg-sky-400' },
    { label: 'Backdoor/Creds', dotClass: 'bg-amber-400' },
    { label: 'Wiper Worm', dotClass: 'bg-rose-500' },
    { label: 'Response', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Historical educational case study based on public forensic reporting of the June 2017 NotPetya incident. All telemetry shown is synthetic.',
  createInitialState: () => ({
    supplyWave: 'jun',
    victimProfile: 'maersk',
    wormMode: 'combo',
    spreadSpeed: 90,
    fakePayAttempts: 0,
    impactCase: 'maersk',
    irActions: {
      wanCut: true,
      ghanaDc: true,
      perfcPosteo: true,
    },
    hardening: {
      segment: true,
      tieredAd: true,
      patchBackup: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Historical Context',
      bulletsTitle: 'Before June 27, 2017',
      badgeColor: 'sky',
      title: 'Trusted Tax Software Supply Chain',
      summary:
        'In 2017, M.E.Doc was Ukraine’s ubiquitous tax-filing software, installed at roughly 80% of businesses operating in the country—including local branch offices of global giants like Maersk, Merck, and FedEx/TNT.',
      bullets: [
        'Corporate finance PCs routinely checked `upd.me-doc.com.ua` for signed automatic software updates.',
        'Many multinationals connected tiny regional branch offices directly onto flat global corporate WANs.',
        'Because M.E.Doc updates came over an approved vendor channel, firewalls and antivirus trusted them implicitly.',
      ],
      inspectorTitle: 'Normal Vendor Update Traffic',
      inspectorBadge: 'SIGNED UPDATE',
      takeaway:
        'Supply-chain attacks exploit implicit trust: compromising one vendor’s update server grants reach into thousands of unrelated organizations.',
      getInspectorLog: () =>
        `[UPDATE] Odesa Branch PC -> GET https://upd.me-doc.com.ua/check\n[VERIFY] Digital signature: VALID (Intellect-Service LLC)\n[WAN]    Branch connected to Global Active Directory (~150 Domain Controllers)`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // SUPPLY CHAIN',
      category: 'Initial Compromise (Spring 2017)',
      bulletsTitle: 'How Attackers Infiltrated the Vendor',
      badgeColor: 'amber',
      title: 'M.E.Doc Update Server Backdoor',
      summary:
        'Months before the outbreak (April–May 2017), attackers attributed to Russian GRU Unit 74455 (Sandworm) breached M.E.Doc’s update infrastructure and silently injected a backdoor inside legitimate signed updates.',
      bullets: [
        'Malicious code was tucked inside `ZvitPublishedObjects.dll` across three consecutive official updates.',
        'The backdoor quietly collected unique tax IDs (EDRPOU codes) from infected companies so operators could map who was connected.',
        'Because the updates carried the vendor’s real code-signing certificate, traditional signature-based AV raised no alarm.',
      ],
      inspectorTitle: 'Trojanized Vendor Package',
      inspectorBadge: 'BACKDOOR IMPLANT',
      takeaway:
        'Code signing verifies who built the package—not that the vendor’s build or update server was uncompromised.',
      attackTechniques: ['T1195.002', 'T1553.002'],
      getInspectorLog: (s) => {
        const stages = {
          apr: `[2017-04-14] Update 10.01.175 -> First stealth backdoor module implanted\n[MODULE]     ZvitPublishedObjects.dll signed with legitimate vendor key`,
          may: `[2017-05-15] Update 10.01.180 -> Enhanced C2 beacon + tax-ID beacon\n[TELEMETRY]  Mapped corporate victims across finance, shipping, energy & gov`,
          jun: `[2017-06-22] Update 10.01.189 -> Final staging update pushed 5 days pre-attack\n[STATUS]     Thousands of corporate endpoints silently waiting for trigger`,
        };
        return stages[s.supplyWave];
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // PATIENT ZERO',
      category: 'June 27, 2017 · 10:30 UTC',
      bulletsTitle: 'The Detonation Trigger',
      badgeColor: 'amber',
      title: 'Weaponized Auto-Update Detonation',
      summary:
        'On the eve of Ukraine’s Constitution Day holiday, attackers hijacked M.E.Doc’s update server to push the NotPetya payload (`perfc.dat`). A single finance PC in a branch office—like Maersk’s office in Odesa—became Patient Zero.',
      bullets: [
        'The M.E.Doc updater (`ezvit.exe`) spawned `rundll32.exe` to execute the destructive payload in memory.',
        'NotPetya did not restrict itself to Ukrainian IPs—once inside a multinational branch, it immediately scanned every reachable subnet.',
        'Organizations with zero Ukrainian headquarters were hit solely because one regional office filed local taxes.',
      ],
      inspectorTitle: 'Patient Zero Process Tree',
      inspectorBadge: 'EXECUTION',
      takeaway:
        'A single unsegmented branch-office workstation can become the entry door to an entire multinational enterprise.',
      attackTechniques: ['T1195.002', 'T1218.011'],
      getInspectorLog: (s) =>
        `[10:30:14 UTC] Odesa Branch PC pulled malicious update from upd.me-doc.com.ua\n[PROCESS]      ezvit.exe -> rundll32.exe C:\\Windows\\perfc.dat, #1\n[TARGET]       Active victim profile: ${s.victimProfile.toUpperCase()} branch office`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // WORM SPREAD',
      category: 'Minutes 1–7 · Hyper-Propagation',
      bulletsTitle: 'Why Patching Alone Wasn’t Enough',
      badgeColor: 'rose',
      title: 'Dual Worm: EternalBlue + Mimikatz',
      summary:
        'NotPetya’s terrifying speed came from combining two propagation engines: EternalBlue (MS17-010) to hit unpatched Windows servers, PLUS a Mimikatz-style credential dumper + PsExec/WMIC to infect fully patched machines using stolen Domain Admin credentials!',
      bullets: [
        'Unpatched hosts fell instantly via SMBv1 EternalBlue / EternalRomance exploits (leaked from NSA Shadow Brokers).',
        'On EVERY infected host, NotPetya dumped plaintext passwords & NTLM hashes from Windows LSASS memory.',
        'Using stolen Domain Admin creds, it jumped across flat WAN links to fully patched servers—blanketing Maersk’s global network in ~7 minutes!',
      ],
      inspectorTitle: 'Dual-Engine Lateral Movement',
      inspectorBadge: 'WORM ACTIVE',
      takeaway:
        'Patching EternalBlue alone did NOT save organizations if even ONE unpatched PC let NotPetya steal cached Domain Admin credentials.',
      attackTechniques: ['T1210', 'T1003.001', 'T1021.002'],
      getInspectorLog: (s) => {
        if (s.wormMode === 'eternalblue') {
          return `[EXPLOIT]  TCP/445 SMBv1 EternalBlue (MS17-010) -> Unpatched servers compromised\n[SPEED]    Automatic subnet sweep infecting adjacent hosts in seconds\n[NOTE]     Even 1 unpatched legacy server breaks open the entire domain!`;
        }
        if (s.wormMode === 'mimikatz') {
          return `[CREDDUMP] Extracted cached Domain Admin credentials from LSASS memory\n[LATERAL]  PsExec / WMIC pushed perfc.dat to FULLY PATCHED Domain Controllers!\n[RESULT]   Crossed global WAN from Odesa -> Europe -> Americas in <7 min`;
        }
        return `[COMBO]    EternalBlue (unpatched) + LSASS Credential Dump + PsExec (patched)\n[WAN]      All ~150 Active Directory Domain Controllers overwritten simultaneously\n[SPEED]    Global spread velocity: ${s.spreadSpeed}% (Maersk hit in ~7 minutes)`;
      },
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // WIPER PAYLOAD',
      category: 'Destructive Sabotage',
      bulletsTitle: 'Disguised as Ransomware—Built to Destroy',
      badgeColor: 'rose',
      title: 'Fake Ransomware: Irreversible MBR Wiper',
      summary:
        'After propagating for ~10–60 minutes, NotPetya overwrote the Master Boot Record (MBR), encrypted the NTFS Master File Table (MFT), and forced a reboot to a chilling red-and-black ransom screen demanding $300 in Bitcoin.',
      bullets: [
        'Forensic analysts quickly discovered a devastating twist: the "personal installation key" shown on screen was completely random data—NOT an encrypted decryption key!',
        'NotPetya overwrote the boot sector without ever saving the original data, making decryption mathematically impossible.',
        'The ransom screen was pure psychological cover for a geopolitical destructive wiper.',
      ],
      inspectorTitle: 'Disk & Boot Sector Forensics',
      inspectorBadge: 'IRREVERSIBLE WIPE',
      takeaway:
        'Not every "ransomware" screen is financially motivated—destructive wipers masquerade as ransomware to sow chaos and delay response.',
      attackTechniques: ['T1561.002', 'T1561.001', 'T1486'],
      getInspectorLog: (s) =>
        `[DISK]    Overwrote \\\\.\\PhysicalDrive0 MBR + encrypted NTFS MFT (Salsa20)\n[REBOOT]  Triggered forced reboot -> Fake "CHKDSK" screen masking encryption\n[RANSOM]  Demanded $300 BTC to 1Mz7153HMuxXTuR2R1t78mGSdzaAtNbBWX\n[TRUTH]   Decryption key valid? NO (Installation key = random garbage!) | Payment tests: ${s.fakePayAttempts}`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // GLOBAL IMPACT',
      category: 'Collateral Catastrophe',
      bulletsTitle: 'Real-World Global Fallout ($10B+)',
      badgeColor: 'rose',
      title: 'Global Shipping, Pharma & Infrastructure Halted',
      summary:
        'Although launched via Ukrainian tax software, NotPetya spilled uncontrollably across corporate WANs worldwide—causing over $10 billion in total damages across 65+ countries.',
      bullets: [
        'Maersk (20% of global ocean freight): ~49,000 laptops, ~4,000 servers, and 76 port terminals frozen (~$300M loss).',
        'Merck (pharmaceuticals): Vaccine production & R&D halted across thousands of systems (~$870M+ loss).',
        'FedEx / TNT Express (~$400M), Mondelēz (~$100M), Reckitt Benckiser, Saint-Gobain, plus Ukrainian hospitals, banks, and Chernobyl monitoring sensors.',
      ],
      inspectorTitle: 'Documented Victim Impact Ledger',
      inspectorBadge: '$10B+ DAMAGE',
      takeaway:
        'In an interconnected global economy, cyber weapons targeting one region routinely trigger massive worldwide collateral damage.',
      attackTechniques: ['T1561.002', 'T1489'],
      getInspectorLog: (s) => {
        const victims = {
          maersk: `[MAERSK]  49,000 laptops + 4,000 servers + 150 Domain Controllers wiped\n[IMPACT]  76 global shipping terminals halted; cranes idle | Loss: ~$300M`,
          merck: `[MERCK]   ~30,000 endpoints & 7,500 servers disrupted across manufacturing\n[IMPACT]  Had to borrow HPV vaccine doses from CDC stockpile | Loss: ~$870M+`,
          tnt: `[TNT/FDX] European parcel hub in Liege forced onto pen-and-paper sorting\n[IMPACT]  Weeks of severe shipping delays & lost customers | Loss: ~$400M`,
          ukraine: `[UKRAINE] Banks, ATMs, Kyiv metro card readers, postal service & hospitals hit\n[IMPACT]  Chernobyl radiation sensors offline—staff switched to handheld Geiger counters`,
        };
        return victims[s.impactCase];
      },
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // INCIDENT RESPONSE',
      category: 'How Defenders Responded',
      bulletsTitle: 'Real-World Emergency Response & Recovery',
      badgeColor: 'sky',
      title: 'Incident Response: Cable Pulls & The Ghana DC',
      summary:
        'There was NO decryption key—recovery depended entirely on frantic human incident response, physical air-gapping, community research, and one extraordinary stroke of luck in West Africa. Toggle each real-world response action below.',
      bullets: [
        'Physical WAN Severance: Maersk engineers sprinted down hallways physically yanking network cables and disconnecting their global WAN within ~2 hours.',
        'The Ghana Domain Controller Miracle: All ~150 of Maersk’s Domain Controllers were wiped EXCEPT one in Ghana that was offline due to a local power outage! Staff flew its hard drive from Ghana → Lagos → London to restore Active Directory.',
        'Community Kill-Switch & Posteo Shutdown: Researcher Amit Serper found creating a read-only `C:\\Windows\\perfc` file vaccinated hosts, while Posteo shut down the attackers’ email address so victims knew paying was useless.',
      ],
      inspectorTitle: 'Real-World IR Action Log',
      inspectorBadge: 'RESPONSE ACTIVE',
      takeaway:
        'When backups and Domain Controllers share the same flat AD network, one accidental offline server (Ghana) was the thin line between rebuilding in 10 days vs. starting from zero.',
      getInspectorLog: (s) => {
        const done: string[] = [];
        if (s.irActions.wanCut) done.push('WAN_SEVERED');
        if (s.irActions.ghanaDc) done.push('GHANA_DC_RELAY');
        if (s.irActions.perfcPosteo) done.push('PERFC_VACCINE+POSTEO');
        if (done.length === 0) {
          return `[CRISIS]  No IR actions toggled — Global AD destroyed & worm still sweeping!\n[ACTION]  Toggle the real-world June 2017 response actions below.`;
        }
        const lines = [`[IR OPS]  Executed: ${done.join(' + ')}`];
        if (s.irActions.wanCut) lines.push(`[CONTAIN] Global WAN physically unplugged in <2h -> Isolated sites saved`);
        if (s.irActions.ghanaDc) {
          lines.push(`[RECOVER] Offline Ghana DC drive couriered to London -> AD rebuilt in 10 days!`);
        }
        if (s.irActions.perfcPosteo) {
          lines.push(`[VACCINE] Read-only C:\\Windows\\perfc blocks exec | Posteo killed ransom inbox`);
        }
        return lines.join('\n');
      },
    },
    {
      id: 8,
      phaseCode: 'PHASE 08 // HARDENING',
      category: 'Post-Incident Lessons Learned',
      bulletsTitle: 'Architectural Defenses Against the Next NotPetya',
      badgeColor: 'emerald',
      title: 'Post-Incident Hardening & Defense in Depth',
      summary:
        'After rebuilding 49,000+ endpoints and thousands of servers, enterprises worldwide overhauled their security architecture. Toggle the post-NotPetya architectural controls below to verify how they break every link in the kill chain.',
      bullets: [
        'Zero-Trust Branch Segmentation isolates regional offices and vendor tax workstations so a single compromised PC can never traverse the global WAN.',
        'Tiered Active Directory & Credential Guard prevents Domain Admin credentials from ever being cached in workstation memory—neutralizing Mimikatz lateral movement.',
        'Immutable Air-Gapped Backups & Patching (Disable SMBv1 + MS17-010) eliminate EternalBlue and guarantee deterministic AD recovery without relying on a lucky power outage!',
      ],
      inspectorTitle: 'Modern Architecture Verification',
      inspectorBadge: 'HARDENED',
      takeaway:
        'Never rely on luck for recovery—combine network segmentation, tiered identity isolation, SMBv1 removal, and tested offline immutable backups.',
      getInspectorLog: (s) => {
        const active: string[] = [];
        if (s.hardening.segment) active.push('BRANCH_SEGMENT');
        if (s.hardening.tieredAd) active.push('TIERED_AD+CREDGUARD');
        if (s.hardening.patchBackup) active.push('NO_SMBV1+AIRGAP_AD');
        if (active.length === 0) {
          return `[EXPOSED] Flat 2017 architecture active — M.E.Doc PC still wipes global WAN!\n[ACTION]  Toggle modern post-NotPetya defenses below.`;
        }
        const lines = [`[DEFENSE] Active: ${active.join(' + ')}`];
        if (s.hardening.segment) lines.push(`[NETWORK] Odesa tax PC trapped in isolated VLAN -> Global WAN untouched`);
        if (s.hardening.tieredAd) lines.push(`[IDENTITY] Credential Guard blocks LSASS dump -> Zero Domain Admin spread`);
        if (s.hardening.patchBackup) lines.push(`[RESIL]   SMBv1 disabled + immutable offline AD backup verified daily`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'Why did NotPetya still infect thousands of FULLY PATCHED Windows machines despite Microsoft having patched EternalBlue months earlier?',
      options: [
        'Because it also dumped cached Domain Admin credentials from memory (Mimikatz-style) and spread via legitimate PsExec/WMIC admin tools',
        'Because Microsoft’s EternalBlue patch never worked on Windows',
        'Because employees emailed the malware to every server manually',
      ],
      answer: 0,
      explain:
        'NotPetya paired EternalBlue with credential dumping + PsExec/WMIC—so one unpatched machine was enough to harvest admin creds and wipe fully patched hosts.',
    },
    {
      q: 'Why was paying the $300 Bitcoin ransom completely futile for NotPetya victims?',
      options: [
        'Bitcoin transactions were offline in June 2017',
        'NotPetya was actually a destructive wiper: its "installation key" was random garbage and the MBR/MFT could not be decrypted',
        'The ransom screen only appeared on Linux servers',
      ],
      answer: 1,
      explain:
        'Forensics proved NotPetya generated random installation IDs rather than encrypting the decryption key—making it an irreversible wiper disguised as ransomware.',
    },
    {
      q: 'During the 2017 incident response, how did Maersk recover its global Active Directory after ~150 Domain Controllers were wiped?',
      options: [
        'By paying the attackers in Bitcoin for a master decryption key',
        'By retrieving a single unharmed Domain Controller in Ghana that had been offline during a local power outage',
        'By downloading a backup directly from the M.E.Doc update server',
      ],
      answer: 1,
      explain:
        'A local power outage in Ghana accidentally air-gapped one Maersk Domain Controller; engineers couriered its hard drive to London to rebuild global AD.',
    },
  ],
  computeTelemetry(state, idx) {
    let time = 'Pre-Attack';
    let wiped = '0';
    let damage = '$0';
    let resil = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      time = 'Apr–Jun 2017';
      wiped = '0 (Dormant)';
      resil = 82;
      status = 'warn';
    } else if (idx === 2) {
      time = 'T + 0 min';
      wiped = '1 (Odesa)';
      damage = '$10K';
      resil = 64;
      status = 'warn';
    } else if (idx === 3) {
      time = 'T + 7 min';
      wiped = '18,400+';
      damage = '$1.8B';
      resil = 18;
      status = 'danger';
    } else if (idx === 4) {
      time = 'T + 45 min';
      wiped = '49,000+';
      damage = '$4.5B';
      resil = 5;
      status = 'danger';
    } else if (idx === 5) {
      time = 'Global Peak';
      wiped = '300K+ Global';
      damage = '$10B+';
      resil = 4;
      status = 'danger';
    } else if (idx === 6) {
      const ir = getNotPetyaIrStrength(state);
      time = state.irActions.ghanaDc ? 'Day 1–10' : 'Stalled';
      wiped = state.irActions.ghanaDc ? 'Rebuilding' : '49,000+';
      damage = '$10B (Sunk)';
      resil = Math.round(10 + ir * 75);
      status = ir >= 0.75 ? 'healthy' : ir >= 0.35 ? 'warn' : 'danger';
    } else if (idx === 7) {
      const h = getNotPetyaHardeningStrength(state);
      time = 'Contained';
      wiped = state.hardening.segment ? '1 (VLAN)' : state.hardening.tieredAd ? '2–5' : '49,000+';
      damage = h >= 0.9 ? 'Minimal' : h >= 0.35 ? 'Limited' : '$10B+';
      resil = Math.round(12 + h * 88);
      status = h >= 0.7 ? 'healthy' : h >= 0.34 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'JUNE 27, 2017 // GLOBAL WAN STAGE',
      statusDotClass: idx === 0 || idx === 6 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Timeline', value: time, valueClass: status === 'healthy' ? 'text-sky-300' : palette.text },
        { label: 'Wiped Systems', value: wiped, valueClass: palette.text },
        { label: 'Est. Impact', value: damage, valueClass: 'text-slate-200' },
        {
          label: 'Resilience',
          value: `${resil}%`,
          valueClass: palette.text,
          bar: { pct: resil, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Simulate Routine M.E.Doc Update',
        accent: 'sky',
        onClick: () => {
          triggerBurst('update');
          toast('Signed tax software update accepted automatically by corporate firewall.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'apr', label: 'Apr 14 (v175)' },
          { value: 'may', label: 'May 15 (v180)' },
          { value: 'jun', label: 'Jun 22 (v189)' },
        ],
        value: state.supplyWave,
        accent: 'amber',
        onChange: (v) => {
          state.supplyWave = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addChoiceGroup(container, {
        choices: [
          { value: 'maersk', label: 'Maersk (Odesa)' },
          { value: 'merck', label: 'Merck (Ukraine)' },
          { value: 'tnt', label: 'TNT Express' },
        ],
        value: state.victimProfile,
        accent: 'rose',
        onChange: (v) => {
          state.victimProfile = v;
          triggerBurst('trigger');
          refresh();
        },
      });
    } else if (slideIndex === 3) {
      addChoiceGroup(container, {
        choices: [
          { value: 'combo', label: 'Dual Engine (Real)' },
          { value: 'eternalblue', label: 'EternalBlue Only' },
          { value: 'mimikatz', label: 'Mimikatz + PsExec' },
        ],
        value: state.wormMode,
        accent: 'rose',
        onChange: (v) => {
          state.wormMode = v;
          refresh();
        },
      });
    } else if (slideIndex === 4) {
      addActionButton(container, {
        label: 'Test Paying $300 Ransom (Result: IMPOSSIBLE)',
        accent: 'rose',
        onClick: () => {
          state.fakePayAttempts++;
          refresh();
          toast('FAILED: Installation key is random garbage—no decryption key exists!', 'rose');
        },
      });
    } else if (slideIndex === 5) {
      addChoiceGroup(container, {
        choices: [
          { value: 'maersk', label: 'Maersk ($300M)' },
          { value: 'merck', label: 'Merck ($870M+)' },
          { value: 'tnt', label: 'TNT/FedEx ($400M)' },
          { value: 'ukraine', label: 'Ukraine Infra' },
        ],
        value: state.impactCase,
        accent: 'rose',
        onChange: (v) => {
          state.impactCase = v;
          refresh();
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'sky',
        items: [
          { key: 'wanCut', label: 'Unplug Global WAN (Containment)', checked: state.irActions.wanCut },
          { key: 'ghanaDc', label: 'Ghana Offline DC Relay (AD Recovery)', checked: state.irActions.ghanaDc },
          { key: 'perfcPosteo', label: 'perfc Vaccine + Posteo (Community IR)', checked: state.irActions.perfcPosteo },
        ],
        onToggle: (key, next) => {
          state.irActions[key as keyof NotPetyaState['irActions']] = next;
          refresh();
          if (state.irActions.ghanaDc) {
            toast('Ghana DC hard drive couriered to London — rebuilding Global AD!', 'emerald');
          }
        },
      });
    } else if (slideIndex === 7) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'segment', label: 'Zero-Trust Branch VLAN (Contains Patient 0)', checked: state.hardening.segment },
          { key: 'tieredAd', label: 'Tiered AD + Cred Guard (Stops Mimikatz)', checked: state.hardening.tieredAd },
          { key: 'patchBackup', label: 'No SMBv1 + Offline AD (Guaranteed Restore)', checked: state.hardening.patchBackup },
        ],
        onToggle: (key, next) => {
          state.hardening[key as keyof NotPetyaState['hardening']] = next;
          refresh();
          if (getNotPetyaHardeningStrength(state) === 1) {
            toast('Modern architecture stops NotPetya at Patient Zero!', 'emerald');
          }
        },
      });
    }
  },
  scene: createNotPetyaScene(),
});
