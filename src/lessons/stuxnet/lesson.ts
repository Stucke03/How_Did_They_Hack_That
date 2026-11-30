import { addActionButton, addChoiceGroup, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import {
  createStuxnetScene,
  getStuxnetHardeningStrength,
  getStuxnetIrStrength,
  type StuxnetState,
} from './scene';

export const stuxnetLesson = defineLesson<StuxnetState>({
  meta: getLessonMeta('stuxnet_2010'),
  pageDescription:
    'Interactive 8-step case study of the 2010 Stuxnet cyber-physical attack: USB air-gap jump, 4 Windows zero-days, Siemens PLC rootkit, SCADA sensor replay, discovery, and OT hardening.',
  headerBadge: 'CASE STUDY',
  stageLabel: 'NATANZ OT // AIR-GAPPED ICS STAGE',
  legend: [
    { label: 'Normal OT', dotClass: 'bg-sky-400' },
    { label: 'USB / 0-Day', dotClass: 'bg-amber-400' },
    { label: 'PLC Sabotage', dotClass: 'bg-rose-500' },
    { label: 'Defended', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Historical educational case study based on public forensic analyses of Stuxnet (2009–2010). All telemetry shown is synthetic.',
  createInitialState: () => ({
    zeroDayView: 'lnk',
    attackPhase: 'overspeed',
    ruinedCount: 984,
    ir: {
      discovery: true,
      patches: true,
      icsClean: true,
    },
    hardening: {
      usbKiosk: true,
      plcIntegrity: true,
      oobSensor: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // AIR-GAPPED OT',
      category: 'Historical Context (2009)',
      bulletsTitle: 'Inside an Air-Gapped Facility',
      badgeColor: 'sky',
      title: 'Air-Gapped Industrial Control Facility',
      summary:
        'Iran’s Natanz nuclear enrichment plant kept its Industrial Control Systems (ICS) physically disconnected from the internet ("air-gapped"). Thousands of IR-1 gas centrifuges spun steadily at 1,064 Hz, regulated by Siemens S7-315/417 Programmable Logic Controllers (PLCs).',
      bullets: [
        'Engineers programmed the PLCs using Windows laptops running Siemens Step7 software.',
        'Because the network had no internet cable, operators assumed remote cyberattacks could never reach the plant floor.',
        'However, outside industrial contractors regularly brought laptops and USB thumb drives in and out for maintenance.',
      ],
      inspectorTitle: 'Healthy OT Telemetry',
      inspectorBadge: '1,064 HZ NOMINAL',
      takeaway:
        'An "air gap" is rarely truly sealed—removable USB drives, contractor laptops, and firmware updates routinely bridge the physical divide.',
      getInspectorLog: () =>
        `[SCADA]  Cascade #1–18 Status: NOMINAL | Frequency: 1,064 Hz (63,840 RPM)\n[PLC]    Siemens S7-315 -> Vacon Frequency Converters: Steady State\n[AIRGAP] No external internet link | Contractor maintenance via USB/laptops`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // USB AIR-GAP JUMP',
      category: 'Initial Access · 4 Zero-Days',
      bulletsTitle: 'Crossing the Physical Air Gap',
      badgeColor: 'amber',
      title: 'Jumping the Air Gap via USB & Zero-Days',
      summary:
        'To reach an offline plant, Stuxnet’s creators first infected five external industrial contracting firms in Iran. When a contractor plugged an infected USB drive into an internal Windows engineering PC, a zero-day shortcut vulnerability (`CVE-2010-2568`) executed Stuxnet silently—without the user even clicking a file.',
      bullets: [
        'Packed an unprecedented FOUR Windows zero-day vulnerabilities (LNK USB auto-exec, Print Spooler, and two privilege-escalation bugs).',
        'Signed its kernel drivers using REAL digital certificates stolen from Taiwanese hardware makers Realtek and JMicron to evade Windows warnings.',
        'Spread silently across internal Windows machines looking ONLY for Siemens Step7 engineering software—staying completely dormant on ordinary PCs.',
      ],
      inspectorTitle: 'Zero-Day & Cert Forensics',
      inspectorBadge: '4 ZERO-DAYS',
      takeaway:
        'Stuxnet proved that physical isolation alone fails when removable media and unverified contractor laptops can enter the OT perimeter.',
      attackTechniques: ['T1091', 'T1210', 'T1553.002'],
      getInspectorLog: (s) => {
        const map = {
          lnk: `[USB]    CVE-2010-2568 (.LNK icon parser) triggered on folder view—0 clicks!\n[CERT]   mrxcls.sys signed with stolen Realtek Semiconductor Corp. certificate`,
          spool: `[LAN]    CVE-2010-2729 (Windows Print Spooler) spread silently across plant LAN\n[PRIV]   Win32k / Task Scheduler 0-days escalated to NT AUTHORITY\\SYSTEM`,
          filter: `[CHECK]  Searching host for Siemens Step7 (s7otbxdx.dll)...\n[MATCH]  Engineering Workstation found -> Preparing PLC rootkit payload!`,
        };
        return map[s.zeroDayView];
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // PLC ROOTKIT',
      category: 'OT Weaponization',
      bulletsTitle: 'Infecting Physical Industrial Controllers',
      badgeColor: 'amber',
      title: 'Siemens Step7 Hook & PLC Rootkit',
      summary:
        'Once Stuxnet landed on a Step7 engineering workstation, it replaced the legitimate Siemens library (`s7otbxdx.dll`). The next time an engineer connected to a Siemens S7-315 PLC, Stuxnet silently injected the world’s first PLC rootkit directly into the controller’s memory.',
      bullets: [
        'Verified the exact physical setup: only activated if the PLC controlled 33+ Vacon or Fararo Paya frequency converters running between 807–1,210 Hz!',
        'Intercepted all read commands from Step7 so engineers inspecting the PLC’s code saw ONLY the clean original program—never the rogue blocks.',
        'This surgical hardware fingerprinting ensured Stuxnet wouldn’t detonate on unrelated power plants or factories.',
      ],
      inspectorTitle: 'PLC Memory Injection Log',
      inspectorBadge: 'S7-315 HOOKED',
      takeaway:
        'Stuxnet didn’t just attack Windows—it wrote custom industrial control code to hijack physical machinery while hiding from engineering diagnostics.',
      attackTechniques: ['T1574.001', 'T1014'],
      getInspectorLog: () =>
        `[HOOK]   Replaced s7otbxdx.dll on Step7 Engineering Workstation\n[VERIFY] Target Vacon frequency drives detected (Count: 164 | Freq: 1,064 Hz)\n[INJECT] Wrote rogue FC/DB blocks into Siemens S7-315 OB1 & OB35 cycle`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // SENSOR REPLAY',
      category: 'Stealth Deception',
      bulletsTitle: 'Blinding the Control Room',
      badgeColor: 'rose',
      title: 'The 21-Second SCADA Sensor Replay Attack',
      summary:
        'Before tampering with a single centrifuge, Stuxnet quietly recorded 21 seconds of normal, healthy sensor readings from the plant floor. Whenever it launched an attack cycle, it looped that fake recording back to the control room SCADA monitors.',
      bullets: [
        'Operators watching SCADA screens saw steady 1,064 Hz green indicators—even while centrifuges roared out of control behind concrete walls.',
        'Safety interlocks and automated shutdown alarms were simultaneously suppressed by the rogue PLC logic.',
        'Because failures appeared random and intermittent over months, engineers blamed faulty Iranian parts or their own technicians instead of malware!',
      ],
      inspectorTitle: 'SCADA Telemetry Spoofing',
      inspectorBadge: 'REPLAY LOOP',
      takeaway:
        'By feeding operators recorded normal telemetry, Stuxnet turned a digital attack into a months-long psychological mystery.',
      attackTechniques: ['T1565.002', 'T1014'],
      getInspectorLog: (s) =>
        `[REAL]   Actual Centrifuge Frequency : ${s.attackPhase === 'overspeed' ? '1,410 Hz (CRITICAL STRESS!)' : s.attackPhase === 'slow' ? '2 Hz (RESONANCE DROP!)' : '1,064 Hz (Normal)'}\n[SCADA]  Operator Screen Reading     : 1,064 Hz [REPLAYING 21s RECORDING]\n[ALARM]  Hardware safety shutdown    : SUPPRESSED BY PLC ROOTKIT`,
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // SABOTAGE',
      category: 'Cyber-Physical Destruction',
      bulletsTitle: 'How Code Physically Broke Hardware',
      badgeColor: 'rose',
      title: 'Centrifuge Over-Speed & Resonance Destruction',
      summary:
        'Roughly once every 27 days, Stuxnet pushed centrifuge speeds from 1,064 Hz up to 1,410 Hz for 15 minutes, then later plunged them down to 2 Hz—pushing fragile aluminum rotors through violent harmonic resonance frequencies until they warped and shattered.',
      bullets: [
        'Slow, periodic sabotage maximized confusion and avoided triggering an immediate plant-wide investigation.',
        'A second variant also altered valve pressures inside cascades to degrade uranium enrichment efficiency.',
        'Toggle the attack cycle below to compare real physical rotor stress against what the blinded SCADA display showed.',
      ],
      inspectorTitle: 'Physical Rotor Stress Monitor',
      inspectorBadge: 'HARDWARE FAILURE',
      takeaway:
        'Stuxnet crossed a historic threshold: purely digital code caused real-world kinetic destruction of hardened industrial hardware.',
      attackTechniques: ['T1565', 'T1489'],
      getInspectorLog: (s) =>
        `[CYCLE]  Day 27 Sabotage Burst -> Mode: ${s.attackPhase.toUpperCase()}\n[STRESS] Rotor vibration exceeding mechanical tolerance -> Bearing seizure\n[DAMAGE] Cumulative IR-1 centrifuges physically destroyed: ~${s.ruinedCount} units`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // ESCAPE & IMPACT',
      category: 'Global Spillover (2010)',
      bulletsTitle: 'Fallout & Accidental Escape',
      badgeColor: 'rose',
      title: '~1,000 Centrifuges Destroyed & Global Escape',
      summary:
        'Between late 2009 and 2010, international inspectors noticed Iran replacing roughly 984–1,000 damaged IR-1 centrifuges—far above normal failure rates. Eventually, a more aggressive 2010 variant spread back out on an engineer’s laptop onto the public internet, infecting 100,000+ Windows PCs worldwide (dormant outside Natanz).',
      bullets: [
        'Estimated ~1,000 IR-1 centrifuges physically destroyed, setting back uranium enrichment operations significantly.',
        'Spread to ~100,000+ hosts across Iran, Indonesia, India, and beyond—though its PLC payload stayed harmless without Natanz’s exact hardware.',
        'That accidental escape onto an ordinary PC in Iran is what finally blew Stuxnet’s cover!',
      ],
      inspectorTitle: 'Global Infection & IAEA Impact',
      inspectorBadge: '100K HOSTS HIT',
      takeaway:
        'Even the most tightly targeted self-propagating cyber weapon rarely stays completely contained once released into the wild.',
      attackTechniques: ['T1091', 'T1489'],
      getInspectorLog: () =>
        `[IAEA]   ~984–1,000 IR-1 centrifuges removed & replaced at Natanz (2009–2010)\n[ESCAPE] Variant 1.101 spread onto public internet -> ~100,000+ PCs infected\n[EXPOSED] Mysterious BSOD reboots on a client machine triggered outside investigation`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // INCIDENT RESPONSE',
      category: 'How Defenders Responded',
      bulletsTitle: 'Discovery, Analysis & Remediation (2010)',
      badgeColor: 'sky',
      title: 'Incident Response: Discovery by VirusBlokAda & Global Patch',
      summary:
        'Unlike loud ransomware, Stuxnet ran silently for over a year until a small Belarusian antivirus firm spotted an anomaly in June 2010. Toggle each real-world response milestone below to trace how defenders uncovered and neutralized it.',
      bullets: [
        'June 2010 Discovery: Sergey Ulasen at VirusBlokAda investigated a customer’s constantly rebooting PC in Iran and uncovered the zero-day LNK worm + stolen Realtek cert.',
        'Global Reverse Engineering: Symantec, Kaspersky, and ICS expert Ralph Langner spent months decoding the encrypted PLC payload—proving it specifically targeted Natanz centrifuges.',
        'Vendor & Plant Remediation: Microsoft issued emergency patches for all 4 zero-days (MS10-046/061/073/092), VeriSign revoked the stolen certs, Siemens released Step7 cleanup tools, and Natanz physically replaced ~1,000 centrifuges and tightened air-gap controls.',
      ],
      inspectorTitle: '2010 Real-World IR Timeline',
      inspectorBadge: 'RESPONSE LOG',
      takeaway:
        'Without external security researchers reverse-engineering an escaped sample, Stuxnet’s replay deception could have kept operators guessing far longer.',
      getInspectorLog: (s) => {
        const active: string[] = [];
        if (s.ir.discovery) active.push('VIRUSBLOKADA_FIND');
        if (s.ir.patches) active.push('MS_4x_PATCH+REVOKE');
        if (s.ir.icsClean) active.push('SIEMENS_PLC_CLEAN');
        if (active.length === 0) {
          return `[UNSEEN] No response actions selected — PLC rootkit still silently cracking rotors!\n[ACTION] Toggle the real-world 2010 discovery & response milestones below.`;
        }
        const lines = [`[IR OPS]  Completed: ${active.join(' + ')}`];
        if (s.ir.discovery) lines.push(`[2010-06] VirusBlokAda + Langner/Symantec decoded hidden S7-315 PLC sabotage`);
        if (s.ir.patches) lines.push(`[2010-08] Microsoft patched all 4 zero-days; Realtek & JMicron certs revoked`);
        if (s.ir.icsClean) lines.push(`[PLANT]   Siemens PLC scan removed rogue blocks; ~1,000 centrifuges replaced`);
        return lines.join('\n');
      },
    },
    {
      id: 8,
      phaseCode: 'PHASE 08 // OT HARDENING',
      category: 'Post-Incident Lessons Learned',
      bulletsTitle: 'Modern Industrial (OT/ICS) Defense',
      badgeColor: 'emerald',
      title: 'Hardening Air-Gapped OT & PLC Environments',
      summary:
        'Stuxnet permanently changed how power grids, water plants, and factories defend Operational Technology (OT). Toggle the modern OT security layers below to see how they block Stuxnet’s kill chain.',
      bullets: [
        'USB Sanitization Kiosks & Port Locks block unauthorized removable media from ever touching engineering workstations.',
        'Independent Out-of-Band Sensors & Physics-Based Monitoring compare physical rotor telemetry directly outside the PLC—defeating replay attacks!',
        'PLC Code Integrity & Application Allowlisting alert immediately if unauthorized Ladder Logic or unsigned/rogue DLLs touch Step7.',
      ],
      inspectorTitle: 'Modern ICS Defense Verification',
      inspectorBadge: 'OT HARDENED',
      takeaway:
        'Air gaps are a speed bump, not a force field—modern OT security enforces USB hygiene, cryptographic PLC integrity, and independent physical monitoring.',
      getInspectorLog: (s) => {
        const active: string[] = [];
        if (s.hardening.usbKiosk) active.push('USB_PORT_LOCK');
        if (s.hardening.plcIntegrity) active.push('PLC_SIGN+ALLOWLIST');
        if (s.hardening.oobSensor) active.push('OOB_PHYSICS_MON');
        if (active.length === 0) {
          return `[EXPOSED] Legacy 2009 OT setup — USB worm infects Step7 & spoofs SCADA!\n[ACTION]  Toggle modern OT/ICS defense layers below.`;
        }
        const lines = [`[DEFENSE] Active: ${active.join(' + ')}`];
        if (s.hardening.usbKiosk) lines.push(`[AIRGAP]  USB ports disabled; files screened through clean transfer kiosk`);
        if (s.hardening.plcIntegrity) {
          lines.push(`[PLC]     Cryptographic PLC auth blocked unauthorized OB1/OB35 logic write`);
        }
        if (s.hardening.oobSensor) lines.push(`[SAFETY]  Independent tachometer detected speed mismatch vs SCADA replay!`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'How did Stuxnet cross the physical "air gap" into the offline Natanz nuclear facility?',
      options: [
        'By guessing the facility’s Wi-Fi password from outside the fence',
        'By infecting external contractors’ machines and riding across the air gap on USB flash drives using a Windows LNK zero-day',
        'By sending phishing emails directly to the uranium centrifuges',
      ],
      answer: 1,
      explain:
        'Stuxnet infected outside contracting firms and leveraged a zero-day USB shortcut vulnerability (CVE-2010-2568) to jump onto offline engineering workstations.',
    },
    {
      q: 'Why didn’t control-room operators immediately notice their centrifuges spinning violently out of spec?',
      options: [
        'Stuxnet turned off all electricity to the control room',
        'Stuxnet recorded 21 seconds of normal sensor readings and replayed that fake data to SCADA monitors during sabotage cycles',
        'The centrifuges had no sensors attached',
      ],
      answer: 1,
      explain:
        'Stuxnet’s PLC rootkit suppressed alarms and looped recorded healthy sensor telemetry back to SCADA screens while physically stressing the rotors.',
    },
    {
      q: 'How was Stuxnet finally discovered in June 2010?',
      options: [
        'A Belarusian antivirus firm (VirusBlokAda) investigated an escaped infection causing blue-screen reboots on a customer’s PC',
        'The attackers emailed Siemens a confession',
        'Windows Defender automatically deleted it inside Natanz in 2009',
      ],
      answer: 0,
      explain:
        'When a more aggressive variant escaped onto the public internet, Sergey Ulasen at VirusBlokAda investigated a client’s rebooting PC and uncovered the zero-day worm.',
    },
  ],
  computeTelemetry(state, idx) {
    let freq = '1,064 Hz';
    let scada = '1,064 Hz';
    let ruined = '0';
    let ot = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      ot = 78;
      status = 'warn';
    } else if (idx === 2) {
      ot = 54;
      status = 'warn';
    } else if (idx === 3) {
      freq = state.attackPhase === 'overspeed' ? '1,410 Hz' : state.attackPhase === 'slow' ? '2 Hz' : '1,064 Hz';
      scada = '1,064 Hz*';
      ruined = '120';
      ot = 28;
      status = 'danger';
    } else if (idx === 4) {
      freq = state.attackPhase === 'slow' ? '2 Hz' : '1,410 Hz';
      scada = '1,064 Hz*';
      ruined = `${state.ruinedCount}`;
      ot = 14;
      status = 'danger';
    } else if (idx === 5) {
      freq = 'FAULT';
      scada = 'EXPOSED';
      ruined = '~1,000';
      ot = 10;
      status = 'danger';
    } else if (idx === 6) {
      const ir = getStuxnetIrStrength(state);
      freq = state.ir.icsClean ? '1,064 Hz' : 'UNSTABLE';
      scada = state.ir.discovery ? 'ALERTED' : 'SPOOFED';
      ruined = '~1,000 (Sunk)';
      ot = Math.round(15 + ir * 75);
      status = ir >= 0.7 ? 'healthy' : ir >= 0.35 ? 'warn' : 'danger';
    } else if (idx === 7) {
      const h = getStuxnetHardeningStrength(state);
      freq = '1,064 Hz';
      scada = state.hardening.oobSensor ? 'VERIFIED' : 'SCADA';
      ruined = h >= 0.7 ? '0' : '~400';
      ot = Math.round(12 + h * 88);
      status = h >= 0.7 ? 'healthy' : h >= 0.34 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'NATANZ OT // AIR-GAPPED ICS STAGE',
      statusDotClass: idx === 0 || idx === 6 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Rotor Speed', value: freq, valueClass: status === 'healthy' ? 'text-sky-300' : palette.text },
        { label: 'SCADA Display', value: scada, valueClass: 'text-emerald-400' },
        { label: 'Ruined Units', value: ruined, valueClass: 'text-slate-200' },
        {
          label: 'OT Integrity',
          value: `${ot}%`,
          valueClass: palette.text,
          bar: { pct: ot, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Poll Centrifuge Telemetry',
        accent: 'sky',
        onClick: () => {
          triggerBurst('ping-ot');
          toast('All cascades spinning nominally at 1,064 Hz behind physical air gap.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'lnk', label: 'USB .LNK 0-Day' },
          { value: 'spool', label: 'Print Spooler LAN' },
          { value: 'filter', label: 'Step7 Target Check' },
        ],
        value: state.zeroDayView,
        accent: 'amber',
        onChange: (v) => {
          state.zeroDayView = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addActionButton(container, {
        label: 'Inject S7-315 PLC Rootkit',
        accent: 'amber',
        onClick: () => {
          triggerBurst('hook-plc');
          toast('Rogue Ladder Logic written to PLC—hidden from Step7 readouts!', 'amber');
        },
      });
    } else if (slideIndex === 3 || slideIndex === 4) {
      addChoiceGroup(container, {
        choices: [
          { value: 'overspeed', label: 'Over-Speed (1,410 Hz)' },
          { value: 'slow', label: 'Drop (2 Hz)' },
          { value: 'normal', label: 'Dormant (1,064 Hz)' },
        ],
        value: state.attackPhase,
        accent: 'rose',
        onChange: (v) => {
          state.attackPhase = v;
          if (slideIndex === 4 && state.attackPhase !== 'normal') {
            state.ruinedCount = Math.min(1000, state.ruinedCount + 8);
          }
          refresh();
          toast(
            `Real rotor: ${state.attackPhase.toUpperCase()} — SCADA screen still replays calm 1,064 Hz!`,
            'rose',
          );
        },
      });
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: 'Simulate Contractor Laptop Escape',
        accent: 'rose',
        onClick: () => {
          triggerBurst('escape');
          toast('Stuxnet jumped back out to the public internet—blowing its own cover!', 'amber');
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'sky',
        items: [
          { key: 'discovery', label: 'VirusBlokAda + Langner (June 2010)', checked: state.ir.discovery },
          { key: 'patches', label: '4x MS Patches + Cert Revoke (Vendor Fix)', checked: state.ir.patches },
          { key: 'icsClean', label: 'Siemens PLC Cleanup (Plant Recovery)', checked: state.ir.icsClean },
        ],
        onToggle: (key, next) => {
          state.ir[key as keyof StuxnetState['ir']] = next;
          refresh();
        },
      });
    } else if (slideIndex === 7) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'usbKiosk', label: 'USB Kiosk + Port Locks (Seals Air Gap)', checked: state.hardening.usbKiosk },
          { key: 'plcIntegrity', label: 'Signed PLC + Allowlist (Blocks Rootkit)', checked: state.hardening.plcIntegrity },
          { key: 'oobSensor', label: 'Out-of-Band Sensors (Beats Replay)', checked: state.hardening.oobSensor },
        ],
        onToggle: (key, next) => {
          state.hardening[key as keyof StuxnetState['hardening']] = next;
          refresh();
          if (getStuxnetHardeningStrength(state) === 1) {
            toast('Modern OT defenses seal USB entry, PLC writes, and replay spoofing!', 'emerald');
          }
        },
      });
    }
  },
  scene: createStuxnetScene(),
});
