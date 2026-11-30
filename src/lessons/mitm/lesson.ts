import { addActionButton, addChoiceGroup, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createMitmScene, getMitmDefenseStrength, type MitmState } from './scene';

export const mitmLesson = defineLesson<MitmState>({
  meta: getLessonMeta('mitm'),
  pageDescription:
    'Interactive 7-step educational lab visualizing ARP cache poisoning, silent network interception, SSL stripping, packet tampering, and defense via TLS 1.3, HSTS, and VPNs.',
  stageLabel: 'LIVE WIRE & ROUTING STAGE',
  legend: [
    { label: 'Direct', dotClass: 'bg-sky-400' },
    { label: 'ARP Spoof', dotClass: 'bg-amber-400' },
    { label: 'Sniff/Tamper', dotClass: 'bg-rose-500' },
    { label: 'Encrypted', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Educational simulation only — visualizes local network interception, ARP spoofing, and cryptographic transport defenses.',
  createInitialState: () => ({
    positionMode: 'arp',
    arpBeacons: 12,
    sniffedCount: 48,
    sniffMode: 'strip',
    tamperCount: 1,
    lastTamperEvent: 'Injected rogue <script> into unencrypted http://news.example response',
    defenses: {
      hsts: true,
      vpn: true,
      dai: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Baseline Operations',
      badgeColor: 'sky',
      title: 'Normal Local Network Routing',
      summary:
        'On a home, café, or office LAN, your laptop looks up the Default Gateway Router’s hardware MAC address via ARP (Address Resolution Protocol) and sends packets straight to the router, which forwards them to the internet.',
      bullets: [
        'ARP maps IP addresses (`192.168.1.1`) to physical MAC addresses (`AA:BB:CC:00:00:01`).',
        'Traffic travels directly: Laptop → Gateway Router → Remote Web Server.',
        'Because ARP was designed in 1982 for trusted LANs, it has NO built-in authentication!',
      ],
      inspectorTitle: 'Clean Local ARP Table',
      inspectorBadge: 'ARP HEALTHY',
      takeaway:
        'Every device on a shared local network trusts unsolicited ARP announcements by default unless switch-level protection is enabled.',
      getInspectorLog: () =>
        `[ARP CACHE on Victim 192.168.1.25]\n  192.168.1.1 (Router) -> AA:BB:CC:00:00:01  [LEGIT]\n[ROUTE] Laptop -> Router -> Remote Server (Direct, 1 hop)`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // LAN DISCOVERY',
      category: 'Reconnaissance',
      badgeColor: 'amber',
      title: 'Local Network & Wi-Fi Discovery',
      summary:
        'The attacker joins the same unsegmented Wi-Fi or corporate subnet (or spins up a rogue "Free_Airport_WiFi" hotspot). They sweep the local subnet to discover active victims and the gateway router’s MAC address.',
      bullets: [
        'ARP requests quickly enumerate every online laptop and phone on `192.168.1.0/24`.',
        'Alternatively, an "Evil Twin" Wi-Fi hotspot mimics a trusted café SSID to trick devices into auto-connecting.',
        'The victim notices zero slowdown or popups during passive discovery.',
      ],
      inspectorTitle: 'Subnet Host Discovery',
      inspectorBadge: 'ARP SCAN',
      takeaway:
        'Shared, untrusted public Wi-Fi networks without client isolation put your device on the same Layer-2 broadcast domain as potential attackers.',
      attackTechniques: ['T1018', 'T1557'],
      getInspectorLog: (state) => {
        if (state.positionMode === 'twin') {
          return `[EVIL TWIN] Broadcasting SSID "Cafe_Guest_WiFi" (stronger RSSI -38dBm)\n[CLIENT]    Victim laptop auto-associated with Rogue Access Point!\n[STATUS]    Attacker now controls DNS + default gateway`;
        }
        return `[ARP SCAN]  192.168.1.1  -> AA:BB:CC:00:00:01 (Gateway Router)\n[ARP SCAN]  192.168.1.25 -> 11:22:33:44:55:25 (Target Laptop)\n[ARP SCAN]  192.168.1.99 -> DE:AD:BE:EF:00:99 (Attacker Host)`;
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // ARP POISONING',
      category: 'Positioning',
      badgeColor: 'amber',
      title: 'ARP Cache Poisoning',
      summary:
        'The attacker sends forged ARP replies in both directions: telling the Victim "I am the Router" and telling the Router "I am the Victim." Both devices blindly overwrite their ARP caches with the attacker’s MAC address.',
      bullets: [
        'Forged ARP Reply → Victim: "`192.168.1.1` is at `DE:AD:BE:EF:00:99`" (Attacker MAC).',
        'Forged ARP Reply → Router: "`192.168.1.25` is at `DE:AD:BE:EF:00:99`" (Attacker MAC).',
        'Spoofed packets are re-sent every few seconds so the poisoned entries never expire.',
      ],
      inspectorTitle: 'Poisoned ARP Cache',
      inspectorBadge: 'ARP SPOOFED',
      takeaway:
        'Because ARP is stateless, devices accept fake ARP replies even when they never asked a question.',
      attackTechniques: ['T1557.002'],
      getInspectorLog: (state) =>
        `[SPOOF -> VICTIM] 192.168.1.1  IS-AT DE:AD:BE:EF:00:99 (POISONED!)\n[SPOOF -> ROUTER] 192.168.1.25 IS-AT DE:AD:BE:EF:00:99 (POISONED!)\n[RATE]            Gratuitous ARP beacons sent: ${state.arpBeacons}`,
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // INTERCEPTION',
      category: 'On-Path Capture',
      badgeColor: 'rose',
      title: 'Silent Traffic Interception',
      summary:
        'By enabling IP forwarding, the attacker silently sits in the middle of the connection. Every packet from the victim detours through the attacker before reaching the router—keeping the victim’s internet working normally.',
      bullets: [
        'The victim’s web pages still load with only a tiny (+3 ms) latency bump.',
        'All DNS lookups, unencrypted traffic, and TLS handshake metadata (SNI hostnames) flow right through the attacker.',
        'Watch the topology canvas: traffic now arcs visibly through the Attacker Proxy!',
      ],
      inspectorTitle: 'Live MitM Packet Forwarder',
      inspectorBadge: 'ON-PATH ACTIVE',
      takeaway:
        'A successful MitM attacker preserves connectivity via IP forwarding so the victim never suspects their traffic is being detoured.',
      attackTechniques: ['T1557.002', 'T1040'],
      getInspectorLog: (state) =>
        `[FORWARD] net.ipv4.ip_forward = 1 (Transparent relay active)\n[CAPTURE] Victim -> [ATTACKER] -> Router -> Remote Server\n[VISIBLE] DNS queries, HTTP headers, visited domains | Sniffed: ${state.sniffedCount} pkts`,
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // SSL STRIPPING',
      category: 'Exploitation',
      badgeColor: 'rose',
      title: 'SSL Stripping & Plaintext Sniffing',
      summary:
        'When a user types `bank.example` without `https://`, the browser first makes a plain HTTP request. An on-path attacker intercepts that redirect, holds an HTTPS session with the real server, and feeds downgraded HTTP back to the victim!',
      bullets: [
        'Without HSTS, the browser accepts plain `http://` and transmits passwords or cookies in readable cleartext.',
        'If the attacker tries forging an HTTPS certificate directly, modern browsers show a loud red certificate warning.',
        'Toggle between HTTP Cleartext and Forged Cert below to compare what the attacker sees.',
      ],
      inspectorTitle: 'Sniffed Wire Payload',
      inspectorBadge: 'PLAINTEXT LEAK',
      takeaway:
        'Always verify HTTPS—and never click "Proceed anyway" through an unexpected browser TLS certificate warning!',
      attackTechniques: ['T1557', 'T1040'],
      getInspectorLog: (state) => {
        if (state.sniffMode === 'strip') {
          return `[SSLSTRIP] Intercepted 301 Redirect http:// -> https://bank.example\n[DOWNGRADE] Serving plain HTTP to victim while proxying HTTPS upstream\n[SNIFFED]  POST /login -> user=alex&pass=Winter2026!&sid=44ab91 (PLAINTEXT!)`;
        }
        return `[FORGE]    Attacker presented self-signed cert for bank.example\n[BROWSER]  NET::ERR_CERT_AUTHORITY_INVALID (Big red warning shown!)\n[RISK]     Only succeeds if victim manually clicks "Proceed anyway"`;
      },
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // TAMPERING',
      category: 'Active Modification',
      badgeColor: 'rose',
      title: 'Session Tampering & Payload Injection',
      summary:
        'An on-path attacker isn’t limited to passive eavesdropping. On any unencrypted or downgraded channel, they can rewrite responses in flight—injecting malicious JavaScript, trojanizing software updates, or altering form targets.',
      bullets: [
        'DNS Spoofing redirects specific domains to attacker-controlled IP addresses.',
        'Response Modification swaps a legitimate installer download for a trojanized binary.',
        'Both Confidentiality (sniffing) and Integrity (tampering) are completely lost on unauthenticated channels.',
      ],
      inspectorTitle: 'In-Flight Packet Tamper Log',
      inspectorBadge: 'INTEGRITY LOST',
      takeaway:
        'Encryption without integrity/authentication isn’t enough—modern TLS protects both secrecy AND guarantees packets were not altered in transit.',
      attackTechniques: ['T1565.002', 'T1557'],
      getInspectorLog: (state) =>
        `[MITM PROXY] Modifying HTTP response stream in transit...\n[EVENT]      ${state.lastTamperEvent}\n[COUNT]      Tampered in-flight payloads injected: ${state.tamperCount}`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // MITIGATION',
      category: 'Defense in Depth',
      badgeColor: 'emerald',
      title: 'Mitigation: TLS 1.3, HSTS & VPN',
      summary:
        'Modern cryptography assumes the network wire is hostile. Even if an attacker successfully poisons ARP on public Wi-Fi, strict end-to-end encryption renders intercepted packets unreadable and tamper-proof. Toggle each layer below.',
      bullets: [
        'HTTPS + HSTS Preload forces browsers to ONLY use TLS 1.3—blocking SSL stripping before the first packet leaves.',
        'Encrypted VPN Tunnels wrap all device traffic (including DNS) so local Wi-Fi attackers see only encrypted UDP blobs.',
        'Dynamic ARP Inspection (DAI) & Client Isolation on managed switches block ARP spoofing at Layer 2.',
      ],
      inspectorTitle: 'Cryptographic Channel Monitor',
      inspectorBadge: 'TLS 1.3 LOCKED',
      takeaway:
        'With HSTS + TLS 1.3 + a trusted VPN on untrusted Wi-Fi, an on-path attacker sees only opaque ciphertext and cannot tamper with a single byte.',
      getInspectorLog: (state) => {
        const active: string[] = [];
        if (state.defenses.hsts) active.push('TLS1.3+HSTS');
        if (state.defenses.vpn) active.push('WIREGUARD_VPN');
        if (state.defenses.dai) active.push('SWITCH_DAI');
        if (active.length === 0) {
          return `[EXPOSED] All channel defenses OFF — SSL Strip & ARP Poisoning capturing plaintext!\n[ACTION]  Enable TLS 1.3 + HSTS, VPN Tunnel, and Switch DAI below.`;
        }
        const lines = [`[SHIELDS] Active: ${active.join(' + ')}`];
        if (state.defenses.hsts) lines.push(`[HSTS]    Refused HTTP downgrade -> Forced TLS 1.3 AEAD encryption`);
        if (state.defenses.vpn) lines.push(`[VPN]     All LAN frames encapsulated in encrypted tunnel (DNS hidden)`);
        if (state.defenses.dai) lines.push(`[SWITCH]  DAI dropped forged ARP packet from port Fa0/14`);
        return lines.join('\n');
      },
    },
  ],
  quiz: [
    {
      q: 'Why does ARP Cache Poisoning work on an unprotected local network?',
      options: [
        'Because ARP is a stateless protocol with no built-in authentication, so hosts blindly trust forged IP-to-MAC replies',
        'Because routers turn off firewalls whenever Wi-Fi is used',
        'Because ARP encrypts packets with weak passwords',
      ],
      answer: 0,
      explain:
        'Standard ARP has no cryptographic verification—devices update their ARP cache whenever they receive a forged reply.',
    },
    {
      q: 'How does HSTS (HTTP Strict Transport Security) defeat SSL Stripping attacks?',
      options: [
        'By blocking all Wi-Fi networks',
        'By instructing the browser to exclusively use HTTPS and refuse any plain HTTP downgrade for that domain',
        'By hiding the user’s MAC address',
      ],
      answer: 1,
      explain:
        'HSTS (especially HSTS Preload) makes the browser upgrade directly to HTTPS internally so an attacker never gets an unencrypted initial request to strip.',
    },
    {
      q: 'What should you do if your browser displays a sudden TLS Certificate Warning on public Wi-Fi?',
      options: [
        'Click "Proceed anyway" to make the page load faster',
        'Stop immediately—someone on the network may be attempting a Man-in-the-Middle interception with a forged certificate',
        'Disable HTTPS in browser settings',
      ],
      answer: 1,
      explain:
        'A certificate mismatch on a known site is a classic sign of a captive portal or active MitM interception; never bypass certificate validation.',
    },
  ],
  computeTelemetry(state, idx) {
    let route = 'DIRECT';
    let enc = 'HTTPS';
    let sniffed = '0';
    let trust = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      route = 'LAN SCAN';
      trust = 88;
      status = 'warn';
    } else if (idx === 2) {
      route = 'POISONED';
      enc = 'MIXED';
      trust = 58;
      status = 'warn';
    } else if (idx === 3) {
      route = 'MITM HOP';
      enc = 'META LEAK';
      sniffed = `${state.sniffedCount}`;
      trust = 34;
      status = 'danger';
    } else if (idx === 4) {
      route = 'MITM HOP';
      enc = state.sniffMode === 'strip' ? 'STRIPPED' : 'BAD CERT';
      sniffed = `${state.sniffedCount + 34}`;
      trust = state.sniffMode === 'strip' ? 14 : 52;
      status = 'danger';
    } else if (idx === 5) {
      route = 'TAMPERED';
      enc = 'BROKEN';
      sniffed = `${state.sniffedCount + 72}`;
      trust = 8;
      status = 'danger';
    } else if (idx === 6) {
      const def = getMitmDefenseStrength(state);
      route = state.defenses.dai ? 'DIRECT' : 'HOSTILE LAN';
      enc =
        state.defenses.hsts && state.defenses.vpn
          ? 'TLS1.3+VPN'
          : state.defenses.hsts
            ? 'TLS 1.3'
            : state.defenses.vpn
              ? 'VPN ONLY'
              : 'PLAIN HTTP';
      sniffed = state.defenses.hsts || state.defenses.vpn ? '0 (CIPHER)' : '64';
      trust = Math.round(12 + def * 88);
      status = def >= 0.75 ? 'healthy' : def >= 0.35 ? 'warn' : 'danger';
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'LIVE WIRE & ROUTING STAGE',
      statusDotClass: idx === 0 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Traffic Path', value: route, valueClass: status === 'healthy' ? 'text-sky-300' : palette.text },
        { label: 'Transport', value: enc, valueClass: palette.text },
        { label: 'Sniffed Pkts', value: sniffed, unit: 'frames', valueClass: 'text-slate-200' },
        {
          label: 'Channel Trust',
          value: `${trust}%`,
          valueClass: palette.text,
          bar: { pct: trust, colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addActionButton(container, {
        label: 'Send Normal Request',
        accent: 'sky',
        onClick: () => {
          triggerBurst('ping');
          toast('Direct path verified: Laptop -> Router -> Web Server.', 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'arp', label: 'LAN ARP Scan' },
          { value: 'twin', label: 'Evil Twin Wi-Fi' },
        ],
        value: state.positionMode,
        accent: 'amber',
        onChange: (v) => {
          state.positionMode = v;
          refresh();
        },
      });
    } else if (slideIndex === 2) {
      addActionButton(container, {
        label: `Send Forged ARP Replies (Beacons: ${state.arpBeacons})`,
        accent: 'amber',
        onClick: () => {
          state.arpBeacons += 4;
          triggerBurst('arp_burst');
          refresh();
          toast('Both victim and router ARP caches overwritten with attacker MAC!', 'amber');
        },
      });
    } else if (slideIndex === 3) {
      addActionButton(container, {
        label: 'Capture Detoured Packet',
        accent: 'rose',
        onClick: () => {
          state.sniffedCount += 12;
          triggerBurst('sniff_burst');
          refresh();
          toast('Packet silently intercepted & forwarded—victim notices no outage!', 'rose');
        },
      });
    } else if (slideIndex === 4) {
      addChoiceGroup(container, {
        choices: [
          { value: 'strip', label: 'SSL Strip (HTTP)' },
          { value: 'forge', label: 'Forged TLS Cert' },
        ],
        value: state.sniffMode,
        accent: 'rose',
        onChange: (v) => {
          state.sniffMode = v;
          refresh();
          if (v === 'forge') {
            toast('Browser blocks forged cert with ERR_CERT_AUTHORITY_INVALID!', 'amber');
          }
        },
      });
    } else if (slideIndex === 5) {
      addActionButton(container, {
        label: 'Inject Script in HTTP',
        accent: 'rose',
        onClick: () => {
          state.tamperCount++;
          state.lastTamperEvent = 'Rewrote HTTP body in transit: injected credential harvester script';
          triggerBurst('tamper_js');
          refresh();
          toast('Unencrypted HTTP response altered in flight!', 'rose');
        },
      });
      addActionButton(container, {
        label: 'Spoof DNS Answer',
        accent: 'amber',
        onClick: () => {
          state.tamperCount++;
          state.lastTamperEvent = 'Forged UDP/53 DNS reply: update.vendor.ex -> 198.51.100.66';
          triggerBurst('tamper_dns');
          refresh();
          toast('Plaintext DNS query spoofed to attacker IP!', 'amber');
        },
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'hsts', label: 'TLS 1.3 + HSTS', checked: state.defenses.hsts },
          { key: 'vpn', label: 'Encrypted VPN', checked: state.defenses.vpn },
          { key: 'dai', label: 'Switch DAI / Isolation', checked: state.defenses.dai },
        ],
        onToggle: (key, next) => {
          state.defenses[key as keyof MitmState['defenses']] = next;
          refresh();
          if (getMitmDefenseStrength(state) === 1) {
            toast('Full end-to-end encryption + Layer-2 ARP defense active!', 'emerald');
          }
        },
      });
    }
  },
  scene: createMitmScene(),
});
