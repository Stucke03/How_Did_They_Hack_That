import type { LessonMeta } from '../schema/lesson.schema';
import { handleFocusTrap } from './a11y';
import { refreshIcons } from './icons';
import { ProgressStore } from './progress';
import { bindThemeToggle } from './theme';

/**
 * Mount the module switcher dropdown, Light/Dark toggle, optional Forensic Sources
 * modal (for real-world incidents), and footer issue link.
 */
export function initModuleNav(options: {
  current: LessonMeta;
  allModules: LessonMeta[];
  rootPrefix: string;
}): void {
  const { current, allModules, rootPrefix } = options;
  const slot = document.getElementById('module-nav-slot');
  if (!slot) return;

  const progress = ProgressStore.getAll();
  const groups: Array<{ key: 'fundamentals' | 'incidents'; label: string }> = [
    { key: 'fundamentals', label: 'Attack Fundamentals' },
    { key: 'incidents', label: 'Real-World Incidents' },
  ];

  const renderGroupHtml = (group: { key: 'fundamentals' | 'incidents'; label: string }) => {
    const items = allModules.filter((m) => m.section === group.key);
    if (items.length === 0) return '';
    return `
      <div class="px-3 pt-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-500">${group.label}</div>
      ${items
        .map((m) => {
          const isCurrent = m.id === current.id;
          const p = progress[m.id];
          const done = Boolean(p?.completed);
          return `
            <a href="${rootPrefix}${m.path}"
               class="flex items-center gap-2.5 px-3 py-2 text-xs transition ${
                 isCurrent
                   ? 'bg-sky-500/15 text-sky-200'
                   : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
               }">
              <span class="font-mono text-[10px] w-9 shrink-0 ${
                isCurrent ? 'text-sky-400 font-semibold' : 'text-slate-500'
              }">${m.number}</span>
              <div class="min-w-0 flex-1">
                <div class="font-medium truncate">${m.title}</div>
                <div class="text-[10px] text-slate-400 truncate">${
                  m.year ? `${m.year} · ${m.impact}` : `${m.category} · ${m.cia}`
                }</div>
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
        })
        .join('')}
    `;
  };

  slot.innerHTML = `
    <div class="flex items-center gap-1.5">
      <a href="${rootPrefix}index.html"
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
            <a href="${rootPrefix}index.html" class="text-[11px] text-sky-400 hover:text-sky-300 font-medium">View Hub →</a>
          </div>
          <div class="py-1 max-h-[70vh] overflow-y-auto">
            ${groups.map(renderGroupHtml).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  const btn = document.getElementById('hdht-switcher-btn');
  const menu = document.getElementById('hdht-switcher-menu');
  const wrap = document.getElementById('hdht-switcher-wrap');

  function setOpen(open: boolean): void {
    menu?.classList.toggle('hidden', !open);
    btn?.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(Boolean(menu?.classList.contains('hidden')));
  });
  document.addEventListener('click', (e) => {
    if (wrap && e.target instanceof Node && !wrap.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  // Theme toggle button in header
  const quizBtn = document.getElementById('btn-open-quiz');
  if (quizBtn?.parentElement && !document.getElementById('btn-theme-toggle')) {
    const themeBtn = document.createElement('button');
    themeBtn.id = 'btn-theme-toggle';
    themeBtn.type = 'button';
    themeBtn.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer';
    quizBtn.parentElement.insertBefore(themeBtn, quizBtn);
    bindThemeToggle(themeBtn);
  }

  // Real-world incident Sources modal
  if (current.sources && current.sources.length > 0 && quizBtn?.parentElement && !document.getElementById('btn-open-sources')) {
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
            <div class="hdht-sources-kicker">${current.number} · PUBLIC FORENSIC SOURCES</div>
            <h2 id="hdht-sources-title" class="hdht-sources-title">${current.title} — Sources &amp; Further Reading</h2>
          </div>
          <button id="hdht-sources-close" type="button" class="hdht-drawer-close" aria-label="Close sources">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="hdht-sources-body">
          <p class="hdht-sources-intro">
            This educational walkthrough synthesizes publicly available advisories, filings, and investigative reporting. All in-lab packets, logs, and telemetry are synthetic.
          </p>
          <ul class="hdht-sources-list">
            ${current.sources
              .map(
                (s) => `
              <li class="hdht-source-item">
                <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="hdht-source-link">
                  <span class="hdht-source-org">${s.org}</span>
                  <span class="hdht-source-name">${s.title} ↗</span>
                  <span class="hdht-source-note">${s.note}</span>
                </a>
              </li>
            `,
              )
              .join('')}
          </ul>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeSources = () => {
      modal.classList.add('hidden');
      srcBtn.focus();
    };
    const openSources = () => {
      modal.classList.remove('hidden');
      modal.querySelector<HTMLElement>('#hdht-sources-close')?.focus();
    };

    srcBtn.addEventListener('click', openSources);
    modal.querySelector('#hdht-sources-close')?.addEventListener('click', closeSources);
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

  refreshIcons();
}
