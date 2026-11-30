import { addActionButton, addChoiceGroup, addSlider, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createDdosScene, getDdosMitigationStrength, type DdosState } from './scene';

export const ddosLesson = defineLesson<DdosState>({
  meta: getLessonMeta('ddos'),
  pageDescription:
    'Interactive 7-step educational lab visualizing how DDoS attacks recruit IoT botnets, synchronize C2 triggers, saturate origin servers, and how Anycast scrubbing restores availability.',
  stageLabel: 'LIVE NETWORK TOPOLOGY',
  legend: [
    { label: 'Legit', dotClass: 'bg-sky-400' },
    { label: 'Scan/C2', dotClass: 'bg-amber-400' },
    { label: 'Attack', dotClass: 'bg-rose-500' },
    { label: 'Filtered', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Educational simulation only — visualizes standard network traffic dynamics and defensive mitigation concepts using synthetic telemetry.',
  createInitialState: () => ({
    normalLoad: 35,
    scanMode: 'iot',
    scannedCount: 8,
    botCount: 160,
    attackVector: 'udp',
    c2Triggered: true,
    attackIntensity: 75,
    failedLogins: 0,
    defenses: {
      rateLimit: true,
      synCookies: true,
      anycastWaf: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Baseline Operations',
      badgeColor: 'sky',
      title: 'Normal Network Traffic',
      summary:
        'Before any attack begins, a web server operates within predictable capacity. Legitimate users send requests through their ISPs to the origin server, which processes each request and returns a fast response.',
      bullets: [
        'Every client establishes a clean TCP handshake and sends standard HTTP/HTTPS requests.',
        'Server CPU, memory, and network bandwidth stay comfortably below saturation thresholds.',
        'Legitimate users experience low latency (~20–40 ms) and 100% service availability.',
      ],
      inspectorTitle: 'Healthy Traffic Capture',
      inspectorBadge: 'HTTPS / 200 OK',
      takeaway:
        'Understanding normal baseline metrics (requests/sec, CPU load, and latency) is how defenders later spot abnormal traffic spikes.',
      getInspectorLog: (state) => {
        const rps = Math.round(80 + state.normalLoad * 2.5);
        return `[14:02:11.042] 198.51.100.12 -> ORIGIN:443  GET /api/products  200 OK (21ms)\n[14:02:11.089] 203.0.113.45  -> ORIGIN:443  GET /dashboard     200 OK (26ms)\n[STATUS] Baseline healthy | Active connections: ${Math.round(rps * 0.4)} | Drop rate: 0.0%`;
      },
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // RECONNAISSANCE',
      category: 'Preparation',
      badgeColor: 'amber',
      title: 'Reconnaissance & Scanning',
      summary:
        'A DDoS attack rarely starts with a single computer. First, the attacker runs automated scanners across the internet to find poorly secured IoT devices (like cameras or routers) while also probing the target server for open ports.',
      bullets: [
        'Automated scripts sweep huge IP ranges for default passwords or unpatched firmware.',
        'Target probing maps exposed services (HTTP port 80/443, DNS port 53, or API endpoints).',
        'At this stage, the target server sees almost no disruption—only faint background probe noise.',
      ],
      inspectorTitle: 'Automated Scanner Output',
      inspectorBadge: 'PORT / CRED SCAN',
      takeaway:
        'Changing default credentials and patching internet-facing IoT devices stops attackers from recruiting them into botnets.',
      attackTechniques: ['T1595.001', 'T1110'],
      getInspectorLog: (state) => {
        if (state.scanMode === 'target') {
          return `[PROBE] Target 203.0.113.10 -> Port 80/TCP OPEN (HTTP)\n[PROBE] Target 203.0.113.10 -> Port 443/TCP OPEN (TLS 1.3)\n[PROBE] Target 203.0.113.10 -> Rate limit header: NOT DETECTED`;
        }
        const found = state.scannedCount;
        return `[SCAN] Sweeping 192.0.2.0/24 for exposed Telnet/SSH...\n[FOUND] ${found} vulnerable IoT devices (default creds: admin/admin)\n[QUEUE] Ready for automated payload deployment`;
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // BOTNET BUILD',
      category: 'Weaponization',
      badgeColor: 'amber',
      title: 'Botnet Recruitment',
      summary:
        'Once vulnerable devices are discovered, lightweight malware infects them and turns them into "bots" (or zombies). Each infected device quietly connects to a Command & Control (C2) server and waits for orders.',
      bullets: [
        'Device owners rarely notice the infection because the malware stays idle until triggered.',
        'Thousands of geographically distributed devices give the attacker massive aggregate bandwidth.',
        'Because traffic will come from real residential IPs worldwide, simple IP blocking becomes difficult.',
      ],
      inspectorTitle: 'C2 Botnet Registry',
      inspectorBadge: 'C2 HEARTBEAT',
      takeaway:
        'The "Distributed" in DDoS comes from this botnet—combining many modest devices into a single high-volume traffic source.',
      attackTechniques: ['T1583.005', 'T1584.005'],
      getInspectorLog: (state) => {
        const bots = state.botCount;
        const gbps = (bots * 0.08).toFixed(1);
        return `[C2-SERVER] Active zombies online: ${bots} nodes\n[HEARTBEAT] 192.0.2.18 (IP-Cam)   -> STATUS: IDLE / READY\n[HEARTBEAT] 198.51.100.77 (Router) -> STATUS: IDLE / READY\n[CAPACITY] Est. combined throughput: ~${gbps} Gbps`;
      },
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // C2 TRIGGER',
      category: 'Coordination',
      badgeColor: 'amber',
      title: 'Command & Control (C2) Trigger',
      summary:
        'When ready, the attacker sends a single instruction to the C2 server specifying the target IP, attack method, and duration. The C2 broadcasts this command to every bot in the network simultaneously.',
      bullets: [
        'Volumetric (UDP/DNS): Aims to clog the target’s network pipe with sheer gigabits of junk data.',
        'Protocol (SYN Flood): Exploits TCP handshakes to exhaust the server’s connection state table.',
        'Application (HTTP Flood): Mimics real users requesting heavy pages to max out server CPU.',
      ],
      inspectorTitle: 'C2 Broadcast Payload',
      inspectorBadge: 'CMD DISPATCH',
      takeaway:
        'A single command packet from the attacker can synchronize thousands of devices within milliseconds.',
      attackTechniques: ['T1071'],
      getInspectorLog: (state) => {
        const vectorMap = {
          udp: { proto: 'UDP/53 AMPLIFIED', goal: 'Saturate ingress bandwidth' },
          syn: { proto: 'TCP/443 SYN-ONLY', goal: 'Exhaust half-open backlog queue' },
          http: { proto: 'HTTP/2 GET /search', goal: 'Max out app worker CPU & DB' },
        };
        const v = vectorMap[state.attackVector];
        return `[C2 -> ALL ${state.botCount} BOTS] EXEC_ATTACK\n  target   : 203.0.113.10\n  vector   : ${v.proto}\n  objective: ${v.goal}\n[ACK] ${state.c2Triggered ? 'All bots synchronized & locked on target!' : 'Waiting for broadcast trigger...'}`;
      },
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // THE FLOOD',
      category: 'Active Attack',
      badgeColor: 'rose',
      title: 'Traffic Flood & Saturation',
      summary:
        'Every bot begins firing packets at the target simultaneously. Incoming traffic jumps from hundreds to tens of thousands of requests per second, rapidly overwhelming the server’s queues and network link.',
      bullets: [
        'Malicious packets vastly outnumber legitimate user requests in the ingress queue.',
        'Server CPU spikes toward 100% as it tries to parse, allocate memory for, or answer every packet.',
        'Response times stretch from milliseconds to several seconds as queues back up.',
      ],
      inspectorTitle: 'Ingress Firewall Alert',
      inspectorBadge: 'CRITICAL LOAD',
      takeaway:
        'Notice how different attack vectors stress different bottlenecks—bandwidth pipes, connection tables, or application CPU.',
      attackTechniques: ['T1498.001', 'T1498.002', 'T1499.002'],
      getInspectorLog: (state) => {
        const intensity = state.attackIntensity;
        const rps = Math.round(120 + state.botCount * intensity * 1.6);
        const vLabel = state.attackVector.toUpperCase();
        return `[WARN] Anomaly detected: ${vLabel} flood in progress\n[RATE] ${rps.toLocaleString()} req/s (baseline: 120 req/s)\n[QUEUE] Ingress buffer 94% full | Worker threads exhausted\n[ALERT] Auto-scaling unable to keep pace with botnet spike`;
      },
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // DENIAL OF SERVICE',
      category: 'Impact',
      badgeColor: 'rose',
      title: 'Service Exhaustion & Outage',
      summary:
        'The target server reaches complete exhaustion. Because its bandwidth and connection slots are consumed by bot traffic, legitimate users can no longer connect—resulting in timeouts and 503 Service Unavailable errors.',
      bullets: [
        'Legitimate requests are silently dropped at the router or time out waiting for a worker thread.',
        'The attacker did not need to steal passwords or breach data—denying availability is the goal.',
        'Try clicking "Attempt Legitimate Login" below to experience what a real user sees during an outage.',
      ],
      inspectorTitle: 'Origin Server Error Log',
      inspectorBadge: '503 UNAVAILABLE',
      takeaway:
        'DDoS targets the "A" in the CIA triad (Confidentiality, Integrity, Availability)—making a service unreachable without breaking into it.',
      attackTechniques: ['T1498', 'T1499'],
      getInspectorLog: (state) =>
        `[ERROR] Connection table full (65,535 / 65,535 slots used)\n[DROP]  198.51.100.12 (Legit User) -> ERR_CONNECTION_TIMED_OUT\n[HTTP]  503 Service Unavailable — upstream workers unresponsive\n[IMPACT] Legitimate user login attempts failed: ${state.failedLogins}`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // MITIGATION',
      category: 'Defense in Depth',
      badgeColor: 'emerald',
      title: 'Mitigation & Traffic Scrubbing',
      summary:
        'Modern defenders stop DDoS attacks by absorbing traffic at the network edge and filtering bad packets before they ever reach the origin server. Toggle the defense layers below to watch the server recover in real time.',
      bullets: [
        'Anycast & Scrubbing Centers spread volumetric floods across global data centers.',
        'Rate Limiting caps repetitive bursts from individual IPs or subnets.',
        'SYN Cookies & WAF Challenges verify real browsers and drop automated bot scripts.',
      ],
      inspectorTitle: 'Edge Mitigation Engine',
      inspectorBadge: 'DEFENSE ACTIVE',
      takeaway:
        'No single control stops every DDoS type—resilient architectures combine edge absorption, protocol hardening, and application-layer filtering.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.defenses.rateLimit) active.push('RATE_LIMIT');
        if (state.defenses.synCookies) active.push('SYN_COOKIES');
        if (state.defenses.anycastWaf) active.push('ANYCAST_WAF');
        const mitPct = getDdosMitigationStrength(state);
        if (active.length === 0) {
          return `[DEFENSE] All mitigations OFF — Origin still under heavy attack!\n[ACTION] Enable one or more defense layers below to scrub traffic.`;
        }
        return `[EDGE] Active shields: ${active.join(' + ')}\n[SCRUB] Malicious packets dropped at edge: ${Math.round(mitPct * 100)}%\n[ORIGIN] CPU stabilized | Legitimate users restored to 200 OK`;
      },
    },
  ],
  quiz: [
    {
      q: 'What makes a DDoS attack "Distributed" compared to a basic DoS attack?',
      options: [
        'It encrypts the target server’s hard drive for ransom',
        'It uses many compromised devices (a botnet) attacking from different IP addresses at once',
        'It only targets distributed cloud databases',
      ],
      answer: 1,
      explain:
        'A DDoS coordinates traffic from hundreds or thousands of distributed devices (a botnet), making simple single-IP blocking ineffective.',
    },
    {
      q: 'Which pillar of the CIA security triad does a DDoS attack primarily target?',
      options: [
        'Confidentiality (stealing private data)',
        'Integrity (modifying records)',
        'Availability (keeping the service online and reachable)',
      ],
      answer: 2,
      explain:
        'DDoS attacks exhaust bandwidth, connection tables, or CPU to deny Availability to legitimate users.',
    },
    {
      q: 'How do Anycast networks and scrubbing centers help mitigate volumetric DDoS attacks?',
      options: [
        'By absorbing and filtering malicious traffic across many global edge locations before it hits the origin server',
        'By shutting down the origin server until the attacker stops',
        'By emailing the owners of every infected IoT device',
      ],
      answer: 0,
      explain:
        'Anycast spreads massive traffic across globally distributed edge nodes where scrubbing filters drop attack packets and forward clean traffic.',
    },
  ],
  computeTelemetry(state, idx) {
    let rps = '120';
    let cpu = 18;
    let latency = '24';
    let avail = '100%';
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 0) {
      rps = Math.round(80 + state.normalLoad * 2.5).toLocaleString();
      cpu = Math.round(12 + state.normalLoad * 0.25);
      latency = String(Math.round(18 + state.normalLoad * 0.18));
      avail = '100%';
      status = 'healthy';
    } else if (idx === 1) {
      rps = '145';
      cpu = 21;
      latency = '26';
      avail = '100%';
      status = 'warn';
    } else if (idx === 2) {
      rps = '130';
      cpu = 19;
      latency = '25';
      avail = '100%';
      status = 'warn';
    } else if (idx === 3) {
      rps = state.c2Triggered ? '320' : '125';
      cpu = state.c2Triggered ? 28 : 19;
      latency = '31';
      avail = '100%';
      status = 'warn';
    } else if (idx === 4) {
      rps = Math.round(120 + state.botCount * state.attackIntensity * 1.6).toLocaleString();
      cpu = Math.min(99, Math.round(32 + state.attackIntensity * 0.72));
      latency = String(Math.round(80 + Math.pow(state.attackIntensity, 1.85)));
      avail = `${Math.max(8, Math.round(100 - state.attackIntensity * 0.92))}%`;
      status = 'danger';
    } else if (idx === 5) {
      rps = '48,900';
      cpu = 100;
      latency = 'TIMEOUT';
      avail = '2%';
      status = 'danger';
    } else if (idx === 6) {
      const mit = getDdosMitigationStrength(state);
      const rawAttack = 45000;
      rps = Math.round(140 + rawAttack * (1 - mit)).toLocaleString();
      cpu = Math.min(100, Math.max(18, Math.round(100 - mit * 82)));
      latency = mit >= 0.85 ? '29' : mit >= 0.5 ? '145' : mit >= 0.25 ? '890' : 'TIMEOUT';
      avail = `${Math.min(99.9, Math.max(4, Math.round(mit * 104))).toFixed(mit > 0.9 ? 1 : 0)}%`;
      status = mit >= 0.65 ? 'healthy' : mit >= 0.3 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'LIVE NETWORK TOPOLOGY',
      statusDotClass: idx === 0 ? 'bg-sky-400' : palette.dot,
      cards: [
        {
          label: 'Incoming Traffic',
          value: rps,
          unit: 'req/s',
          valueClass: status === 'danger' ? 'text-rose-400' : 'text-sky-300',
        },
        {
          label: 'Server CPU',
          value: `${cpu}%`,
          valueClass: palette.text,
          bar: { pct: cpu, colorClass: palette.bar },
        },
        {
          label: 'Avg Latency',
          value: latency,
          unit: latency === 'TIMEOUT' ? undefined : 'ms',
          valueClass: latency === 'TIMEOUT' ? 'text-rose-400' : 'text-slate-200',
        },
        {
          label: 'Legit Success',
          value: avail,
          valueClass: palette.text,
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addSlider(container, {
        label: 'Traffic Volume:',
        min: 10,
        max: 100,
        value: state.normalLoad,
        formatValue: (v) => `${v}%`,
        onChange: (v) => {
          state.normalLoad = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Send User Burst',
        accent: 'sky',
        onClick: () => {
          triggerBurst('legit');
          toast('Legitimate user burst handled smoothly (200 OK).', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'iot', label: 'Scan IoT Devices' },
          { value: 'target', label: 'Probe Target Ports' },
        ],
        value: state.scanMode,
        accent: 'amber',
        onChange: (v) => {
          state.scanMode = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Trigger Scan Sweep',
        accent: 'amber',
        onClick: () => {
          state.scannedCount = Math.min(14, state.scannedCount + 2);
          triggerBurst('scan');
          refresh();
          toast(`Sweep complete: ${state.scannedCount} vulnerable devices flagged.`, 'amber');
        },
      });
    } else if (slideIndex === 2) {
      addSlider(container, {
        label: 'Botnet Size:',
        min: 20,
        max: 500,
        step: 20,
        value: state.botCount,
        formatValue: (v) => `${v} bots`,
        onChange: (v) => {
          state.botCount = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Recruit +100 Bots',
        accent: 'amber',
        onClick: () => {
          state.botCount = Math.min(500, state.botCount + 100);
          triggerBurst('recruit');
          refresh();
        },
      });
    } else if (slideIndex === 3) {
      addChoiceGroup(container, {
        label: 'Vector:',
        choices: [
          { value: 'udp', label: 'UDP Flood' },
          { value: 'syn', label: 'SYN Flood' },
          { value: 'http', label: 'HTTP Flood' },
        ],
        value: state.attackVector,
        accent: 'amber',
        onChange: (v) => {
          state.attackVector = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Broadcast C2 Trigger',
        accent: 'rose',
        onClick: () => {
          state.c2Triggered = true;
          triggerBurst('c2');
          refresh();
          toast(
            `C2 command sent: ${state.attackVector.toUpperCase()} flood armed across ${state.botCount} bots.`,
            'amber',
          );
        },
      });
    } else if (slideIndex === 4) {
      addSlider(container, {
        label: 'Attack Intensity:',
        min: 20,
        max: 100,
        value: state.attackIntensity,
        formatValue: (v) => `${v}%`,
        onChange: (v) => {
          state.attackIntensity = v;
          refresh();
        },
      });
      addChoiceGroup(container, {
        choices: [
          { value: 'udp', label: 'UDP' },
          { value: 'syn', label: 'SYN' },
          { value: 'http', label: 'HTTP' },
        ],
        value: state.attackVector,
        accent: 'rose',
        onChange: (v) => {
          state.attackVector = v;
          refresh();
        },
      });
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: `Attempt Legitimate Login (Failed: ${state.failedLogins})`,
        accent: 'sky',
        onClick: () => {
          state.failedLogins++;
          triggerBurst('login');
          refresh();
          toast(
            'HTTP 503 Service Unavailable — Your legitimate request timed out due to server exhaustion.',
            'rose',
          );
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'rateLimit', label: 'Rate Limiting (-28% flood)', checked: state.defenses.rateLimit },
          { key: 'synCookies', label: 'SYN Cookies (-30% flood)', checked: state.defenses.synCookies },
          { key: 'anycastWaf', label: 'Anycast + WAF (-38% flood)', checked: state.defenses.anycastWaf },
        ],
        onToggle: (key, next) => {
          state.defenses[key as keyof DdosState['defenses']] = next;
          refresh();
          const mit = Math.round(getDdosMitigationStrength(state) * 100);
          if (mit >= 90) {
            toast('Layered defense active! 96% of attack traffic scrubbed at the edge.', 'emerald');
          }
        },
      });
    }
  },
  scene: createDdosScene(),
});
