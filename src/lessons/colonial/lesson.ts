import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import {
  createColonialScene,
  getColonialHardeningStrength,
  getColonialIrStrength,
  type ColonialState,
} from './scene';

export const colonialLesson = defineLesson<ColonialState>({
  meta: getLessonMeta('colonial_pipeline_2021'),
  pageDescription:
    'Interactive 8-step case study of the 2021 Colonial Pipeline attack: legacy password-only VPN compromise, DarkSide IT encryption, 6-day East Coast fuel shutdown, $4.4M ransom, FBI $2.3M seizure, and IT/OT hardening.',
  headerBadge: 'CASE STUDY',
  stageLabel: 'MAY 2021 // IT BILLING VS OT PIPELINE',
  legend: [
    { label: 'Fuel / IT', dotClass: 'bg-sky-400' },
    { label: 'VPN / Exfil', dotClass: 'bg-amber-400' },
    { label: 'DarkSide', dotClass: 'bg-rose-500' },
    { label: 'FBI / Def', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Historical educational case study based on U.S. Senate testimony, DOJ filings, and Mandiant reporting on the May 2021 Colonial Pipeline attack.',
  createInitialState: () => ({
    exfilGb: 100,
    shutdownDay: 6,
    recoveryView: 'decryptor',
    ir: { restart: true, fbiSeize: true, tsaEo: true },
    hardening: { mfaVpn: true, itOtFallback: true, dlpBackup: true },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Critical Energy Infrastructure',
      bulletsTitle: 'The 5,500-Mile East Coast Fuel Lifeline',
      badgeColor: 'sky',
      title: 'East Coast Fuel Lifeline & Legacy VPN',
      summary:
        'Colonial Pipeline moves ~2.5 million barrels of gasoline, diesel, and jet fuel daily from Texas to New Jersey—roughly 45% of all fuel consumed on the U.S. East Coast. Its physical Operational Technology (OT) SCADA systems were separated from its corporate IT/billing network.',
      bullets: [
        'Corporate IT handled customer billing, scheduling, and fuel delivery accounting.',
        'Operational Technology (OT) controlled the physical pumps, valves, and pipeline pressure.',
        'Quietly sitting on the edge was an inactive legacy VPN profile that had NEVER been upgraded to Multi-Factor Authentication (MFA).',
      ],
      inspectorTitle: 'Baseline Pipeline Operations',
      inspectorBadge: '2.5M BBL/DAY',
      takeaway:
        'Forgotten "legacy" accounts without MFA are among the easiest front doors into otherwise well-defended enterprises.',
      getInspectorLog: () =>
        `[PIPELINE] Status: FLOWING (2.5M barrels/day -> 45% of East Coast fuel)\n[IT / OT]  Corporate Billing IT <-> Segmented from OT Pipeline SCADA\n[RISK]     Legacy VPN profile still enabled: Password-only (MFA = OFF!)`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // LEGACY VPN LOGIN',
      category: 'April 29, 2021 · Initial Access',
      bulletsTitle: 'No Zero-Day. No Phishing. Just One Reused Password.',
      badgeColor: 'amber',
      title: 'One Compromised Legacy VPN Password',
      summary:
        'On April 29, 2021, an affiliate of the DarkSide Ransomware-as-a-Service (RaaS) gang logged straight into Colonial’s corporate network using a single leaked employee password found in a dark-web breach dump—on a legacy VPN account with NO MFA.',
      bullets: [
        'Because the password had been reused on an unrelated breached site, credential stuffing / breach lookup handed attackers valid VPN access.',
        'No zero-day exploit or phishing click was needed—the VPN happily accepted the username and password alone.',
        'The account was supposed to be decommissioned, yet it still granted entry to the corporate IT network!',
      ],
      inspectorTitle: 'VPN Authentication Audit',
      inspectorBadge: 'NO MFA',
      takeaway:
        'A single password-only VPN account can bypass millions of dollars in perimeter security—enforce MFA everywhere and decommission stale accounts.',
      attackTechniques: ['T1133', 'T1078'],
      getInspectorLog: () =>
        `[2021-04-29] Legacy VPN Login -> user=legacy_emp_acct | MFA: NOT REQUIRED\n[SOURCE]     Password matched dark-web credential breach dump (reused)\n[RESULT]     DarkSide affiliate authenticated cleanly into Corporate IT LAN!`,
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // DATA EXFIL',
      category: 'April 29 – May 6 · Double Extortion',
      bulletsTitle: '8 Days of Quiet Staging & Theft',
      badgeColor: 'amber',
      title: 'Exfiltrating ~100 GB Before Encryption',
      summary:
        'Over the next week, the DarkSide affiliate escalated privileges inside the corporate IT network, mapped billing and file servers, and quietly exfiltrated roughly 100 GB of corporate data in just ~2 hours before deploying encryption.',
      bullets: [
        'DarkSide operated as Ransomware-as-a-Service (RaaS): developers built the malware and took a cut while affiliates carried out intrusions.',
        'Exfiltrating 100 GB gave attackers double-extortion leverage—threatening to leak private contracts and employee data.',
        'Crucially, the attackers remained on the corporate IT network and never infected the physical OT pipeline pumps.',
      ],
      inspectorTitle: 'Corporate Egress & Staging Log',
      inspectorBadge: '100 GB STOLEN',
      takeaway:
        'Ransomware groups spend days staging and stealing data silently before detonating encryption—catching anomalous egress stops the attack early.',
      attackTechniques: ['T1560', 'T1567'],
      getInspectorLog: (state) =>
        `[2021-05-06] DarkSide affiliate staged corporate archives on IT file server\n[EGRESS]     Exfiltrated ~${state.exfilGb} GB outbound in ~2 hours\n[SCOPE]      IT Corporate & Billing: COMPROMISED | OT SCADA: UNTOUCHED`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // IT ENCRYPTION',
      category: 'May 7, 2021 · 04:56 AM EDT',
      bulletsTitle: 'Billing Systems Locked at Dawn',
      badgeColor: 'rose',
      title: 'DarkSide Ransomware Hits Corporate Billing IT',
      summary:
        'Just before 5:00 AM on May 7, 2021, an employee in the control room spotted a DarkSide ransom note on a computer screen. DarkSide had encrypted Colonial’s corporate IT and customer billing systems—demanding 75 Bitcoin (~$4.4 million).',
      bullets: [
        'Even though the OT pipeline pumps still worked, Colonial could NOT accurately bill customers or track fuel batches without its IT billing infrastructure.',
        'Leadership also could not immediately guarantee whether attackers had gained a bridge into OT control systems.',
        'Faced with operational blindness and safety risk, executives made a historic call within hours.',
      ],
      inspectorTitle: '04:56 AM Ransom Note Alert',
      inspectorBadge: 'IT LOCKED',
      takeaway:
        'Even when OT control systems stay uninfected, encrypting IT billing and logistics systems can still force physical infrastructure offline.',
      attackTechniques: ['T1486'],
      getInspectorLog: () =>
        `[04:56 EDT]  Ransom note discovered on corporate workstation (DarkSide)\n[LOCKED]     IT billing, ERP & accounting servers encrypted\n[DEMAND]     75 BTC (~$4.4M USD) for decryptor + non-disclosure promise`,
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // OT SHUTDOWN',
      category: 'May 7 – May 12 · 6-Day Halt',
      bulletsTitle: 'Precautionary Shutdown of 5,500 Miles of Pipeline',
      badgeColor: 'rose',
      title: 'Proactive Pipeline Shutdown & Fuel Shortages',
      summary:
        'To contain any risk of IT-to-OT spillover and avoid operating blind without billing systems, Colonial proactively shut down its entire 5,500-mile pipeline for 6 days—triggering the most visible physical cyber-driven disruption in U.S. history.',
      bullets: [
        'Thousands of gas stations across Georgia, North Carolina, South Carolina, and Virginia ran completely dry amid panic buying.',
        'Airlines rerouted flights for refueling; the U.S. Department of Transportation issued a regional state of emergency lifting tanker-truck hours limits.',
        'DarkSide even posted an awkward public apology saying their goal was "to make money, not create problems for society"—and soon shut down under intense U.S. pressure.',
      ],
      inspectorTitle: 'East Coast Supply Disruption',
      inspectorBadge: 'PIPELINE HALTED',
      takeaway:
        'Business dependencies between IT (billing/ERP) and OT (physical operations) mean an IT-only ransomware breach can halt physical national infrastructure.',
      attackTechniques: ['T1489'],
      getInspectorLog: (state) =>
        `[STATUS]   5,500-mile pipeline HALTED (Day ${state.shutdownDay} of 6)\n[SHORTAGE] ~${Math.round(state.shutdownDay * 14)}% of stations in NC/GA/VA reporting fuel outages\n[FEDERAL]  U.S. DOT emergency declared | National media & White House mobilized`,
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // THE RANSOM DILEMMA',
      category: 'May 8, 2021 · Executive Decision',
      bulletsTitle: 'Why Colonial Paid $4.4M—and What Happened Next',
      badgeColor: 'amber',
      title: 'Paying 75 BTC ($4.4M) & The Slow Decryptor',
      summary:
        'Facing nationwide fuel panic and uncertain how long backup restoration would take, Colonial’s CEO authorized paying the 75 BTC (~$4.4M) ransom on May 8 in coordination with FBI visibility. Yet DarkSide’s decryptor proved so agonizingly slow that Colonial mostly recovered using its own backups anyway!',
      bullets: [
        'Even after paying, the attackers’ decryption software crashed and crawled—proving paying a ransom is NOT a magic instant undo button.',
        'Because Colonial immediately looped in the FBI and shared the exact Bitcoin payment addresses, law enforcement could trace every satoshi on the public blockchain.',
        'Compare both recovery paths below: paying for a buggy decryptor vs. restoring from clean backups.',
      ],
      inspectorTitle: 'Ransom Payment & Decryptor Audit',
      inspectorBadge: '75 BTC PAID',
      takeaway:
        'Ransomware decryptors are notoriously buggy and slow—clean, tested offline backups are almost always faster and safer than paying.',
      getInspectorLog: (state) =>
        state.recoveryView === 'decryptor'
          ? `[PAID]     75.0 BTC (~$4.4M) transferred -> DarkSide supplied decryptor\n[REALITY]  Decryptor ran painfully slow -> Restored mostly from clean backups anyway!`
          : `[BACKUPS]  IT teams rebuilt billing & scheduling servers from clean backups\n[RESTART]  Pipeline restarted May 12, 2021 (full East Coast flow restored days later)`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // INCIDENT RESPONSE',
      category: 'How Defenders & FBI Responded',
      bulletsTitle: 'Containment, Pipeline Restart & Historic FBI Seizure',
      badgeColor: 'sky',
      title: 'Incident Response: FBI Seizes 63.7 BTC ($2.3M)',
      summary:
        'Because Colonial notified the FBI early and shared transaction details, the DOJ and FBI pulled off a watershed moment in cybercrime response: tracing the Bitcoin hops across the blockchain and seizing 63.7 BTC (~$2.3M) straight out of a DarkSide wallet! Toggle each response milestone below.',
      bullets: [
        'Immediate Containment & Federal Coordination (May 7): Halted pipeline safely, engaged Mandiant, CISA, and FBI immediately.',
        'Historic FBI Crypto Seizure (June 7, 2021): Using blockchain tracing and a federal seizure warrant, the FBI obtained the private key to an intermediate wallet and clawed back 63.7 of the 75 BTC!',
        'National Policy Reform: Triggered White House Executive Order 14028 (Zero Trust & SBOMs) and mandatory TSA Pipeline Cybersecurity Directives.',
      ],
      inspectorTitle: 'DOJ / FBI & Federal Response Log',
      inspectorBadge: '63.7 BTC SEIZED',
      takeaway:
        'Early transparent reporting to law enforcement (FBI/CISA) enabled the first major federal cryptocurrency clawback from a ransomware gang.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.ir.restart) active.push('SAFE_OT_RESTART');
        if (state.ir.fbiSeize) active.push('FBI_63.7BTC_SEIZURE');
        if (state.ir.tsaEo) active.push('EO14028+TSA_RULES');
        if (active.length === 0) return `[PENDING] Toggle the real-world May–June 2021 response milestones below.`;
        const lines = [`[IR OPS]  Executed: ${active.join(' + ')}`];
        if (state.ir.restart)
          lines.push(`[MAY 12]  IT billing restored via backups + Mandiant; pipeline restarted safely`);
        if (state.ir.fbiSeize)
          lines.push(`[JUN 07]  FBI traced blockchain hops & seized 63.7 BTC (~$2.3M) with warrant!`);
        if (state.ir.tsaEo)
          lines.push(`[POLICY]  White House EO 14028 + mandatory TSA pipeline security directives issued`);
        return lines.join('\n');
      },
    },
    {
      id: 8,
      phaseCode: 'PHASE 08 // HARDENING',
      category: 'Post-Incident Lessons Learned',
      bulletsTitle: 'Stopping Legacy-VPN Ransomware Cold',
      badgeColor: 'emerald',
      title: 'Universal MFA, Account Hygiene & IT/OT Decoupling',
      summary:
        'A billion-dollar national fuel crisis started with one password-only VPN account. Toggle the modern controls below to see how simple, disciplined identity and resilience engineering would have stopped the Colonial Pipeline attack at step one.',
      bullets: [
        'Universal Phishing-Resistant MFA + Decommissioning Stale Accounts immediately blocks reused leaked passwords on every VPN and remote gateway.',
        'Decoupled IT/OT Business Continuity allows safe manual/fallback billing so an IT incident never forces a 6-day physical pipeline shutdown.',
        'Egress DLP + Tested Rapid Backup Restore catches 100 GB bulk staging before encryption and eliminates any pressure to pay ransoms.',
      ],
      inspectorTitle: 'Modern Infrastructure Defense Check',
      inspectorBadge: 'HARDENED',
      takeaway:
        'Enforcing MFA on 100% of remote access—especially forgotten legacy VPNs—is one of the highest-ROI controls in all of cybersecurity.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.hardening.mfaVpn) active.push('100%_MFA+PRUNE_VPN');
        if (state.hardening.itOtFallback) active.push('IT_OT_CONTINUITY');
        if (state.hardening.dlpBackup) active.push('DLP+RAPID_RESTORE');
        if (active.length === 0)
          return `[EXPOSED] Legacy password-only VPN still open — DarkSide walks right in!\n[ACTION]  Toggle modern controls below.`;
        const lines = [`[DEFENSE] Active: ${active.join(' + ')}`];
        if (state.hardening.mfaVpn)
          lines.push(`[VPN]     Stale account disabled & FIDO2 MFA enforced -> Leaked password REJECTED`);
        if (state.hardening.itOtFallback)
          lines.push(`[OT]      Decoupled fallback scheduling keeps 2.5M bbl/d flowing safely`);
        if (state.hardening.dlpBackup)
          lines.push(`[SOC]     DLP alerts on bulk egress; rapid offline restore ready (<4h RTO)`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'How did the DarkSide ransomware affiliate initially gain access to Colonial Pipeline’s network?',
      options: [
        'By exploiting a zero-day flaw in the physical pipeline pumps',
        'By logging into an inactive legacy VPN account that lacked Multi-Factor Authentication using a single leaked password',
        'By physically breaking into a fuel pumping station in Texas',
      ],
      answer: 1,
      explain:
        'Attackers used a single reused password from an unrelated data breach to log straight into a forgotten legacy VPN account without MFA.',
    },
    {
      q: 'Why did Colonial Pipeline shut down 5,500 miles of physical fuel pipeline if DarkSide never encrypted the OT pipeline SCADA controls?',
      options: [
        'Because encrypting corporate IT crippled billing/scheduling and leadership could not risk IT-to-OT spillover while operating blind',
        'Because DarkSide physically closed the valves using a Stuxnet PLC rootkit',
        'Because the U.S. government ordered pipelines to close for maintenance',
      ],
      answer: 0,
      explain:
        'Corporate IT billing dependency and fear of lateral spillover into OT forced Colonial to proactively halt the pipeline for 6 days.',
    },
    {
      q: 'What historic law-enforcement breakthrough occurred a month after Colonial paid the 75 BTC ransom?',
      options: [
        'DarkSide refunded the ransom voluntarily',
        'The FBI traced the Bitcoin transactions on the blockchain and seized 63.7 BTC (~$2.3M) back from an attacker-controlled wallet',
        'Bitcoin reversed the blockchain back to May 7',
      ],
      answer: 1,
      explain:
        'Early cooperation with the FBI enabled blockchain tracing and a federal seizure warrant that recovered 63.7 of the 75 BTC.',
    },
  ],
  computeTelemetry(state, idx) {
    let flow = '2.5M bbl/d';
    let ot = 'NO';
    let btc = '$0';
    let health = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      health = 80;
      status = 'warn';
    } else if (idx === 2) {
      btc = `${state.exfilGb}GB Out`;
      health = 62;
      status = 'warn';
    } else if (idx === 3) {
      flow = 'AT RISK';
      ot = 'NO (IT Only)';
      btc = '$4.4M Ask';
      health = 38;
      status = 'danger';
    } else if (idx === 4) {
      flow = '0 (HALTED)';
      ot = 'NO (Precaut)';
      btc = '$4.4M Ask';
      health = Math.max(10, 48 - state.shutdownDay * 6);
      status = 'danger';
    } else if (idx === 5) {
      flow = '0 (HALTED)';
      ot = 'NO';
      btc = '75 BTC Paid';
      health = 24;
      status = 'warn';
    } else if (idx === 6) {
      const ir = getColonialIrStrength(state);
      flow = state.ir.restart ? '2.5M bbl/d' : 'HALTED';
      ot = 'CLEAN';
      btc = state.ir.fbiSeize ? '$2.3M Seized' : '$4.4M Paid';
      health = Math.round(25 + ir * 70);
      status = ir >= 0.7 ? 'healthy' : 'warn';
    } else if (idx === 7) {
      const h = getColonialHardeningStrength(state);
      flow = '2.5M bbl/d';
      ot = 'ISOLATED';
      btc = '$0';
      health = Math.round(15 + h * 85);
      status = h >= 0.7 ? 'healthy' : h >= 0.35 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'MAY 2021 // IT BILLING VS OT PIPELINE',
      statusDotClass: idx === 0 || idx === 6 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Pipeline Flow', value: flow, valueClass: palette.text },
        { label: 'OT Infected?', value: ot, valueClass: 'text-emerald-400' },
        { label: 'Ransom / Seized', value: btc, valueClass: 'text-slate-200' },
        {
          label: 'Supply Health',
          value: `${health}%`,
          valueClass: palette.text,
          bar: { pct: health, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Check Normal East Coast Flow',
        accent: 'sky',
        onClick: () => {
          triggerBurst('fuel');
          toast('2.5M barrels/day flowing normally to East Coast.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addActionButton(container, {
        label: 'Replay Leaked Password Login',
        accent: 'amber',
        onClick: () => {
          triggerBurst('vpn');
          toast('Legacy VPN accepted reused password with zero MFA challenge!', 'amber');
        },
      });
    } else if (slideIndex === 2) {
      addSlider(container, {
        label: 'Stolen Corporate Data:',
        min: 20,
        max: 100,
        step: 10,
        value: state.exfilGb,
        formatValue: (v) => `${v} GB`,
        onChange: (v) => {
          state.exfilGb = v;
          refresh();
        },
      });
    } else if (slideIndex === 3) {
      addActionButton(container, {
        label: 'Detonate DarkSide on IT Billing',
        accent: 'rose',
        onClick: () => {
          triggerBurst('encrypt');
          toast('IT billing locked—OT pumps untouched, yet Colonial cannot bill or track fuel!', 'rose');
        },
      });
    } else if (slideIndex === 4) {
      addSlider(container, {
        label: 'Shutdown Duration:',
        min: 1,
        max: 6,
        value: state.shutdownDay,
        formatValue: (v) => `Day ${v}`,
        onChange: (v) => {
          state.shutdownDay = v;
          refresh();
        },
      });
    } else if (slideIndex === 5) {
      addChoiceGroup(container, {
        choices: [
          { value: 'decryptor', label: 'DarkSide Decryptor ($4.4M)' },
          { value: 'backup', label: 'Clean Backups' },
        ],
        value: state.recoveryView,
        accent: state.recoveryView === 'decryptor' ? 'amber' : 'emerald',
        onChange: (v) => {
          state.recoveryView = v;
          refresh();
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'sky',
        items: [
          { key: 'restart', label: 'Safe Backup Restart (May 12)', checked: state.ir.restart },
          { key: 'fbiSeize', label: 'FBI Seizes 63.7 BTC ($2.3M Clawback)', checked: state.ir.fbiSeize },
          { key: 'tsaEo', label: 'EO 14028 + TSA Rules (Federal Policy)', checked: state.ir.tsaEo },
        ],
        onToggle: (key, next) => {
          state.ir[key as keyof ColonialState['ir']] = next;
          refresh();
        },
      });
    } else if (slideIndex === 7) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'mfaVpn', label: '100% MFA + Prune Legacy VPN (Blocks Entry)', checked: state.hardening.mfaVpn },
          { key: 'itOtFallback', label: 'IT/OT Fallback Billing (No Fuel Halt)', checked: state.hardening.itOtFallback },
          { key: 'dlpBackup', label: 'Egress DLP + Rapid Restore (Zero Ransom)', checked: state.hardening.dlpBackup },
        ],
        onToggle: (key, next) => {
          state.hardening[key as keyof ColonialState['hardening']] = next;
          refresh();
          if (getColonialHardeningStrength(state) === 1) {
            toast('Universal MFA + IT/OT resilience stops Colonial-style outages at the door!', 'emerald');
          }
        },
      });
    }
  },
  scene: createColonialScene(),
});
