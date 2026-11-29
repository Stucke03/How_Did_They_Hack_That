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
      topics: ['M.E.Doc Supply Chain', 'EternalBlue + Mimikatz', 'Ghana DC Recovery']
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
      topics: ['USB Air-Gap Jump', 'Siemens PLC Rootkit', 'SCADA Sensor Replay']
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
      topics: ['Apache Struts RCE', 'Expired SSL Cert Blindspot', 'Crisis Response']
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
      topics: ['No-MFA Legacy VPN', 'IT/OT Shutdown', 'FBI 63.7 BTC Seizure']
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
      topics: ['10-Min Help-Desk Vishing', 'Okta & ESXi Takeover', 'Refused Ransom']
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
  // Dual Interface Layout (Cyber Lab vs Field Guide) & Light / Dark Theme
  // ==========================================================================
  const THEME_KEY = 'hdht_theme_v1';
  const LAYOUT_KEY = 'hdht_layout_v1';

  const LAYOUT_META = [
    {
      id: 'classic',
      label: 'Cyber Lab',
      desc: 'Card grid & interactive lab interface'
    },
    {
      id: 'editorial',
      label: 'Field Guide',
      desc: 'Editorial syllabus & forensic dossiers'
    }
  ];

  let currentTheme = 'dark';
  let currentLayout = 'classic';
  let canvasPatched = false;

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

  function mapCanvasColor(val, isGradient) {
    if (typeof val !== 'string') return val;
    const key = val.trim().toLowerCase();

    if (currentTheme === 'light') {
      if (LIGHT_CANVAS_MAP[key]) {
        if (currentLayout === 'editorial') {
          if (key === '#1e293b') return '#f3f0e8';
          if (key === '#38bdf8' || key === '#7dd3fc') return '#1d4ed8';
        }
        return LIGHT_CANVAS_MAP[key];
      }
      if (key.startsWith('rgba(')) {
        if (key.includes('7, 11, 20')) {
          return currentLayout === 'editorial'
            ? 'rgba(252, 251, 248, 0)'
            : 'rgba(250, 252, 255, 0)';
        }
        const alpha = isGradient ? ', 0.08)' : ', 0.36)';
        const blueRgb = currentLayout === 'editorial' ? '29, 78, 216' : '3, 105, 161';
        if (key.includes('56, 189, 248')) return key.replace('56, 189, 248', blueRgb).replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('244, 63, 94')) return key.replace('244, 63, 94', '190, 18, 60').replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('245, 158, 11')) return key.replace('245, 158, 11', '180, 83, 9').replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('16, 185, 129')) return key.replace('16, 185, 129', '21, 128, 61').replace(/,\s*0\.(1\d|2\d)\)/, alpha);
        if (key.includes('148, 163, 184') || key.includes('100, 116, 139')) return 'rgba(100, 116, 139, 0.42)';
      }
      return val;
    }

    // Classic Dark Mode preserves the original Cyber Lab canvas palette verbatim
    if (currentLayout === 'classic') {
      return val;
    }

    // Editorial Dark Mode maps onto warm technical graphite
    if (EDITORIAL_DARK_CANVAS_MAP[key]) return EDITORIAL_DARK_CANVAS_MAP[key];
    if (key.startsWith('rgba(') && key.includes('7, 11, 20')) {
      return 'rgba(17, 19, 23, 0)';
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
          set(v) { fillDesc.set.call(this, mapCanvasColor(v, false)); }
        });
      }
      if (strokeDesc && strokeDesc.set && strokeDesc.get) {
        Object.defineProperty(proto, 'strokeStyle', {
          configurable: true,
          get() { return strokeDesc.get.call(this); },
          set(v) { strokeDesc.set.call(this, mapCanvasColor(v, false)); }
        });
      }
      if (blurDesc && blurDesc.set && blurDesc.get) {
        Object.defineProperty(proto, 'shadowBlur', {
          configurable: true,
          get() { return blurDesc.get.call(this); },
          set(v) {
            const keepGlow = currentLayout === 'classic' && currentTheme === 'dark';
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
    } catch (_) {
      // Ignore storage errors
    }
    return 'dark';
  }

  function readSavedLayout() {
    try {
      const saved = window.localStorage.getItem(LAYOUT_KEY);
      if (saved === 'classic' || saved === 'editorial') return saved;
    } catch (_) {
      // Ignore storage errors
    }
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
      const check = opt.querySelector('.hdht-layout-check');
      if (check) check.style.visibility = isSelected ? 'visible' : 'hidden';
    });
  }

  function triggerCanvasRepaint() {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new Event('resize'));
      } catch (_) {}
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
        window.dispatchEvent(new CustomEvent('hdht-theme-change', { detail: { theme: currentTheme, layout: currentLayout } }));
      } catch (_) {}
    }
    triggerCanvasRepaint();
  }

  function applyLayout(layout, persist) {
    currentLayout = layout === 'editorial' ? 'editorial' : 'classic';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-layout', currentLayout);
    }
    if (persist) {
      try { window.localStorage.setItem(LAYOUT_KEY, currentLayout); } catch (_) {}
    }
    updateLayoutMenus();
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('hdht-layout-change', { detail: { layout: currentLayout, theme: currentTheme } }));
      } catch (_) {}
    }
    triggerCanvasRepaint();
  }

  function buildLayoutMenuElement(buttonClass, labelClass) {
    const wrap = document.createElement('div');
    wrap.className = 'hdht-layout-wrap';
    wrap.setAttribute('data-hdht-layout-wrap', 'true');

    const activeMeta = LAYOUT_META.find((l) => l.id === currentLayout) || LAYOUT_META[0];
    const btnCls = buttonClass || 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
    const lblCls = labelClass || 'hidden md:inline';

    wrap.innerHTML = `
      <button id="hdht-layout-btn" type="button" aria-haspopup="menu" aria-expanded="false"
              title="Choose interface layout style"
              class="${btnCls}">
        <i data-lucide="layout-template" class="w-3.5 h-3.5"></i>
        <span class="${lblCls}" data-hdht-layout-label>${activeMeta.label}</span>
        <i data-lucide="chevron-down" class="w-3 h-3 opacity-75"></i>
      </button>
      <div id="hdht-layout-menu" role="menu" aria-label="Interface layout style" class="hdht-layout-menu hidden">
        <div class="hdht-layout-heading">Interface Style</div>
        ${LAYOUT_META.map((item) => {
          const checked = item.id === currentLayout;
          return `
            <button type="button" role="menuitemradio" class="hdht-layout-opt"
                    data-layout-choice="${item.id}" aria-checked="${checked ? 'true' : 'false'}">
              <div>
                <span class="hdht-layout-opt-title">${item.label}</span>
                <span class="hdht-layout-opt-desc">${item.desc}</span>
              </div>
              <span class="hdht-layout-check" style="visibility:${checked ? 'visible' : 'hidden'};">Active</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const btn = wrap.querySelector('#hdht-layout-btn');
    const menu = wrap.querySelector('#hdht-layout-menu');

    function setOpen(open) {
      menu.classList.toggle('hidden', !open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(menu.classList.contains('hidden'));
    });

    wrap.querySelectorAll('[data-layout-choice]').forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const choice = opt.getAttribute('data-layout-choice');
        HDHTLayout.set(choice);
        setOpen(false);
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });

    return wrap;
  }

  function injectModuleHeaderControls() {
    if (typeof document === 'undefined') return;
    if (document.body) document.body.classList.add('hdht-module');
    const quizBtn = document.getElementById('btn-open-quiz');
    if (!quizBtn || !quizBtn.parentElement) return;
    const parent = quizBtn.parentElement;

    if (!document.getElementById('hdht-layout-btn')) {
      const layoutWrap = buildLayoutMenuElement(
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
    options: LAYOUT_META,
    mountMenu: (slotEl, options) => {
      if (!slotEl) return;
      const opts = options || {};
      slotEl.innerHTML = '';
      const wrap = buildLayoutMenuElement(opts.buttonClass, opts.labelClass);
      slotEl.appendChild(wrap);
      updateLayoutMenus();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    }
  };

  // Boot layout & theme immediately when modules.js loads (avoids flash of unstyled mode)
  ensureThemeStylesheet();
  patchCanvasForTheme();
  applyLayout(readSavedLayout(), false);
  applyTheme(readSavedTheme(), false);

  const origInitModuleNav = initModuleNav;
  function initModuleNavWithControls(currentModuleId, rootPrefix) {
    origInitModuleNav(currentModuleId, rootPrefix);
    injectModuleHeaderControls();
  }

  window.HDHT_MODULES = MODULES;
  window.HDHTProgress = Progress;
  window.HDHTTheme = HDHTTheme;
  window.HDHTLayout = HDHTLayout;
  window.initModuleNav = initModuleNavWithControls;
  window.initSimPauseController = initSimPauseController;
})();


