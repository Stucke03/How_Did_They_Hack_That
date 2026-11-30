/**
 * How Did They Hack That? — Shared Module Catalog, Progress Storage & Switcher
 * Works both on static web servers (e.g. GitHub Pages) and local file:// URLs.
 */
(function () {
  const STORAGE_KEY = 'hdht_progress_v1';

  const MODULES = [
    {
      id: 'ddos',
      section: 'fundamentals',
      number: '01',
      title: 'DDoS Anatomy',
      shortTitle: 'DDoS',
      category: 'Network',
      cia: 'Availability',
      difficulty: 'Beginner',
      steps: 7,
      path: 'ddos_anatomy_interactive_educational_slide_deck.html',
      icon: 'shield-alert',
      accent: 'sky',
      summary:
        'Trace how attackers recruit IoT botnets, synchronize Command & Control triggers, saturate origin servers, and how Anycast scrubbing restores availability.',
      topics: ['IoT Botnets', 'UDP / SYN / HTTP Floods', 'Anycast & WAF']
    },
    {
      id: 'sqli',
      section: 'fundamentals',
      number: '02',
      title: 'SQL Injection (SQLi)',
      shortTitle: 'SQL Injection',
      category: 'Web Application',
      cia: 'Confidentiality · Integrity',
      difficulty: 'Beginner',
      steps: 7,
      path: 'modules/sqli_anatomy.html',
      icon: 'database',
      accent: 'amber',
      summary:
        'Watch unsanitized user input break out of SQL string literals to bypass authentication, extract tables via UNION queries, and see how prepared statements stop it cold.',
      topics: ['Auth Bypass', 'UNION & Blind SQLi', 'Parameterized Queries']
    },
    {
      id: 'xss',
      section: 'fundamentals',
      number: '03',
      title: 'Cross-Site Scripting (XSS)',
      shortTitle: 'XSS',
      category: 'Web Application',
      cia: 'Confidentiality · Integrity',
      difficulty: 'Beginner',
      steps: 7,
      path: 'modules/xss_anatomy.html',
      icon: 'code-2',
      accent: 'rose',
      summary:
        'Explore how injected JavaScript executes inside a victim’s trusted browser DOM to steal session tokens, and how output encoding, CSP, and HttpOnly cookies block it.',
      topics: ['Stored & Reflected XSS', 'Session Hijacking', 'CSP & Output Encoding']
    },
    {
      id: 'phishing',
      section: 'fundamentals',
      number: '04',
      title: 'Phishing & Credential Harvesting',
      shortTitle: 'Phishing',
      category: 'Human & Endpoint',
      cia: 'Confidentiality · Access',
      difficulty: 'Beginner',
      steps: 7,
      path: 'modules/phishing_anatomy.html',
      icon: 'mail-warning',
      accent: 'amber',
      summary:
        'Follow an end-to-end phishing campaign from lookalike domain registration and AitM proxy capture to account takeover—then defend with DMARC and FIDO2 passkeys.',
      topics: ['Lookalike Domains', 'AitM MFA Capture', 'DMARC & FIDO2 Passkeys']
    },
    {
      id: 'mitm',
      section: 'fundamentals',
      number: '05',
      title: 'Man-in-the-Middle (MitM)',
      shortTitle: 'MitM & ARP',
      category: 'Network',
      cia: 'Confidentiality · Integrity',
      difficulty: 'Intermediate',
      steps: 7,
      path: 'modules/mitm_anatomy.html',
      icon: 'radio',
      accent: 'sky',
      summary:
        'See how ARP cache poisoning silently reroutes local network traffic through an attacker for SSL stripping and packet sniffing, and how HSTS, TLS 1.3, and VPNs lock the channel.',
      topics: ['ARP Spoofing', 'SSL Stripping', 'TLS 1.3 & HSTS']
    },
    {
      id: 'ransomware',
      section: 'fundamentals',
      number: '06',
      title: 'Ransomware Attack Lifecycle',
      shortTitle: 'Ransomware',
      category: 'Human & Endpoint',
      cia: 'Availability · Confidentiality',
      difficulty: 'Intermediate',
      steps: 7,
      path: 'modules/ransomware_anatomy.html',
      icon: 'lock',
      accent: 'rose',
      summary:
        'Step through a modern double-extortion intrusion from initial foothold and lateral SMB movement to data exfiltration, mass encryption, and immutable backup recovery.',
      topics: ['Lateral Movement', 'Double Extortion', 'EDR & Immutable Backups']
    },
    {
      id: 'notpetya_2017',
      section: 'incidents',
      number: 'RW-01',
      year: '2017',
      impact: '$10B+ Global Damage',
      attribution: 'Supply-Chain Wiper',
      title: '2017 NotPetya Incident',
      shortTitle: 'NotPetya (2017)',
      category: 'Real-World Incident',
      cia: 'Availability · Integrity',
      difficulty: 'Case Study',
      steps: 8,
      path: 'incidents/notpetya_2017.html',
      icon: 'flame',
      accent: 'rose',
      summary:
        'Dissect the costliest cyberattack in history: how a trojanized Ukrainian tax-software update unleashed an EternalBlue + Mimikatz wiper across Maersk, Merck, and global infrastructure—and how defenders responded.',
      topics: ['M.E.Doc Supply Chain', 'EternalBlue + Mimikatz', 'Ghana DC Recovery'],
      sources: [
        {
          title: 'Alert (TA17-181A): Petya / NotPetya Ransomware',
          org: 'CISA / US-CERT',
          url: 'https://www.cisa.gov/news-events/alerts/2017/06/30/petya-ransomware',
          note: 'Official technical advisory detailing the EternalBlue/PsExec/WMIC propagation and initial mitigation steps.'
        },
        {
          title: 'The Untold Story of NotPetya, the Most Devastating Cyberattack in History',
          org: 'WIRED (Andy Greenberg)',
          url: 'https://www.wired.com/story/notpetya-cyberattack-ukraine-russia-code-crashed-the-world/',
          note: 'Investigative chronicle of the M.E.Doc backdoor, Maersk’s 7-minute collapse, and the offline Ghana Domain Controller recovery.'
        },
        {
          title: 'Russian Military “Almost Certainly” Responsible for Destructive 2017 Cyber Attack',
          org: 'UK NCSC (2018)',
          url: 'https://www.ncsc.gov.uk/news/russian-military-almost-certainly-responsible-destructive-2017-cyber-attack',
          note: 'Public attribution linking NotPetya to the Russian GRU Sandworm team.'
        },
        {
          title: 'The M.E.Doc Connection: Supply-Chain Backdoor Analysis',
          org: 'Cisco Talos',
          url: 'https://blog.talosintelligence.com/world-in-flames-medoc/',
          note: 'Forensic reverse engineering of the compromised M.E.Doc update servers and backdoored module.'
        }
      ]
    },
    {
      id: 'stuxnet_2010',
      section: 'incidents',
      number: 'RW-02',
      year: '2010',
      impact: '~1,000 Centrifuges Ruined',
      attribution: 'Air-Gapped OT Sabotage',
      title: '2010 Stuxnet',
      shortTitle: 'Stuxnet (2010)',
      category: 'Real-World Incident',
      cia: 'Integrity · Physical OT',
      difficulty: 'Case Study',
      steps: 8,
      path: 'incidents/stuxnet_2010.html',
      icon: 'cpu',
      accent: 'amber',
      summary:
        'Trace the first cyber-physical weapon: jumping Natanz’s air gap via USB zero-days, hijacking Siemens PLCs to shatter centrifuges while replaying fake SCADA telemetry, and how VirusBlokAda exposed it.',
      topics: ['USB Air-Gap Jump', 'Siemens PLC Rootkit', 'SCADA Sensor Replay'],
      sources: [
        {
          title: 'W32.Stuxnet Dossier (Version 1.4)',
          org: 'Symantec Security Response',
          url: 'https://www.wired.com/images_blogs/threatlevel/2011/02/Symantec-Stuxnet-Update-Feb-2011.pdf',
          note: 'Comprehensive reverse-engineering dossier covering the four Windows zero-days, stolen certificates, and Step7 DLL hijacking.'
        },
        {
          title: 'To Kill a Centrifuge: A Technical Analysis of What Stuxnet’s Creators Tried to Achieve',
          org: 'Langner Communications (Ralph Langner)',
          url: 'https://www.langner.com/wp-content/uploads/2017/03/to-kill-a-centrifuge.pdf',
          note: 'Deep OT/ICS breakdown of the S7-315 frequency-converter sabotage and 21-second SCADA sensor replay.'
        },
        {
          title: 'ICS-CERT Advisory (ICSA-10-201-01C): USB Malware Targeting Siemens Control Software',
          org: 'CISA / ICS-CERT',
          url: 'https://www.cisa.gov/news-events/ics-advisories/icsa-10-201-01c',
          note: 'Federal industrial control systems advisory for patching CVE-2010-2568 and hardening Step7 environments.'
        },
        {
          title: 'Countdown to Zero Day: Stuxnet and the Launch of the World’s First Digital Weapon',
          org: 'Kim Zetter',
          url: 'https://www.penguinrandomhouse.com/books/229315/countdown-to-zero-day-by-kim-zetter/',
          note: 'Definitive historical reporting on VirusBlokAda’s discovery and the Natanz enrichment facility impact.'
        }
      ]
    },
    {
      id: 'equifax_2017',
      section: 'incidents',
      number: 'RW-03',
      year: '2017',
      impact: '147.9M Records Exposed',
      attribution: 'Web RCE & PII Breach',
      title: '2017 Equifax Breach',
      shortTitle: 'Equifax (2017)',
      category: 'Real-World Incident',
      cia: 'Confidentiality',
      difficulty: 'Case Study',
      steps: 8,
      path: 'incidents/equifax_2017.html',
      icon: 'file-warning',
      accent: 'sky',
      summary:
        'Follow how a missed Apache Struts patch (CVE-2017-5638), plaintext database passwords, and a 19-month expired SSL inspection certificate hid 76 days of mass PII exfiltration—until the cert was finally renewed.',
      topics: ['Apache Struts RCE', 'Expired SSL Cert Blindspot', 'Crisis Response'],
      sources: [
        {
          title: 'The Equifax Data Breach — Majority Staff Report (Dec 2018)',
          org: 'U.S. House Committee on Oversight & Government Reform',
          url: 'https://oversight.house.gov/wp-content/uploads/2018/12/Equifax-Report.pdf',
          note: 'Congressional forensic timeline detailing the missed Struts patch, unsegmented DBs, and expired SSL inspection cert.'
        },
        {
          title: 'Data Protection: Actions Taken by Equifax and Federal Agencies (GAO-18-559)',
          org: 'U.S. Government Accountability Office',
          url: 'https://www.gao.gov/products/gao-18-559',
          note: 'Independent federal review of Equifax’s vulnerability management failures and post-breach remediation.'
        },
        {
          title: 'CVE-2017-5638 — Apache Struts 2 Jakarta Multipart Parser RCE',
          org: 'NIST NVD',
          url: 'https://nvd.nist.gov/vuln/detail/CVE-2017-5638',
          note: 'Official vulnerability specification for the CVSS 10.0 Content-Type OGNL injection flaw.'
        },
        {
          title: 'Equifax Data Breach Settlement',
          org: 'U.S. Federal Trade Commission (FTC)',
          url: 'https://www.ftc.gov/enforcement/refunds/equifax-data-breach-settlement',
          note: 'Regulatory outcome and mandated enterprise security program overhaul.'
        }
      ]
    },
    {
      id: 'colonial_pipeline_2021',
      section: 'incidents',
      number: 'RW-04',
      year: '2021',
      impact: '45% East Coast Fuel Halted',
      attribution: 'Legacy VPN Ransomware',
      title: '2021 Colonial Pipeline',
      shortTitle: 'Colonial Pipeline (2021)',
      category: 'Real-World Incident',
      cia: 'Availability · Energy',
      difficulty: 'Case Study',
      steps: 8,
      path: 'incidents/colonial_pipeline_2021.html',
      icon: 'fuel',
      accent: 'amber',
      summary:
        'See how a single leaked password on a forgotten password-only VPN allowed DarkSide to lock IT billing, force a 6-day fuel shutdown, prompt a $4.4M BTC ransom—and lead to a historic $2.3M FBI crypto seizure.',
      topics: ['No-MFA Legacy VPN', 'IT/OT Shutdown', 'FBI 63.7 BTC Seizure'],
      sources: [
        {
          title: 'Department of Justice Seizes $2.3 Million in Cryptocurrency Paid to DarkSide',
          org: 'U.S. Department of Justice (June 2021)',
          url: 'https://www.justice.gov/opa/pr/department-justice-seizes-23-million-cryptocurrency-paid-ransomware-extortionists-darkside',
          note: 'Official DOJ release detailing the 63.7 BTC tracing and seizure warrant.'
        },
        {
          title: 'Alert (AA21-131A): DarkSide Ransomware — Best Practices for Preventing Disruption',
          org: 'CISA & FBI',
          url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-131a',
          note: 'Joint federal advisory covering DarkSide TTPs, IT/OT segmentation, and MFA hardening.'
        },
        {
          title: 'Threats to Critical Infrastructure: Examining the Colonial Pipeline Cyber Attack',
          org: 'U.S. Senate Homeland Security Committee (June 2021)',
          url: 'https://www.hsgac.senate.gov/hearings/threats-to-critical-infrastructure-examining-the-colonial-pipeline-cyber-attack/',
          note: 'Congressional testimony by Colonial Pipeline CEO Joseph Blount confirming the legacy VPN entry vector and ransom decision.'
        }
      ]
    },
    {
      id: 'mgm_resorts_2023',
      section: 'incidents',
      number: 'RW-05',
      year: '2023',
      impact: '$100M+ · 10-Day Outage',
      attribution: 'Help-Desk Vishing & Cloud IdP',
      title: '2023 MGM Resorts',
      shortTitle: 'MGM Resorts (2023)',
      category: 'Real-World Incident',
      cia: 'Availability · Identity',
      difficulty: 'Case Study',
      steps: 8,
      path: 'incidents/mgm_resorts_2023.html',
      icon: 'phone-call',
      accent: 'rose',
      summary:
        'Explore how Scattered Spider used LinkedIn OSINT and a 10-minute phone call to reset an employee’s MFA, hijack Okta Super Admin, encrypt 100+ ESXi hypervisors—and why MGM refused to pay and rebuilt cleanly.',
      topics: ['10-Min Help-Desk Vishing', 'Okta & ESXi Takeover', 'Refused Ransom'],
      sources: [
        {
          title: 'Joint Cybersecurity Advisory (AA23-320A): Scattered Spider',
          org: 'CISA & FBI (Nov 2023)',
          url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a',
          note: 'Authoritative breakdown of Scattered Spider’s help-desk social engineering, Okta IdP abuse, and ESXi ransomware playbook.'
        },
        {
          title: 'MGM Resorts International Form 8-K (Cybersecurity Incident Disclosure)',
          org: 'U.S. SEC EDGAR (Oct 2023)',
          url: 'https://www.sec.gov/edgar/searchedgar/companysearch',
          note: 'Official public filing disclosing the ~$100M EBITDAR impact, 10-day operational disruption, and refusal to pay ransom.'
        },
        {
          title: 'Cross-Tenant Impersonation: Prevention & Detection for IT Service Desks',
          org: 'Okta Security (Aug 2023)',
          url: 'https://sec.okta.com/articles/2023/08/cross-tenant-impersonation-prevention-and-detection',
          note: 'Okta advisory warning organizations about social engineering calls targeting IT help desks to reset MFA for Super Admins.'
        }
      ]
    }
  ];

  function readStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeStorage(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
  }

  function parseStepHash() {
    try {
      const m = /^#step-(\d+)$/i.exec(window.location.hash || '');
      if (!m) return null;
      const n = parseInt(m[1], 10);
      return Number.isFinite(n) && n >= 1 ? n - 1 : null;
    } catch (_) {
      return null;
    }
  }

  let pendingInitialStep = typeof window !== 'undefined' ? parseStepHash() : null;

  function syncStepHash(slideIdx) {
    if (pendingInitialStep !== null) return;
    try {
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      if (window.location.protocol === 'about:') return;
      const targetHash = `#step-${slideIdx + 1}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    } catch (_) {
      // Ignore history errors in restricted contexts
    }
  }

  function applyStepHashIfPresent(targetIdx) {
    if (targetIdx === null || typeof document === 'undefined') return false;
    const dot = document.querySelector(`.step-dot-btn[data-slide-idx="${targetIdx}"]`);
    if (dot) {
      pendingInitialStep = null;
      dot.click();
      return true;
    }
    return false;
  }

  const Progress = {
    getAll() {
      return readStorage();
    },
    get(moduleId) {
      const all = readStorage();
      return (
        all[moduleId] || {
          maxSlide: 0,
          totalSlides: 7,
          quizBest: null,
          quizTotal: 3,
          completed: false
        }
      );
    },
    recordSlide(moduleId, slideIdx, totalSlides) {
      if (pendingInitialStep !== null) {
        const target = pendingInitialStep;
        pendingInitialStep = null;
        if (target !== slideIdx && typeof document !== 'undefined') {
          const dot = document.querySelector(`.step-dot-btn[data-slide-idx="${target}"]`);
          if (dot) {
            setTimeout(() => dot.click(), 0);
            return;
          }
        }
      }
      const all = readStorage();
      const prev = all[moduleId] || {
        maxSlide: 0,
        totalSlides: totalSlides || 7,
        quizBest: null,
        quizTotal: 3,
        completed: false
      };
      prev.maxSlide = Math.max(prev.maxSlide || 0, slideIdx);
      prev.totalSlides = totalSlides || prev.totalSlides || 7;
      prev.lastVisited = Date.now();
      all[moduleId] = prev;
      writeStorage(all);
      syncStepHash(slideIdx);
    },
    recordQuiz(moduleId, score, total) {
      const all = readStorage();
      const prev = all[moduleId] || {
        maxSlide: 6,
        totalSlides: 7,
        quizBest: null,
        quizTotal: total,
        completed: false
      };
      prev.quizBest = prev.quizBest === null ? score : Math.max(prev.quizBest, score);
      prev.quizTotal = total;
      prev.completed = prev.completed || score >= Math.ceil(total * 0.66);
      prev.lastVisited = Date.now();
      all[moduleId] = prev;
      writeStorage(all);
    },
    resetAll() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_) {
        // Ignore
      }
    }
  };

  function initModuleNav(currentModuleId, rootPrefix) {
    const slot = document.getElementById('module-nav-slot');
    if (!slot) return;

    const prefix = typeof rootPrefix === 'string' ? rootPrefix : '';
    const progress = Progress.getAll();
    const current = MODULES.find((m) => m.id === currentModuleId) || MODULES[0];

    const groups = [
      { key: 'fundamentals', label: 'Attack Fundamentals' },
      { key: 'incidents', label: 'Real-World Incidents' }
    ];

    const renderGroupHtml = (group) => {
      const items = MODULES.filter((m) => m.section === group.key);
      if (items.length === 0) return '';
      return `
        <div class="px-3 pt-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-500">${group.label}</div>
        ${items.map((m) => {
          const isCurrent = m.id === currentModuleId;
          const p = progress[m.id];
          const done = p && p.completed;
          return `
            <a href="${prefix}${m.path}"
               class="flex items-center gap-2.5 px-3 py-2 text-xs transition ${
                 isCurrent
                   ? 'bg-sky-500/15 text-sky-200'
                   : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
               }">
              <span class="font-mono text-[10px] w-9 shrink-0 ${isCurrent ? 'text-sky-400 font-semibold' : 'text-slate-500'}">${m.number}</span>
              <div class="min-w-0 flex-1">
                <div class="font-medium truncate">${m.title}</div>
                <div class="text-[10px] text-slate-400 truncate">${m.year ? `${m.year} · ${m.impact}` : `${m.category} · ${m.cia}`}</div>
              </div>
              ${
                done
                  ? '<span class="shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Done</span>'
                  : isCurrent
                    ? '<span class="shrink-0 w-1.5 h-1.5 rounded-full bg-sky-400"></span>'
                    : ''
              }
            </a>
          `;
        }).join('')}
      `;
    };

    slot.innerHTML = `
      <div class="flex items-center gap-1.5">
        <a href="${prefix}index.html"
           title="Back to All Modules"
           class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition">
          <i data-lucide="layout-grid" class="w-3.5 h-3.5 text-sky-400"></i>
          <span class="hidden sm:inline">Modules</span>
        </a>
        <div class="relative" id="hdht-switcher-wrap">
          <button id="hdht-switcher-btn" type="button" aria-haspopup="true" aria-expanded="false"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition cursor-pointer">
            <span class="font-mono text-[10px] text-slate-400">${current.number}</span>
            <span class="hidden md:inline max-w-[130px] truncate">${current.shortTitle}</span>
            <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400"></i>
          </button>
          <div id="hdht-switcher-menu"
               class="hidden absolute left-0 mt-2 w-80 rounded-xl bg-slate-950/95 border border-slate-700/90 shadow-2xl shadow-black/70 backdrop-blur-xl py-1.5 z-50">
            <div class="px-3 py-1.5 border-b border-slate-800/90 flex items-center justify-between">
              <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400">Swap Learning Module</span>
              <a href="${prefix}index.html" class="text-[11px] text-sky-400 hover:text-sky-300 font-medium">View Hub →</a>
            </div>
            <div class="py-1 max-h-[70vh] overflow-y-auto">
              ${groups.map(renderGroupHtml).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }

    const btn = document.getElementById('hdht-switcher-btn');
    const menu = document.getElementById('hdht-switcher-menu');
    const wrap = document.getElementById('hdht-switcher-wrap');

    function setOpen(open) {
      menu.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(menu.classList.contains('hidden'));
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  function initSimPauseController(options) {
    const opts = options || {};
    let paused = false;

    const statusDot = document.getElementById('stage-status-dot');
    const canvasWrapper = document.getElementById('canvas-wrapper');
    const slideControls = document.getElementById('slide-controls');
    const resetBtn = document.getElementById('btn-reset-slide');

    // 1. Inject Pause / Resume button into the stage top bar next to the live status indicator
    let pauseBtn = document.getElementById('btn-pause-sim');
    if (!pauseBtn && statusDot && statusDot.parentElement) {
      pauseBtn = document.createElement('button');
      pauseBtn.id = 'btn-pause-sim';
      pauseBtn.type = 'button';
      pauseBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.title = 'Pause or resume traffic animation';
      statusDot.parentElement.appendChild(pauseBtn);
    }

    // 2. Inject subtle PAUSED pill into canvas top-right corner
    let pausedPill = document.getElementById('canvas-paused-pill');
    if (!pausedPill && canvasWrapper) {
      pausedPill = document.createElement('div');
      pausedPill.id = 'canvas-paused-pill';
      pausedPill.className =
        'hidden absolute top-3 right-3 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-amber-500/15 border border-amber-400/40 text-amber-200 backdrop-blur-sm';
      pausedPill.innerHTML = '<i data-lucide="pause-circle" class="w-3.5 h-3.5 text-amber-300"></i><span>TRAFFIC PAUSED</span>';
      canvasWrapper.appendChild(pausedPill);
    }

    // 3. Inject lock notice into the Interactive Lab Controls header
    let lockNotice = document.getElementById('controls-paused-badge');
    if (!lockNotice && slideControls && slideControls.previousElementSibling) {
      const headerRow = slideControls.previousElementSibling;
      headerRow.classList.add('flex-wrap');
      const labelSpan = headerRow.querySelector('span');
      if (labelSpan) labelSpan.classList.add('mr-auto');
      lockNotice = document.createElement('span');
      lockNotice.id = 'controls-paused-badge';
      lockNotice.className =
        'hidden inline-flex items-center gap-1 text-[11px] font-mono text-amber-300/90';
      lockNotice.innerHTML =
        '<i data-lucide="lock" class="w-3 h-3"></i><span>Paused — resume to adjust settings</span>';
      headerRow.appendChild(lockNotice);
    }

    function updateButtonVisual() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (paused) {
        pauseBtn.className =
          'ml-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition cursor-pointer';
        pauseBtn.innerHTML = '<i data-lucide="play" class="w-3 h-3"></i><span>Resume</span>';
      } else {
        pauseBtn.className =
          'ml-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition cursor-pointer';
        pauseBtn.innerHTML = '<i data-lucide="pause" class="w-3 h-3 text-amber-400"></i><span>Pause</span>';
      }
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }

    function applyLockState() {
      if (slideControls) {
        const inputs = slideControls.querySelectorAll('button, input, select, textarea');
        inputs.forEach((el) => {
          el.disabled = paused;
          if (paused) {
            el.setAttribute('aria-disabled', 'true');
          } else {
            el.removeAttribute('aria-disabled');
          }
        });
        slideControls.classList.toggle('opacity-45', paused);
        slideControls.classList.toggle('pointer-events-none', paused);
        slideControls.classList.toggle('select-none', paused);
        if (slideControls.parentElement) {
          slideControls.parentElement.classList.toggle('cursor-not-allowed', paused);
        }
      }

      if (resetBtn) {
        resetBtn.disabled = paused;
        resetBtn.classList.toggle('opacity-40', paused);
        resetBtn.classList.toggle('cursor-not-allowed', paused);
        resetBtn.classList.toggle('pointer-events-none', paused);
      }

      if (pausedPill) pausedPill.classList.toggle('hidden', !paused);
      if (lockNotice) lockNotice.classList.toggle('hidden', !paused);

      if (statusDot) {
        if (paused) {
          statusDot.classList.remove('animate-pulse');
        } else {
          statusDot.classList.add('animate-pulse');
        }
      }
    }

    function setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      updateButtonVisual();
      applyLockState();
      if (typeof opts.onPauseChange === 'function') {
        opts.onPauseChange(paused);
      }
    }

    function toggle() {
      setPaused(!paused);
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', toggle);
    }

    // Automatically re-apply lock whenever slide controls re-render (e.g., on slide change)
    if (slideControls && typeof MutationObserver !== 'undefined') {
      const ctrlObserver = new MutationObserver(() => {
        if (paused) applyLockState();
      });
      ctrlObserver.observe(slideControls, { childList: true });
    }

    // Prevent slide navigation from re-enabling pulse animation while paused
    if (statusDot && typeof MutationObserver !== 'undefined') {
      const dotObserver = new MutationObserver(() => {
        if (paused && statusDot.classList.contains('animate-pulse')) {
          statusDot.classList.remove('animate-pulse');
        }
      });
      dotObserver.observe(statusDot, { attributes: true, attributeFilter: ['class'] });
    }

    updateButtonVisual();
    applyLockState();

    return {
      isPaused: () => paused,
      setPaused,
      toggle,
      sync: applyLockState
    };
  }

  // ==========================================================================
  // Light / Dark Theme System
  // --------------------------------------------------------------------------
  // The suite ships a single visual design ("Cyber Lab") in two color modes.
  // Lesson canvases are drawn with a hard-coded dark palette; in Light mode the
  // Canvas 2D color setters are patched so each dark-palette color is swapped
  // for a readable light-mode equivalent at draw time (see mapCanvasColor).
  // ==========================================================================
  const THEME_KEY = 'hdht_theme_v1';
  // Preference key used by the retired multi-style switcher; cleared on load.
  const LEGACY_LAYOUT_KEY = 'hdht_layout_v1';
  const FONT_STYLESHEET_URL =
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';

  let currentTheme = 'dark';
  let canvasPatched = false;

  // Dark-palette color -> Light-mode replacement for canvas drawing.
  const LIGHT_CANVAS_MAP = {
    '#0f172a': '#ffffff',
    '#1e1b2e': '#fdf2f4',
    '#1e293b': '#f1f5f9',
    '#064e3b': '#eef9f2',
    '#e2e8f0': '#18181b',
    '#cbd5e1': '#334155',
    '#94a3b8': '#475569',
    '#7dd3fc': '#0369a1',
    '#fda4af': '#be123c',
    '#fcd34d': '#b45309',
    '#6ee7b7': '#15803d',
    '#38bdf8': '#0369a1',
    '#f59e0b': '#b45309',
    '#fbbf24': '#b45309',
    '#f43f5e': '#be123c',
    '#fb7185': '#be123c',
    '#10b981': '#15803d',
    '#34d399': '#15803d',
    '#475569': '#64748b',
    '#334155': '#94a3b8',
    '#64748b': '#64748b'
  };

  // Translucent accent colors (rgba) re-tinted for Light mode.
  const LIGHT_RGBA_MAP = [
    ['56, 189, 248', '3, 105, 161'],
    ['244, 63, 94', '190, 18, 60'],
    ['245, 158, 11', '180, 83, 9'],
    ['16, 185, 129', '21, 128, 61']
  ];

  /**
   * Translate a canvas color from the dark source palette to the active theme.
   * Dark mode returns the color unchanged.
   * @param {string} val - CSS color assigned to fillStyle/strokeStyle/addColorStop
   * @param {boolean} isGradient - true for gradient color stops (lower alpha)
   */
  function mapCanvasColor(val, isGradient) {
    if (typeof val !== 'string' || currentTheme === 'dark') return val;
    const key = val.trim().toLowerCase();
    if (LIGHT_CANVAS_MAP[key]) return LIGHT_CANVAS_MAP[key];

    if (key.startsWith('rgba(')) {
      // Fully transparent page-background fades
      if (key.includes('7, 11, 20')) return 'rgba(250, 252, 255, 0)';
      const alpha = isGradient ? ', 0.08)' : ', 0.36)';
      for (const [from, to] of LIGHT_RGBA_MAP) {
        if (key.includes(from)) return key.replace(from, to).replace(/,\s*0\.(1\d|2\d)\)/, alpha);
      }
      if (key.includes('148, 163, 184') || key.includes('100, 116, 139')) return 'rgba(100, 116, 139, 0.42)';
    }
    return val;
  }

  /**
   * Patch CanvasRenderingContext2D color setters once so every lesson canvas
   * follows the active theme without per-lesson code. Glow (shadowBlur) is
   * disabled in Light mode, where it reads as smudging.
   */
  function patchCanvasForTheme() {
    if (canvasPatched || typeof window.CanvasRenderingContext2D === 'undefined') return;
    canvasPatched = true;
    try {
      const proto = window.CanvasRenderingContext2D.prototype;
      const wrap = (prop, transform) => {
        const desc = Object.getOwnPropertyDescriptor(proto, prop);
        if (!desc || !desc.set || !desc.get) return;
        Object.defineProperty(proto, prop, {
          configurable: true,
          get() { return desc.get.call(this); },
          set(v) { desc.set.call(this, transform(v)); }
        });
      };
      wrap('fillStyle', (v) => mapCanvasColor(v, false));
      wrap('strokeStyle', (v) => mapCanvasColor(v, false));
      wrap('shadowBlur', (v) => (currentTheme === 'dark' ? v : 0));
      if (typeof window.CanvasGradient !== 'undefined' && window.CanvasGradient.prototype.addColorStop) {
        const origAdd = window.CanvasGradient.prototype.addColorStop;
        window.CanvasGradient.prototype.addColorStop = function (offset, color) {
          return origAdd.call(this, offset, mapCanvasColor(color, true));
        };
      }
    } catch (_) {
      // Ignore if environment restricts prototype descriptors
    }
  }

  function ensureFonts() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('hdht-fonts')) return;
    ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'].forEach((href, idx) => {
      const pc = document.createElement('link');
      pc.rel = 'preconnect';
      pc.href = href;
      if (idx === 1) pc.crossOrigin = 'anonymous';
      document.head.appendChild(pc);
    });
    const link = document.createElement('link');
    link.id = 'hdht-fonts';
    link.rel = 'stylesheet';
    link.href = FONT_STYLESHEET_URL;
    document.head.appendChild(link);
  }

  function ensureThemeStylesheet() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('hdht-theme-css') || document.querySelector('link[href*="assets/theme.css"]')) return;
    let cssHref = 'assets/theme.css';
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i].getAttribute('src') || '';
      if (src.includes('assets/modules.js')) {
        cssHref = src.replace('assets/modules.js', 'assets/theme.css');
        break;
      }
    }
    const link = document.createElement('link');
    link.id = 'hdht-theme-css';
    link.rel = 'stylesheet';
    link.href = cssHref;
    document.head.appendChild(link);
  }

  function readSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return 'dark';
  }

  function clearLegacyLayoutPreference() {
    try { window.localStorage.removeItem(LEGACY_LAYOUT_KEY); } catch (_) {}
  }

  function updateThemeToggleButtons() {
    const isDark = currentTheme === 'dark';
    document.querySelectorAll('[data-hdht-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.innerHTML = isDark
        ? '<i data-lucide="sun" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Light</span>'
        : '<i data-lucide="moon" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Dark</span>';
    });
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function applyTheme(mode, persist) {
    currentTheme = mode === 'light' ? 'light' : 'dark';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-theme', currentTheme);
      document.documentElement.classList.toggle('dark', currentTheme === 'dark');
    }
    if (persist) {
      try { window.localStorage.setItem(THEME_KEY, currentTheme); } catch (_) {}
    }
    updateThemeToggleButtons();
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('hdht-theme-change', { detail: { theme: currentTheme } }));
        // Lessons repaint their canvas on resize; reuse that to redraw in the new palette.
        window.dispatchEvent(new Event('resize'));
      } catch (_) {}
    }
  }

  // --------------------------------------------------------------------------
  // Accessibility Helpers: Focus Trap, Skip Link & Modal Keyboard Handling
  // --------------------------------------------------------------------------
  const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getVisibleFocusable(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
      return el.offsetParent !== null || el.getClientRects().length > 0;
    });
  }

  function handleFocusTrap(container, event) {
    if (event.key !== 'Tab') return;
    const focusables = getVisibleFocusable(container);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }

  /**
   * Insert the Light/Dark toggle into a lesson's header, just before the quiz button.
   */
  function injectModuleHeaderControls() {
    if (typeof document === 'undefined') return;
    if (document.body) document.body.classList.add('hdht-module');

    const quizBtn = document.getElementById('btn-open-quiz');
    if (!quizBtn || !quizBtn.parentElement) return;

    if (!document.getElementById('btn-theme-toggle')) {
      const btn = document.createElement('button');
      btn.id = 'btn-theme-toggle';
      btn.type = 'button';
      btn.setAttribute('data-hdht-theme-toggle', 'true');
      btn.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
      btn.addEventListener('click', () => HDHTTheme.toggle());
      quizBtn.parentElement.insertBefore(btn, quizBtn);
    }

    updateThemeToggleButtons();
  }

  const HDHTTheme = {
    get: () => currentTheme,
    set: (mode) => applyTheme(mode, true),
    toggle: () => applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true),
    bindToggle: (el) => {
      if (!el) return;
      el.setAttribute('data-hdht-theme-toggle', 'true');
      el.addEventListener('click', () => HDHTTheme.toggle());
      updateThemeToggleButtons();
    }
  };

  // Boot theme immediately when modules.js loads (before first paint of lesson canvases)
  ensureThemeStylesheet();
  ensureFonts();
  clearLegacyLayoutPreference();
  patchCanvasForTheme();
  applyTheme(readSavedTheme(), false);

  function injectSourcesAndFooter(currentModuleId) {
    if (typeof document === 'undefined' || !document.body) return;
    const mod = MODULES.find((m) => m.id === currentModuleId);

    // 1. Add quiet feedback link to module footer
    const footer = document.querySelector('body.hdht-module footer');
    if (footer && !footer.querySelector('#hdht-feedback-link')) {
      const sep = document.createElement('span');
      sep.className = 'mx-2 opacity-50';
      sep.textContent = '·';
      const link = document.createElement('a');
      link.id = 'hdht-feedback-link';
      link.href = 'https://github.com/Stucke03/How_Did_They_Hack_That/issues';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'underline decoration-dotted hover:opacity-100 opacity-85 transition';
      link.textContent = 'Report an issue or suggest a module';
      footer.appendChild(sep);
      footer.appendChild(link);
    }

    // 2. If this module has public forensic sources, add a Sources button & modal
    if (!mod || !Array.isArray(mod.sources) || mod.sources.length === 0) return;

    const quizBtn = document.getElementById('btn-open-quiz');
    if (quizBtn && quizBtn.parentElement && !document.getElementById('btn-open-sources')) {
      const srcBtn = document.createElement('button');
      srcBtn.id = 'btn-open-sources';
      srcBtn.type = 'button';
      srcBtn.title = 'View public forensic sources & further reading';
      srcBtn.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
      srcBtn.innerHTML = '<i data-lucide="book-open" class="w-3.5 h-3.5"></i><span class="hidden lg:inline">Sources</span>';
      quizBtn.parentElement.insertBefore(srcBtn, quizBtn);

      const modal = document.createElement('div');
      modal.id = 'hdht-sources-modal';
      modal.className = 'hdht-sources-modal hidden';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'hdht-sources-title');
      modal.innerHTML = `
        <div class="hdht-sources-dialog">
          <div class="hdht-sources-head">
            <div>
              <div class="hdht-sources-kicker">${mod.number} · PUBLIC FORENSIC SOURCES</div>
              <h2 id="hdht-sources-title" class="hdht-sources-title">${mod.title} — Sources &amp; Further Reading</h2>
            </div>
            <button id="hdht-sources-close" type="button" class="hdht-drawer-close" aria-label="Close sources">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
          <div class="hdht-sources-body">
            <p class="hdht-sources-intro">
              This educational walkthrough synthesizes publicly available advisories, filings, and investigative reporting. All in-lab packets, logs, and telemetry are 100% synthetic.
            </p>
            <ul class="hdht-sources-list">
              ${mod.sources.map((s) => `
                <li class="hdht-source-item">
                  <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="hdht-source-link">
                    <span class="hdht-source-org">${s.org}</span>
                    <span class="hdht-source-name">${s.title} ↗</span>
                    <span class="hdht-source-note">${s.note}</span>
                  </a>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      function closeSources() {
        modal.classList.add('hidden');
        srcBtn.focus();
      }
      function openSources() {
        modal.classList.remove('hidden');
        const closeEl = modal.querySelector('#hdht-sources-close');
        if (closeEl) closeEl.focus();
      }

      srcBtn.addEventListener('click', openSources);
      modal.querySelector('#hdht-sources-close').addEventListener('click', closeSources);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeSources();
      });
      modal.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('hidden')) handleFocusTrap(modal, e);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeSources();
      });
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function ensureSkipLink() {
    if (typeof document === 'undefined' || !document.body) return;
    const main = document.querySelector('main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    if (!document.getElementById('hdht-skip-link')) {
      const skip = document.createElement('a');
      skip.id = 'hdht-skip-link';
      skip.href = `#${main.id}`;
      skip.className = 'hdht-skip-link';
      skip.textContent = 'Skip to main content';
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  function enhanceQuizModalAccessibility() {
    if (typeof document === 'undefined') return;
    const quizModal = document.getElementById('quiz-modal');
    if (!quizModal || quizModal.dataset.hdhtA11yBound) return;
    quizModal.dataset.hdhtA11yBound = 'true';
    quizModal.setAttribute('role', 'dialog');
    quizModal.setAttribute('aria-modal', 'true');

    let prevQuizOpen = !quizModal.classList.contains('hidden');
    let quizTriggerEl = null;

    quizModal.addEventListener('keydown', (e) => {
      if (quizModal.classList.contains('hidden')) return;
      if (e.key === 'Escape') {
        const closeBtn = quizModal.querySelector('#btn-close-quiz, [aria-label*="Close"]');
        if (closeBtn) closeBtn.click();
        else quizModal.classList.add('hidden');
        return;
      }
      handleFocusTrap(quizModal, e);
    });

    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        const isOpen = !quizModal.classList.contains('hidden');
        if (isOpen && !prevQuizOpen) {
          quizTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : document.getElementById('btn-open-quiz');
          const focusables = getVisibleFocusable(quizModal);
          if (focusables[0]) focusables[0].focus();
        } else if (!isOpen && prevQuizOpen) {
          if (quizTriggerEl && typeof quizTriggerEl.focus === 'function') {
            quizTriggerEl.focus();
          }
        }
        prevQuizOpen = isOpen;
      });
      obs.observe(quizModal, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function initStepDeepLinking() {
    if (typeof window === 'undefined') return;
    window.addEventListener('hashchange', () => {
      const target = parseStepHash();
      if (target !== null) applyStepHashIfPresent(target);
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      ensureSkipLink();
      enhanceQuizModalAccessibility();
      initStepDeepLinking();
    });
  }

  const origInitModuleNav = initModuleNav;
  function initModuleNavWithControls(currentModuleId, rootPrefix) {
    origInitModuleNav(currentModuleId, rootPrefix);
    injectModuleHeaderControls();
    injectSourcesAndFooter(currentModuleId);
    ensureSkipLink();
    enhanceQuizModalAccessibility();
  }

  window.HDHT_MODULES = MODULES;
  window.HDHTProgress = Progress;
  window.HDHTTheme = HDHTTheme;
  window.initModuleNav = initModuleNavWithControls;
  window.initSimPauseController = initSimPauseController;
})();





