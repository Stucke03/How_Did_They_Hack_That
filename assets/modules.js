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
  // 5-Style Interface System (Cyber Lab, Field Guide, Matrix, Japanese, Fun)
  // + Slide-Out Preview Drawer + Light/Dark Mode + Ambient Background Engine
  // ==========================================================================
  const THEME_KEY = 'hdht_theme_v1';
  const LAYOUT_KEY = 'hdht_layout_v1';
  const VALID_LAYOUTS = ['classic', 'editorial', 'matrix', 'japanese', 'fun'];

  // Custom handcrafted SVG mascot for Fun mode: Yellow head with tongue sticking out on a skateboard!
  const FUN_SKATER_SVG = `
    <svg viewBox="0 0 180 155" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Yellow skater mascot with tongue sticking out on a skateboard">
      <!-- Speed lines & comic sparkles -->
      <path d="M12 114H36M6 125H28M16 102H30" stroke="#00D4FF" stroke-width="4" stroke-linecap="round"/>
      <path d="M150 22L154 31L163 35L154 39L150 48L146 39L137 35L146 31Z" fill="#FF3B9A" stroke="#141414" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M26 26L29 33L36 36L29 39L26 46L23 39L16 36L23 33Z" fill="#7CFF3A" stroke="#141414" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Ground shadow -->
      <ellipse cx="98" cy="144" rx="54" ry="7" fill="rgba(20,20,20,0.22)"/>
      <!-- Skateboard group (tilted mid-ollie!) -->
      <g transform="rotate(-7 96 122)">
        <!-- Wheels -->
        <circle cx="62" cy="134" r="10.5" fill="#FF3B9A" stroke="#141414" stroke-width="3.2"/>
        <circle cx="62" cy="134" r="3.8" fill="#FFE135" stroke="#141414" stroke-width="2"/>
        <circle cx="132" cy="134" r="10.5" fill="#00D4FF" stroke="#141414" stroke-width="3.2"/>
        <circle cx="132" cy="134" r="3.8" fill="#FFE135" stroke="#141414" stroke-width="2"/>
        <!-- Trucks -->
        <path d="M58 122H68L65 128H60Z" fill="#94A3B8" stroke="#141414" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M126 122H136L134 128H129Z" fill="#94A3B8" stroke="#141414" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Deck -->
        <path d="M36 112C42 120 48 122 60 122H134C146 122 153 119 160 110C163 106 157 101 152 105C147 110 142 112 134 112H60C52 112 47 110 43 106C39 102 32 107 36 112Z" fill="#7CFF3A" stroke="#141414" stroke-width="3.4" stroke-linejoin="round"/>
        <!-- Deck stripe -->
        <path d="M68 117H126" stroke="#FF6B2B" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <!-- Tiny sneaker shoes -->
      <ellipse cx="75" cy="109" rx="13" ry="7" transform="rotate(-10 75 109)" fill="#FF3B9A" stroke="#141414" stroke-width="3"/>
      <ellipse cx="115" cy="104" rx="13" ry="7" transform="rotate(6 115 104)" fill="#00D4FF" stroke="#141414" stroke-width="3"/>
      <!-- Little bent legs -->
      <path d="M84 92L76 105M108 92L114 101" stroke="#141414" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Yellow Head! -->
      <g transform="rotate(-4 95 58)">
        <!-- Backwards skate cap -->
        <path d="M56 38C60 16 118 12 128 34L56 38Z" fill="#FF3B9A" stroke="#141414" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M40 37L64 33L62 42L42 43C38 43 37 38 40 37Z" fill="#00D4FF" stroke="#141414" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="92" cy="21" r="4" fill="#FFE135" stroke="#141414" stroke-width="2.4"/>
        <!-- Round yellow head -->
        <circle cx="95" cy="62" r="37" fill="#FFE135" stroke="#141414" stroke-width="3.8"/>
        <!-- Gloss highlight -->
        <path d="M114 39C120 43 123 49 124 55" stroke="#FFF9C4" stroke-width="4" stroke-linecap="round"/>
        <!-- Cheek blush -->
        <ellipse cx="69" cy="70" rx="5.5" ry="3.2" fill="#FF85A1" opacity="0.75"/>
        <ellipse cx="122" cy="67" rx="5.5" ry="3.2" fill="#FF85A1" opacity="0.75"/>
        <!-- Goofy asymmetric eyes (one big wide eye, one cool wink/squint) -->
        <circle cx="82" cy="54" r="9.5" fill="#FFFFFF" stroke="#141414" stroke-width="3"/>
        <circle cx="85" cy="55" r="4.2" fill="#141414"/>
        <circle cx="86.5" cy="53" r="1.5" fill="#FFFFFF"/>
        <circle cx="109" cy="53" r="8" fill="#FFFFFF" stroke="#141414" stroke-width="3"/>
        <circle cx="111" cy="54" r="3.6" fill="#141414"/>
        <circle cx="112.5" cy="52.5" r="1.3" fill="#FFFFFF"/>
        <!-- Wild eyebrows -->
        <path d="M72 41L89 44" stroke="#141414" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M101 42L118 39" stroke="#141414" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Big cheeky grin -->
        <path d="M74 69C84 82 109 81 118 67C106 72 86 73 74 69Z" fill="#141414" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Sticking-out pink tongue! -->
        <path d="M98 73C104 73 114 77 115 88C116 95 107 99 101 94C96 90 94 82 95 74Z" fill="#FF4D8D" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
        <path d="M103 77C105 82 106 86 106 90" stroke="#9D174D" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </svg>
  `;

  const LAYOUT_META = [
    {
      id: 'classic',
      label: 'Cyber Lab',
      desc: 'Card grid & modern interactive security lab',
      previewHtml: `
        <svg viewBox="0 0 320 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="104" fill="#070B14"/>
          <ellipse cx="160" cy="0" rx="140" ry="44" fill="rgba(56,189,248,0.16)"/>
          <rect width="320" height="18" fill="#0D1424"/>
          <rect x="12" y="5" width="8" height="8" rx="2" fill="#38BDF8"/>
          <rect x="25" y="7" width="66" height="4" rx="2" fill="#E2E8F0"/>
          <rect x="266" y="5" width="42" height="8" rx="3" fill="#38BDF8"/>
          <rect x="14" y="27" width="102" height="7" rx="2" fill="#F8FAFC"/>
          <rect x="14" y="38" width="144" height="4" rx="2" fill="#64748B"/>
          <rect x="236" y="25" width="70" height="18" rx="4" fill="#0F172A" stroke="rgba(148,163,184,0.28)"/>
          <rect x="244" y="30" width="14" height="5" rx="1" fill="#38BDF8"/>
          <rect x="266" y="30" width="14" height="5" rx="1" fill="#F8FAFC"/>
          <rect x="287" y="30" width="12" height="5" rx="1" fill="#34D399"/>
          <!-- 3 rounded cards -->
          <rect x="14" y="52" width="92" height="44" rx="7" fill="#121C30" stroke="rgba(148,163,184,0.26)"/>
          <rect x="22" y="59" width="12" height="12" rx="3" fill="rgba(56,189,248,0.2)" stroke="#38BDF8"/>
          <rect x="22" y="76" width="54" height="4" rx="2" fill="#E2E8F0"/>
          <rect x="22" y="84" width="70" height="3" rx="1.5" fill="#64748B"/>
          <rect x="114" y="52" width="92" height="44" rx="7" fill="#121C30" stroke="rgba(148,163,184,0.26)"/>
          <rect x="122" y="59" width="12" height="12" rx="3" fill="rgba(245,158,11,0.2)" stroke="#F59E0B"/>
          <rect x="122" y="76" width="58" height="4" rx="2" fill="#E2E8F0"/>
          <rect x="122" y="84" width="66" height="3" rx="1.5" fill="#64748B"/>
          <rect x="214" y="52" width="92" height="44" rx="7" fill="#121C30" stroke="rgba(148,163,184,0.26)"/>
          <rect x="222" y="59" width="12" height="12" rx="3" fill="rgba(251,113,133,0.2)" stroke="#FB7185"/>
          <rect x="222" y="76" width="52" height="4" rx="2" fill="#E2E8F0"/>
          <rect x="222" y="84" width="68" height="3" rx="1.5" fill="#64748B"/>
        </svg>
      `
    },
    {
      id: 'editorial',
      label: 'Field Guide',
      desc: 'Warm archival paper, serif syllabus & forensic dossiers',
      previewHtml: `
        <svg viewBox="0 0 320 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="104" fill="#F6F4EE"/>
          <rect width="320" height="18" fill="#FFFFFF"/>
          <line x1="0" y1="18" x2="320" y2="18" stroke="#DDD7CA"/>
          <text x="14" y="12.5" font-family="Georgia,serif" font-size="9" font-weight="700" fill="#18181B">How Did They Hack That?</text>
          <text x="14" y="34" font-family="Georgia,serif" font-size="11.5" font-weight="600" fill="#18181B">How major attacks work.</text>
          <rect x="14" y="40" width="160" height="3" rx="1" fill="#71717A"/>
          <line x1="14" y1="49" x2="306" y2="49" stroke="#C6BFB0"/>
          <text x="14" y="59" font-family="monospace" font-size="6.5" font-weight="700" fill="#B93815">PART I · SYLLABUS</text>
          <rect x="14" y="64" width="146" height="34" fill="#FFFFFF" stroke="#DDD7CA"/>
          <rect x="160" y="64" width="146" height="34" fill="#FFFFFF" stroke="#DDD7CA"/>
          <text x="22" y="75" font-family="monospace" font-size="6.5" fill="#63636E">01 · NETWORK</text>
          <text x="22" y="86" font-family="Georgia,serif" font-size="9" font-weight="600" fill="#18181B">DDoS Anatomy</text>
          <text x="168" y="75" font-family="monospace" font-size="6.5" fill="#63636E">02 · WEB APP</text>
          <text x="168" y="86" font-family="Georgia,serif" font-size="9" font-weight="600" fill="#18181B">SQL Injection</text>
        </svg>
      `
    },
    {
      id: 'matrix',
      label: 'Matrix',
      desc: 'Falling green digital rain & Nebuchadnezzar CRT terminal',
      previewHtml: `
        <svg viewBox="0 0 320 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="104" fill="#020804"/>
          <g font-family="monospace" font-size="9" fill="#00FF41" opacity="0.55">
            <text x="10" y="14">ｱ</text><text x="10" y="25">0</text><text x="10" y="36">ｶ</text><text x="10" y="47" fill="#D4FFE0">9</text>
            <text x="34" y="20">ｻ</text><text x="34" y="31">1</text><text x="34" y="42">ﾀ</text><text x="34" y="53">ﾅ</text><text x="34" y="64" fill="#D4FFE0">ﾊ</text>
            <text x="64" y="12">ﾏ</text><text x="64" y="23">7</text><text x="64" y="34" fill="#D4FFE0">ﾔ</text>
            <text x="242" y="16">ﾜ</text><text x="242" y="27">4</text><text x="242" y="38">ﾗ</text><text x="242" y="49">ﾘ</text><text x="242" y="60" fill="#D4FFE0">ﾝ</text>
            <text x="272" y="24">0</text><text x="272" y="35">ｷ</text><text x="272" y="46">ｸ</text><text x="272" y="57">ｹ</text><text x="272" y="68">ｺ</text><text x="272" y="79" fill="#D4FFE0">F</text>
            <text x="298" y="14">ﾈ</text><text x="298" y="25">ﾉ</text><text x="298" y="36" fill="#D4FFE0">1</text>
          </g>
          <rect x="48" y="16" width="224" height="72" fill="rgba(2,14,6,0.90)" stroke="#00FF41" stroke-width="1.2"/>
          <text x="58" y="32" font-family="monospace" font-size="8" fill="#4ADE80">OPERATOR@ZION:~$</text>
          <text x="58" y="47" font-family="monospace" font-size="10.5" font-weight="700" fill="#00FF41">&gt; TRACE_EXPLOIT █</text>
          <rect x="58" y="57" width="96" height="22" fill="rgba(0,255,65,0.08)" stroke="rgba(0,255,65,0.45)"/>
          <text x="64" y="71" font-family="monospace" font-size="7.5" fill="#D4FFE0">[01] DDOS.SYS</text>
          <rect x="164" y="57" width="98" height="22" fill="rgba(0,255,65,0.08)" stroke="rgba(0,255,65,0.45)"/>
          <text x="170" y="71" font-family="monospace" font-size="7.5" fill="#D4FFE0">[RW-01] NOTPETYA</text>
        </svg>
      `
    },
    {
      id: 'japanese',
      label: 'Japanese',
      desc: 'Drifting sakura blossoms, samurai serenity & humility (謙)',
      previewHtml: `
        <svg viewBox="0 0 320 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="104" fill="#F8F3EA"/>
          <!-- Delicate ink branch -->
          <path d="M210 -2 C232 18, 258 26, 322 18" stroke="#3D322C" stroke-width="2.4" fill="none"/>
          <path d="M254 20 C268 34, 286 44, 308 42" stroke="#3D322C" stroke-width="1.5" fill="none"/>
          <!-- Sakura blossoms & drifting petals -->
          <g fill="#F1A7BC">
            <circle cx="238" cy="14" r="5"/><circle cx="245" cy="18" r="4.5"/><circle cx="274" cy="28" r="5"/>
            <ellipse cx="192" cy="28" rx="4.5" ry="2.6" transform="rotate(-24 192 28)"/>
            <ellipse cx="150" cy="48" rx="4" ry="2.2" transform="rotate(18 150 48)"/>
            <ellipse cx="222" cy="54" rx="4.5" ry="2.4" transform="rotate(-32 222 54)"/>
            <ellipse cx="288" cy="70" rx="4" ry="2.2" transform="rotate(26 288 70)"/>
          </g>
          <!-- Vermilion Hanko Seal (謙 = humility) -->
          <rect x="18" y="16" width="24" height="24" rx="2.5" fill="#A82824"/>
          <text x="30" y="33" text-anchor="middle" font-family="serif" font-size="14" font-weight="700" fill="#FFF8F0">謙</text>
          <text x="50" y="28" font-family="Georgia,serif" font-size="11.5" font-weight="600" fill="#1F1B18">Begin with a quiet mind.</text>
          <text x="50" y="40" font-family="monospace" font-size="7" fill="#6E6055">SHOSHIN · HUMILITY IN DEFENSE</text>
          <!-- Katana hairline -->
          <line x1="18" y1="51" x2="296" y2="51" stroke="#CBBAA6" stroke-width="1"/>
          <polygon points="157,48 161,51 157,54 153,51" fill="#A82824"/>
          <!-- Calm washi cards -->
          <rect x="18" y="61" width="134" height="33" rx="2" fill="#FEFBF6" stroke="#DFD4C3"/>
          <text x="26" y="75" font-family="serif" font-size="8" fill="#A82824">一</text>
          <text x="38" y="75" font-family="Georgia,serif" font-size="8.5" font-weight="600" fill="#1F1B18">DDoS Anatomy</text>
          <rect x="26" y="82" width="84" height="3" fill="#BFA992"/>
          <rect x="164" y="61" width="134" height="33" rx="2" fill="#FEFBF6" stroke="#DFD4C3"/>
          <text x="172" y="75" font-family="serif" font-size="8" fill="#A82824">二</text>
          <text x="184" y="75" font-family="Georgia,serif" font-size="8.5" font-weight="600" fill="#1F1B18">SQL Injection</text>
          <rect x="172" y="82" width="80" height="3" fill="#BFA992"/>
        </svg>
      `
    },
    {
      id: 'fun',
      label: 'Fun',
      desc: 'CoolMath skate-graffiti takeover & skating yellow mascot',
      previewHtml: `
        <svg viewBox="0 0 320 104" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="104" fill="#FFF9DB"/>
          <!-- Spraypaint drip top banner -->
          <path d="M0 0H320V16C300 22 292 10 272 18C252 26 248 12 224 18C194 25 186 12 154 17C120 22 108 11 76 19C46 26 30 12 0 18Z" fill="#FF3B9A"/>
          <!-- Graffiti sticker -->
          <g transform="rotate(-4 86 44)">
            <rect x="14" y="25" width="150" height="32" rx="7" fill="#FFE135" stroke="#141414" stroke-width="2.5"/>
            <text x="24" y="45" font-family="Impact,sans-serif" font-size="14" fill="#141414" letter-spacing="0.5">HACK LABZ!!</text>
          </g>
          <g transform="rotate(2 70 80)">
            <rect x="16" y="66" width="82" height="28" rx="6" fill="#00D4FF" stroke="#141414" stroke-width="2.2"/>
            <text x="25" y="84" font-family="Impact,sans-serif" font-size="10" fill="#141414">PLAY DDOS!</text>
          </g>
          <g transform="rotate(-2 152 80)">
            <rect x="108" y="66" width="82" height="28" rx="6" fill="#7CFF3A" stroke="#141414" stroke-width="2.2"/>
            <text x="116" y="84" font-family="Impact,sans-serif" font-size="10" fill="#141414">BOSS CASES</text>
          </g>
          <!-- Mini yellow skater mascot with tongue sticking out! -->
          <g transform="translate(202, 10) scale(0.58)">
            <g transform="rotate(-7 96 122)">
              <circle cx="62" cy="134" r="10.5" fill="#FF3B9A" stroke="#141414" stroke-width="3.4"/>
              <circle cx="132" cy="134" r="10.5" fill="#00D4FF" stroke="#141414" stroke-width="3.4"/>
              <path d="M36 112C42 120 48 122 60 122H134C146 122 153 119 160 110C163 106 157 101 152 105C147 110 142 112 134 112H60C52 112 47 110 43 106C39 102 32 107 36 112Z" fill="#7CFF3A" stroke="#141414" stroke-width="3.6"/>
            </g>
            <g transform="rotate(-4 95 58)">
              <path d="M56 38C60 16 118 12 128 34L56 38Z" fill="#FF3B9A" stroke="#141414" stroke-width="3.6"/>
              <circle cx="95" cy="62" r="37" fill="#FFE135" stroke="#141414" stroke-width="4"/>
              <circle cx="82" cy="54" r="9.5" fill="#FFFFFF" stroke="#141414" stroke-width="3"/>
              <circle cx="85" cy="55" r="4.5" fill="#141414"/>
              <circle cx="109" cy="53" r="8" fill="#FFFFFF" stroke="#141414" stroke-width="3"/>
              <circle cx="111" cy="54" r="3.8" fill="#141414"/>
              <path d="M74 69C84 82 109 81 118 67C106 72 86 73 74 69Z" fill="#141414"/>
              <path d="M98 73C104 73 114 77 115 88C116 95 107 99 101 94C96 90 94 82 95 74Z" fill="#FF4D8D" stroke="#141414" stroke-width="3.2"/>
            </g>
          </g>
        </svg>
      `
    }
  ];

  let currentTheme = 'dark';
  let currentLayout = 'classic';
  let canvasPatched = false;
  let drawerMounted = false;

  // --------------------------------------------------------------------------
  // Canvas 2D Color Adapter (all 5 layouts × Light & Dark modes)
  // --------------------------------------------------------------------------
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

  const EDITORIAL_DARK_CANVAS_MAP = {
    '#0f172a': '#191b1f',
    '#1e1b2e': '#271a1e',
    '#1e293b': '#22252c',
    '#064e3b': '#132a1e',
    '#38bdf8': '#60a5fa',
    '#f43f5e': '#f87171',
    '#fb7185': '#f87171',
    '#10b981': '#4ade80',
    '#34d399': '#4ade80'
  };

  const MATRIX_DARK_CANVAS_MAP = {
    '#0f172a': '#041208',
    '#1e1b2e': '#1f0810',
    '#1e293b': '#071c0d',
    '#064e3b': '#062614',
    '#e2e8f0': '#d4ffe0',
    '#cbd5e1': '#86efac',
    '#94a3b8': '#4ade80',
    '#7dd3fc': '#00ff41',
    '#38bdf8': '#00ff41',
    '#f59e0b': '#facc15',
    '#fbbf24': '#facc15',
    '#fcd34d': '#fde047',
    '#f43f5e': '#ff4d6d',
    '#fb7185': '#ff4d6d',
    '#fda4af': '#ff8fa3',
    '#10b981': '#00ff88',
    '#34d399': '#00ff88',
    '#6ee7b7': '#4dffaa',
    '#475569': '#22c55e',
    '#334155': '#166534',
    '#64748b': '#22c55e'
  };

  const MATRIX_LIGHT_CANVAS_MAP = {
    '#0f172a': '#fafffb',
    '#1e1b2e': '#fff1f2',
    '#1e293b': '#e6f4ea',
    '#064e3b': '#dcfce7',
    '#e2e8f0': '#052e16',
    '#cbd5e1': '#14532d',
    '#94a3b8': '#166534',
    '#7dd3fc': '#0f7635',
    '#38bdf8': '#0f7635',
    '#f59e0b': '#a16207',
    '#fbbf24': '#a16207',
    '#fcd34d': '#a16207',
    '#f43f5e': '#be123c',
    '#fb7185': '#be123c',
    '#fda4af': '#be123c',
    '#10b981': '#047857',
    '#34d399': '#047857',
    '#6ee7b7': '#047857',
    '#475569': '#15803d',
    '#334155': '#86efac',
    '#64748b': '#15803d'
  };

  const JAPANESE_LIGHT_CANVAS_MAP = {
    '#0f172a': '#fefbf6',
    '#1e1b2e': '#faeae9',
    '#1e293b': '#f2eade',
    '#064e3b': '#ebf6f0',
    '#e2e8f0': '#1f1b18',
    '#cbd5e1': '#433a33',
    '#94a3b8': '#6e6055',
    '#7dd3fc': '#284b73',
    '#38bdf8': '#284b73',
    '#f59e0b': '#9c6318',
    '#fbbf24': '#9c6318',
    '#fcd34d': '#9c6318',
    '#f43f5e': '#a82824',
    '#fb7185': '#a82824',
    '#fda4af': '#a82824',
    '#10b981': '#2c684b',
    '#34d399': '#2c684b',
    '#6ee7b7': '#2c684b',
    '#475569': '#7d6e60',
    '#334155': '#c7b8a5',
    '#64748b': '#7d6e60'
  };

  const JAPANESE_DARK_CANVAS_MAP = {
    '#0f172a': '#1b1e28',
    '#1e1b2e': '#2c1c20',
    '#1e293b': '#242834',
    '#064e3b': '#172b22',
    '#e2e8f0': '#f2ece4',
    '#cbd5e1': '#cdc4b8',
    '#94a3b8': '#9b9286',
    '#7dd3fc': '#85b2e0',
    '#38bdf8': '#85b2e0',
    '#f59e0b': '#e0ae5d',
    '#fbbf24': '#e0ae5d',
    '#f43f5e': '#ec706b',
    '#fb7185': '#ec706b',
    '#10b981': '#71c497',
    '#34d399': '#71c497'
  };

  const FUN_LIGHT_CANVAS_MAP = {
    '#0f172a': '#ffffff',
    '#1e1b2e': '#ffe4f1',
    '#1e293b': '#fff3bf',
    '#064e3b': '#dcfce7',
    '#e2e8f0': '#141414',
    '#cbd5e1': '#27272a',
    '#94a3b8': '#3f3f46',
    '#7dd3fc': '#0284c7',
    '#38bdf8': '#0284c7',
    '#f59e0b': '#ea580c',
    '#fbbf24': '#ea580c',
    '#fcd34d': '#c2410c',
    '#f43f5e': '#db2777',
    '#fb7185': '#db2777',
    '#fda4af': '#db2777',
    '#10b981': '#15803d',
    '#34d399': '#15803d',
    '#6ee7b7': '#15803d',
    '#475569': '#3f3f46',
    '#334155': '#71717a',
    '#64748b': '#3f3f46'
  };

  const FUN_DARK_CANVAS_MAP = {
    '#0f172a': '#1e2133',
    '#1e1b2e': '#33192b',
    '#1e293b': '#272b42',
    '#064e3b': '#152e1d',
    '#e2e8f0': '#fffdf0',
    '#cbd5e1': '#e2e8f0',
    '#94a3b8': '#cbd5e1',
    '#38bdf8': '#00e5ff',
    '#7dd3fc': '#00e5ff',
    '#f59e0b': '#ffe135',
    '#fbbf24': '#ffe135',
    '#f43f5e': '#ff4fa3',
    '#fb7185': '#ff4fa3',
    '#10b981': '#7cff3a',
    '#34d399': '#7cff3a'
  };

  function mapCanvasColor(val, isGradient) {
    if (typeof val !== 'string') return val;
    const key = val.trim().toLowerCase();

    // Classic Dark Mode preserves the original Cyber Lab canvas palette verbatim
    if (currentLayout === 'classic' && currentTheme === 'dark') {
      return val;
    }

    let palette = null;
    if (currentLayout === 'matrix') {
      palette = currentTheme === 'dark' ? MATRIX_DARK_CANVAS_MAP : MATRIX_LIGHT_CANVAS_MAP;
    } else if (currentLayout === 'japanese') {
      palette = currentTheme === 'dark' ? JAPANESE_DARK_CANVAS_MAP : JAPANESE_LIGHT_CANVAS_MAP;
    } else if (currentLayout === 'fun') {
      palette = currentTheme === 'dark' ? FUN_DARK_CANVAS_MAP : FUN_LIGHT_CANVAS_MAP;
    } else if (currentTheme === 'light') {
      palette = LIGHT_CANVAS_MAP;
    } else {
      palette = EDITORIAL_DARK_CANVAS_MAP;
    }

    if (palette && palette[key]) {
      if (currentLayout === 'editorial' && currentTheme === 'light') {
        if (key === '#1e293b') return '#f3f0e8';
        if (key === '#38bdf8' || key === '#7dd3fc') return '#1d4ed8';
      }
      return palette[key];
    }

    if (key.startsWith('rgba(')) {
      if (key.includes('7, 11, 20')) {
        if (currentTheme === 'dark') {
          if (currentLayout === 'matrix') return 'rgba(2, 11, 5, 0)';
          if (currentLayout === 'japanese') return 'rgba(20, 23, 31, 0)';
          if (currentLayout === 'fun') return 'rgba(22, 24, 36, 0)';
          return 'rgba(17, 19, 23, 0)';
        }
        if (currentLayout === 'matrix') return 'rgba(244, 251, 246, 0)';
        if (currentLayout === 'japanese') return 'rgba(253, 250, 244, 0)';
        if (currentLayout === 'fun') return 'rgba(255, 254, 245, 0)';
        return currentLayout === 'editorial' ? 'rgba(252, 251, 248, 0)' : 'rgba(250, 252, 255, 0)';
      }

      if (currentLayout === 'matrix' && currentTheme === 'dark') {
        const a = isGradient ? ', 0.14)' : ', 0.45)';
        if (key.includes('56, 189, 248')) return key.replace('56, 189, 248', '0, 255, 65').replace(/,\s*0\.(1\d|2\d)\)/, a);
        if (key.includes('244, 63, 94')) return key.replace('244, 63, 94', '255, 77, 109').replace(/,\s*0\.(1\d|2\d)\)/, a);
        if (key.includes('245, 158, 11')) return key.replace('245, 158, 11', '250, 204, 21').replace(/,\s*0\.(1\d|2\d)\)/, a);
        if (key.includes('16, 185, 129')) return key.replace('16, 185, 129', '0, 255, 136').replace(/,\s*0\.(1\d|2\d)\)/, a);
        if (key.includes('148, 163, 184') || key.includes('100, 116, 139')) return 'rgba(0, 255, 65, 0.34)';
      }

      if (currentTheme === 'light') {
        const alpha = isGradient ? ', 0.08)' : ', 0.36)';
        const blueRgb =
          currentLayout === 'matrix' ? '15, 118, 53' :
          currentLayout === 'japanese' ? '40, 75, 115' :
          currentLayout === 'fun' ? '2, 132, 199' :
          currentLayout === 'editorial' ? '29, 78, 216' : '3, 105, 161';
        const redRgb =
          currentLayout === 'japanese' ? '168, 40, 36' :
          currentLayout === 'fun' ? '219, 39, 119' : '190, 18, 60';
        if (key.includes('56, 189, 248')) return key.replace('56, 189, 248', blueRgb).replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('244, 63, 94')) return key.replace('244, 63, 94', redRgb).replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('245, 158, 11')) return key.replace('245, 158, 11', '180, 83, 9').replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('16, 185, 129')) return key.replace('16, 185, 129', '21, 128, 61').replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('148, 163, 184') || key.includes('100, 116, 139')) return 'rgba(100, 116, 139, 0.42)';
      }
    }

    return val;
  }

  function patchCanvasForTheme() {
    if (canvasPatched || typeof window.CanvasRenderingContext2D === 'undefined') return;
    canvasPatched = true;
    try {
      const proto = window.CanvasRenderingContext2D.prototype;
      const fillDesc = Object.getOwnPropertyDescriptor(proto, 'fillStyle');
      const strokeDesc = Object.getOwnPropertyDescriptor(proto, 'strokeStyle');
      const blurDesc = Object.getOwnPropertyDescriptor(proto, 'shadowBlur');

      if (fillDesc && fillDesc.set && fillDesc.get) {
        Object.defineProperty(proto, 'fillStyle', {
          configurable: true,
          get() { return fillDesc.get.call(this); },
          set(v) {
            if (this && this.canvas && this.canvas.id === 'hdht-ambient-canvas') {
              fillDesc.set.call(this, v);
              return;
            }
            fillDesc.set.call(this, mapCanvasColor(v, false));
          }
        });
      }
      if (strokeDesc && strokeDesc.set && strokeDesc.get) {
        Object.defineProperty(proto, 'strokeStyle', {
          configurable: true,
          get() { return strokeDesc.get.call(this); },
          set(v) {
            if (this && this.canvas && this.canvas.id === 'hdht-ambient-canvas') {
              strokeDesc.set.call(this, v);
              return;
            }
            strokeDesc.set.call(this, mapCanvasColor(v, false));
          }
        });
      }
      if (blurDesc && blurDesc.set && blurDesc.get) {
        Object.defineProperty(proto, 'shadowBlur', {
          configurable: true,
          get() { return blurDesc.get.call(this); },
          set(v) {
            if (this && this.canvas && this.canvas.id === 'hdht-ambient-canvas') {
              blurDesc.set.call(this, v);
              return;
            }
            const keepGlow = (currentLayout === 'classic' || currentLayout === 'matrix') && currentTheme === 'dark';
            blurDesc.set.call(this, keepGlow ? v : 0);
          }
        });
      }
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

  // --------------------------------------------------------------------------
  // Ambient Animated Background Engine (Matrix Rain, Sakura Petals, Fun Doodles)
  // --------------------------------------------------------------------------
  const AmbientEngine = (function () {
    let canvas = null;
    let ctx = null;
    let rafId = null;
    let width = 0;
    let height = 0;
    let lastMatrixTick = 0;
    let matrixCols = [];
    let petals = [];
    let doodles = [];

    const MATRIX_CHARS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF$#@%*<>';

    function prefersReducedMotion() {
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function ensureCanvas() {
      if (canvas || typeof document === 'undefined' || !document.body) return canvas;
      canvas = document.createElement('canvas');
      canvas.id = 'hdht-ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(canvas, document.body.firstChild);
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
      return canvas;
    }

    function seedMatrix() {
      const fontSize = 15;
      const count = Math.ceil(width / fontSize) + 2;
      const maxRows = Math.max(20, Math.ceil(height / fontSize));
      matrixCols = [];
      for (let i = 0; i < count; i++) {
        matrixCols.push({
          y: Math.floor(Math.random() * maxRows),
          speed: 0.65 + Math.random() * 0.95
        });
      }
      if (ctx) {
        ctx.fillStyle = currentTheme === 'dark' ? '#020804' : '#edf7f0';
        ctx.fillRect(0, 0, width, height);
      }
    }

    function seedPetals() {
      petals = [];
      const count = Math.min(44, Math.max(22, Math.floor((width * height) / 36000)));
      for (let i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 5 + Math.random() * 7.5,
          vx: 0.45 + Math.random() * 0.85,
          vy: 0.45 + Math.random() * 0.75,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.025,
          flutter: Math.random() * Math.PI * 2,
          flutterSpeed: 0.02 + Math.random() * 0.025,
          tone: i % 3
        });
      }
    }

    function seedDoodles() {
      doodles = [];
      const count = 24;
      const shapes = ['star', 'bolt', 'ring', 'zig'];
      for (let i = 0; i < count; i++) {
        doodles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 10 + Math.random() * 14,
          shape: shapes[i % shapes.length],
          colorIdx: i % 5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.012,
          rot: (Math.random() - 0.5) * 0.8
        });
      }
    }

    function resize() {
      if (!canvas) return;
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      canvas.width = width;
      canvas.height = height;
      if (currentLayout === 'matrix') seedMatrix();
      if (currentLayout === 'japanese') seedPetals();
      if (currentLayout === 'fun') seedDoodles();
    }

    function drawMatrixStep(now) {
      if (!ctx) return;
      if (now - lastMatrixTick < 48) return;
      lastMatrixTick = now;

      const isDark = currentTheme === 'dark';
      ctx.fillStyle = isDark ? 'rgba(2, 8, 4, 0.09)' : 'rgba(237, 247, 240, 0.14)';
      ctx.fillRect(0, 0, width, height);

      const fontSize = 15;
      ctx.font = `600 ${fontSize}px "Share Tech Mono", "JetBrains Mono", monospace`;

      for (let i = 0; i < matrixCols.length; i++) {
        const col = matrixCols[i];
        const x = i * fontSize;
        const yPx = col.y * fontSize;
        const ch = MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length));

        if (yPx >= 0 && yPx < height + fontSize) {
          // Trailing glyph slightly behind head
          ctx.fillStyle = isDark ? 'rgba(0, 255, 65, 0.72)' : 'rgba(21, 128, 61, 0.42)';
          ctx.fillText(MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length)), x, yPx - fontSize);

          // Bright leading head character
          ctx.fillStyle = isDark ? '#d4ffe0' : '#064e3b';
          ctx.fillText(ch, x, yPx);
        }

        col.y += col.speed;
        if (col.y * fontSize > height + 40 && Math.random() > 0.965) {
          col.y = Math.floor(Math.random() * -18);
          col.speed = 0.65 + Math.random() * 0.95;
        }
      }
    }

    function drawSakuraFrame(now) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = currentTheme === 'dark';
      const colors = isDark
        ? ['rgba(244, 180, 198, 0.48)', 'rgba(232, 138, 166, 0.42)', 'rgba(252, 224, 232, 0.36)']
        : ['rgba(236, 154, 178, 0.56)', 'rgba(244, 182, 199, 0.62)', 'rgba(222, 126, 155, 0.44)'];
      const wind = Math.sin(now * 0.00055) * 0.45;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += p.vx + wind;
        p.y += p.vy + Math.cos(p.flutter) * 0.18;
        p.angle += p.spin;
        p.flutter += p.flutterSpeed;

        if (p.x > width + 24) p.x = -24;
        if (p.x < -24) p.x = width + 24;
        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.flutter)));
        ctx.fillStyle = colors[p.tone];
        // Delicate notched cherry blossom petal silhouette
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.6);
        ctx.bezierCurveTo(-s * 0.85, s * 0.15, -s * 0.75, -s * 0.75, -s * 0.18, -s * 0.55);
        ctx.lineTo(0, -s * 0.25);
        ctx.lineTo(s * 0.18, -s * 0.55);
        ctx.bezierCurveTo(s * 0.75, -s * 0.75, s * 0.85, s * 0.15, 0, s * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    function drawFunFrame(now) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = currentTheme === 'dark';
      const palette = isDark
        ? ['rgba(255,225,53,0.16)', 'rgba(255,79,163,0.16)', 'rgba(0,229,255,0.16)', 'rgba(124,255,58,0.16)', 'rgba(255,123,41,0.16)']
        : ['rgba(255,59,154,0.15)', 'rgba(0,180,216,0.16)', 'rgba(255,107,43,0.15)', 'rgba(22,163,74,0.15)', 'rgba(234,179,8,0.20)'];

      for (let i = 0; i < doodles.length; i++) {
        const d = doodles[i];
        const bobY = Math.sin(now * 0.0012 + d.phase) * 8;
        ctx.save();
        ctx.translate(d.x, d.y + bobY);
        ctx.rotate(d.rot + Math.sin(now * 0.0008 + d.phase) * 0.15);
        ctx.strokeStyle = palette[d.colorIdx];
        ctx.fillStyle = palette[d.colorIdx];
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const s = d.size;

        if (d.shape === 'star') {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.3, -s * 0.3);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.3, s * 0.3);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.3, s * 0.3);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.3, -s * 0.3);
          ctx.closePath();
          ctx.fill();
        } else if (d.shape === 'bolt') {
          ctx.beginPath();
          ctx.moveTo(s * 0.2, -s);
          ctx.lineTo(-s * 0.45, s * 0.08);
          ctx.lineTo(0, s * 0.08);
          ctx.lineTo(-s * 0.2, s);
          ctx.lineTo(s * 0.45, -s * 0.08);
          ctx.lineTo(0, -s * 0.08);
          ctx.closePath();
          ctx.fill();
        } else if (d.shape === 'ring') {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-s, -s * 0.3);
          ctx.lineTo(-s * 0.3, s * 0.3);
          ctx.lineTo(s * 0.3, -s * 0.3);
          ctx.lineTo(s, s * 0.3);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function loop(now) {
      if (currentLayout === 'matrix') {
        drawMatrixStep(now);
      } else if (currentLayout === 'japanese') {
        drawSakuraFrame(now);
      } else if (currentLayout === 'fun') {
        drawFunFrame(now);
      } else {
        stop();
        return;
      }
      rafId = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx) ctx.clearRect(0, 0, width, height);
    }

    function sync() {
      if (typeof document === 'undefined' || !document.body) return;
      if (currentLayout !== 'matrix' && currentLayout !== 'japanese' && currentLayout !== 'fun') {
        stop();
        return;
      }
      ensureCanvas();
      stop();
      if (currentLayout === 'matrix') {
        seedMatrix();
        // Pre-fill a few steps so the rain is immediately visible upon switching
        for (let k = 0; k < 24; k++) {
          lastMatrixTick = 0;
          drawMatrixStep(k * 60 + 100);
        }
      } else if (currentLayout === 'japanese') {
        seedPetals();
        drawSakuraFrame(0);
      } else if (currentLayout === 'fun') {
        seedDoodles();
        drawFunFrame(0);
      }
      if (!prefersReducedMotion()) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    return { sync, stop };
  })();

  const LAYOUT_FONT_URLS = {
    classic: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
    editorial: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&display=swap',
    matrix: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Share+Tech+Mono&display=swap',
    japanese: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Shippori+Mincho:wght@500;600;700&display=swap',
    fun: 'https://fonts.googleapis.com/css2?family=Bungee&family=Fredoka:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap'
  };
  let fontPreconnected = false;

  function ensureLayoutFonts(layout) {
    if (typeof document === 'undefined' || !document.head) return;
    const url = LAYOUT_FONT_URLS[layout];
    if (!url) return;
    const id = `hdht-fonts-${layout}`;
    if (document.getElementById(id)) return;
    if (!fontPreconnected) {
      fontPreconnected = true;
      ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'].forEach((href, idx) => {
        const pc = document.createElement('link');
        pc.rel = 'preconnect';
        pc.href = href;
        if (idx === 1) pc.crossOrigin = 'anonymous';
        document.head.appendChild(pc);
      });
    }
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = url;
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

  function readSavedLayout() {
    try {
      const saved = window.localStorage.getItem(LAYOUT_KEY);
      if (VALID_LAYOUTS.includes(saved)) return saved;
    } catch (_) {}
    return 'classic';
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
    document.querySelectorAll('[data-drawer-theme]').forEach((btn) => {
      const match = btn.getAttribute('data-drawer-theme') === currentTheme;
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function updateLayoutMenus() {
    const meta = LAYOUT_META.find((l) => l.id === currentLayout) || LAYOUT_META[0];
    document.querySelectorAll('[data-hdht-layout-label]').forEach((el) => {
      el.textContent = meta.label;
    });
    document.querySelectorAll('[data-layout-choice]').forEach((opt) => {
      const isSelected = opt.getAttribute('data-layout-choice') === currentLayout;
      opt.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });
  }

  function triggerCanvasRepaint() {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try { window.dispatchEvent(new Event('resize')); } catch (_) {}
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
    AmbientEngine.sync();
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('hdht-theme-change', { detail: { theme: currentTheme, layout: currentLayout } }));
      } catch (_) {}
    }
    triggerCanvasRepaint();
  }

  function applyLayout(layout, persist) {
    currentLayout = VALID_LAYOUTS.includes(layout) ? layout : 'classic';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-layout', currentLayout);
    }
    ensureLayoutFonts(currentLayout);
    if (persist) {
      try { window.localStorage.setItem(LAYOUT_KEY, currentLayout); } catch (_) {}
    }
    updateLayoutMenus();
    AmbientEngine.sync();
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('hdht-layout-change', { detail: { layout: currentLayout, theme: currentTheme } }));
      } catch (_) {}
    }
    triggerCanvasRepaint();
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

  // --------------------------------------------------------------------------
  // Slide-Out Interface Switcher Drawer (Side View with Live Previews)
  // --------------------------------------------------------------------------
  let drawerTriggerEl = null;

  function setDrawerOpen(open) {
    const drawer = document.getElementById('hdht-layout-drawer');
    const backdrop = document.getElementById('hdht-layout-backdrop');
    if (!drawer || !backdrop) return;
    const wasOpen = drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    backdrop.classList.toggle('open', open);
    document.querySelectorAll('#hdht-layout-btn').forEach((btn) => {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (open && !wasOpen) {
      drawerTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : document.getElementById('hdht-layout-btn');
      const closeBtn = drawer.querySelector('#hdht-drawer-close');
      if (closeBtn) closeBtn.focus();
    } else if (!open && wasOpen) {
      if (drawerTriggerEl && typeof drawerTriggerEl.focus === 'function') {
        drawerTriggerEl.focus();
      }
    }
  }

  function ensureLayoutDrawer() {
    if (drawerMounted || typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('hdht-layout-drawer')) {
      drawerMounted = true;
      return;
    }
    drawerMounted = true;

    const backdrop = document.createElement('div');
    backdrop.id = 'hdht-layout-backdrop';
    backdrop.className = 'hdht-drawer-backdrop';
    backdrop.addEventListener('click', () => setDrawerOpen(false));

    const drawer = document.createElement('aside');
    drawer.id = 'hdht-layout-drawer';
    drawer.className = 'hdht-layout-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Interface Style Switcher');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.addEventListener('keydown', (e) => {
      if (drawer.classList.contains('open')) handleFocusTrap(drawer, e);
    });

    drawer.innerHTML = `
      <div class="hdht-drawer-head">
        <div>
          <h2 class="hdht-drawer-title">Interface Styles</h2>
          <p class="hdht-drawer-sub">Preview &amp; switch themes across the hub and every lab.</p>
        </div>
        <button id="hdht-drawer-close" type="button" class="hdht-drawer-close" aria-label="Close interface switcher">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="hdht-drawer-modebar">
        <span class="hdht-drawer-modebar-label">Color Mode</span>
        <div class="hdht-mode-seg" role="group" aria-label="Color mode">
          <button type="button" data-drawer-theme="light" aria-pressed="${currentTheme === 'light' ? 'true' : 'false'}">
            <i data-lucide="sun" style="width:12px;height:12px;"></i>
            <span>Light</span>
          </button>
          <button type="button" data-drawer-theme="dark" aria-pressed="${currentTheme === 'dark' ? 'true' : 'false'}">
            <i data-lucide="moon" style="width:12px;height:12px;"></i>
            <span>Dark</span>
          </button>
        </div>
      </div>
      <div class="hdht-drawer-list" role="radiogroup" aria-label="Select interface layout">
        ${LAYOUT_META.map((item) => {
          const checked = item.id === currentLayout;
          return `
            <button type="button" role="radio" class="hdht-preview-card"
                    data-layout-choice="${item.id}" aria-checked="${checked ? 'true' : 'false'}">
              <span class="hdht-preview-stage">${item.previewHtml}</span>
              <span class="hdht-preview-meta">
                <span>
                  <span class="hdht-preview-name">${item.label}</span>
                  <span class="hdht-preview-desc">${item.desc}</span>
                </span>
                <span class="hdht-preview-badge">Active</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const closeBtn = drawer.querySelector('#hdht-drawer-close');
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerOpen(false));

    drawer.querySelectorAll('[data-drawer-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        HDHTTheme.set(btn.getAttribute('data-drawer-theme'));
      });
    });

    drawer.querySelectorAll('[data-layout-choice]').forEach((card) => {
      card.addEventListener('click', () => {
        const choice = card.getAttribute('data-layout-choice');
        HDHTLayout.set(choice);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function buildLayoutTriggerElement(buttonClass, labelClass) {
    ensureLayoutDrawer();
    const wrap = document.createElement('div');
    wrap.className = 'hdht-layout-wrap';
    wrap.setAttribute('data-hdht-layout-wrap', 'true');

    const activeMeta = LAYOUT_META.find((l) => l.id === currentLayout) || LAYOUT_META[0];
    const btnCls = buttonClass || 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
    const lblCls = labelClass || 'hidden md:inline';

    wrap.innerHTML = `
      <button id="hdht-layout-btn" type="button" aria-haspopup="dialog" aria-expanded="false"
              title="Open interface style previews"
              class="${btnCls}">
        <i data-lucide="palette" class="w-3.5 h-3.5"></i>
        <span class="${lblCls}" data-hdht-layout-label>${activeMeta.label}</span>
        <i data-lucide="panel-right-open" class="w-3 h-3 opacity-75"></i>
      </button>
    `;

    const btn = wrap.querySelector('#hdht-layout-btn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      ensureLayoutDrawer();
      const drawer = document.getElementById('hdht-layout-drawer');
      setDrawerOpen(!(drawer && drawer.classList.contains('open')));
    });

    return wrap;
  }

  function injectModuleHeaderControls() {
    if (typeof document === 'undefined') return;
    if (document.body) document.body.classList.add('hdht-module');
    ensureLayoutDrawer();
    AmbientEngine.sync();

    const quizBtn = document.getElementById('btn-open-quiz');
    if (!quizBtn || !quizBtn.parentElement) return;
    const parent = quizBtn.parentElement;

    if (!document.getElementById('hdht-layout-btn')) {
      const layoutWrap = buildLayoutTriggerElement(
        'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer',
        'hidden md:inline'
      );
      parent.insertBefore(layoutWrap, quizBtn);
    }

    if (!document.getElementById('btn-theme-toggle')) {
      const btn = document.createElement('button');
      btn.id = 'btn-theme-toggle';
      btn.type = 'button';
      btn.setAttribute('data-hdht-theme-toggle', 'true');
      btn.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
      btn.addEventListener('click', () => HDHTTheme.toggle());
      parent.insertBefore(btn, quizBtn);
    }

    updateLayoutMenus();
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

  const HDHTLayout = {
    get: () => currentLayout,
    set: (layout) => applyLayout(layout, true),
    openDrawer: () => { ensureLayoutDrawer(); setDrawerOpen(true); },
    closeDrawer: () => setDrawerOpen(false),
    options: LAYOUT_META,
    mountMenu: (slotEl, options) => {
      if (!slotEl) return;
      const opts = options || {};
      slotEl.innerHTML = '';
      const wrap = buildLayoutTriggerElement(opts.buttonClass, opts.labelClass);
      slotEl.appendChild(wrap);
      updateLayoutMenus();
      AmbientEngine.sync();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  };

  // Boot layout & theme immediately when modules.js loads
  ensureThemeStylesheet();
  patchCanvasForTheme();
  applyLayout(readSavedLayout(), false);
  applyTheme(readSavedTheme(), false);

  if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      ensureLayoutDrawer();
      AmbientEngine.sync();
    });
  }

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
  window.HDHT_SKATER_SVG = FUN_SKATER_SVG;
  window.HDHTProgress = Progress;
  window.HDHTTheme = HDHTTheme;
  window.HDHTLayout = HDHTLayout;
  window.initModuleNav = initModuleNavWithControls;
  window.initSimPauseController = initSimPauseController;
})();





