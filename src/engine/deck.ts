import type { AccentColor, LessonDefinition, LessonMeta } from '../schema/lesson.schema';
import { ensureSkipLink } from './a11y';
import { CanvasStage } from './canvas';
import { refreshIcons } from './icons';
import { initModuleNav } from './nav';
import { initPauseController } from './pause';
import { parseStepHash, ProgressStore } from './progress';
import { initQuizModal } from './quiz';
import { initTheme } from './theme';

const ACCENT_ICON_BOX: Record<AccentColor, string> = {
  sky: 'bg-sky-500/15 border-sky-400/30 text-sky-400',
  amber: 'bg-amber-500/15 border-amber-400/30 text-amber-400',
  rose: 'bg-rose-500/15 border-rose-400/30 text-rose-400',
  emerald: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400',
};

const ACCENT_BADGE: Record<AccentColor, string> = {
  sky: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
};

const ACCENT_NEXT_BTN: Record<AccentColor, string> = {
  sky: 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-500/20',
  amber: 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20',
  rose: 'bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-rose-500/20',
  emerald: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20',
};

const ACCENT_DOT_ACTIVE: Record<AccentColor, string> = {
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  emerald: 'bg-emerald-400',
};

const ACCENT_BULLET: Record<AccentColor, string> = {
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  emerald: 'bg-emerald-400',
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);
}

/** Format inline backticks (e.g. `` `UNION SELECT` ``) into styled `<code>` spans. */
function formatInlineCode(text: string): string {
  return escapeHtml(text).replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-slate-800/90 text-sky-300 font-mono text-[11px]">$1</code>',
  );
}

/**
 * Mount and run a complete interactive lesson from its typed `LessonDefinition`.
 */
export function mountLesson<TState>(options: {
  lesson: LessonDefinition<TState>;
  allModules: LessonMeta[];
  rootPrefix: string;
}): void {
  const { lesson, allModules, rootPrefix } = options;
  const { meta, slides } = lesson;

  initTheme();
  document.title = `${meta.title} — How Did They Hack That?`;
  document.body.className = 'hdht-module bg-obsidian text-slate-100 antialiased min-h-screen flex flex-col bg-cyber-grid';

  const badgeLabel = lesson.headerBadge ?? (meta.section === 'incidents' ? 'CASE STUDY' : 'INTERACTIVE LAB');
  const accent = meta.accent;

  document.body.innerHTML = `
    <div id="top-progress" class="fixed top-0 left-0 right-0 h-1 bg-slate-900 z-50">
      <div id="top-progress-bar" class="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400 transition-all duration-500" style="width: ${Math.round(100 / slides.length)}%;"></div>
    </div>

    <header class="sticky top-0 z-30 border-b border-slate-800/80 bg-obsidian/90 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div id="module-nav-slot" class="shrink-0"></div>
          <div class="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${ACCENT_ICON_BOX[accent]}">
            <i data-lucide="${meta.icon}" class="w-4 h-4"></i>
          </div>
          <div class="truncate">
            <div class="flex items-center gap-2">
              <h1 class="text-sm sm:text-base font-semibold tracking-tight text-slate-100 truncate">${escapeHtml(meta.title)}</h1>
              <span class="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border ${ACCENT_BADGE[accent]}">${escapeHtml(badgeLabel)}</span>
            </div>
          </div>
        </div>

        <nav id="desktop-step-dots" class="hidden md:flex items-center gap-1.5" aria-label="Slide progress"></nav>

        <div class="flex items-center gap-2 shrink-0">
          <button id="btn-open-quiz" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition cursor-pointer">
            <i data-lucide="graduation-cap" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span class="hidden sm:inline">Quiz</span>
          </button>
          <button id="btn-reset-slide" type="button" title="Reset current simulation" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition cursor-pointer">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5 text-slate-300"></i>
            <span class="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>

    <main id="main-content" tabindex="-1" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch flex-1">
        <!-- Left: Live Interactive Visualization -->
        <section class="lg:col-span-7 flex flex-col bg-panel/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
          <div class="px-4 py-2.5 border-b border-slate-800/90 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span id="stage-status-dot" class="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
              <span id="stage-status-text" class="text-xs font-mono uppercase tracking-wider text-slate-300">${escapeHtml(lesson.stageLabel)}</span>
            </div>
            <div class="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
              ${lesson.legend
                .map(
                  (item) =>
                    `<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full ${item.dotClass}"></span>${escapeHtml(item.label)}</span>`,
                )
                .join('')}
            </div>
          </div>

          <div id="canvas-wrapper" class="relative w-full h-[320px] sm:h-[360px] lg:h-[390px] bg-[#070B14] select-none overflow-hidden">
            <canvas id="sim-canvas" class="w-full h-full block"></canvas>
            <div class="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span id="canvas-phase-pill" class="px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-slate-900/85 border border-slate-700/80 text-sky-300 backdrop-blur-sm"></span>
            </div>
            <div id="canvas-toast" class="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 transition-opacity duration-300"></div>
          </div>

          <div id="telemetry-grid" class="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-800/90 bg-slate-950/60 divide-x divide-y sm:divide-y-0 divide-slate-800/80"></div>

          <div class="px-4 py-3 border-t border-slate-800/90 bg-slate-900/60">
            <div class="flex items-center gap-2 mb-2">
              <i data-lucide="sliders" class="w-3.5 h-3.5 text-sky-400"></i>
              <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Interactive Lab Controls</span>
            </div>
            <div id="slide-controls" class="flex flex-wrap items-center gap-2.5"></div>
          </div>
        </section>

        <!-- Right: Guided Slide Narrative & Inspector -->
        <section class="lg:col-span-5 flex flex-col bg-panel/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
          <div class="flex-1 p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span id="slide-badge" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium border"></span>
              <span id="slide-category" class="text-xs font-mono text-slate-400"></span>
            </div>

            <div>
              <h2 id="slide-title" class="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug"></h2>
              <p id="slide-summary" class="mt-2.5 text-sm leading-relaxed text-slate-300"></p>
            </div>

            <div class="space-y-2">
              <div id="slide-bullets-title" class="text-[11px] font-mono uppercase tracking-wider text-slate-400">What’s happening here</div>
              <ul id="slide-bullets" class="space-y-2 text-xs sm:text-[13px] text-slate-300 leading-relaxed"></ul>
            </div>

            <div id="slide-attack-row" class="hidden flex-wrap items-center gap-1.5"></div>

            <div id="inspector-panel" class="rounded-xl bg-obsidian/90 border border-slate-800 p-3.5">
              <div class="flex items-center justify-between mb-2 gap-2">
                <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <i data-lucide="terminal" class="w-3.5 h-3.5 text-amber-400"></i>
                  <span id="inspector-title"></span>
                </span>
                <span id="inspector-badge" class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"></span>
              </div>
              <pre id="inspector-log" class="text-[11px] sm:text-xs font-mono leading-relaxed text-sky-200/90 whitespace-pre-wrap break-words"></pre>
            </div>

            <div id="slide-callout" class="rounded-xl p-3.5 bg-sky-500/10 border border-sky-500/20 flex items-start gap-2.5">
              <i data-lucide="lightbulb" class="w-4 h-4 text-sky-400 shrink-0 mt-0.5"></i>
              <p id="slide-takeaway" class="text-xs sm:text-[13px] leading-relaxed text-sky-100/90"></p>
            </div>
          </div>

          <div class="px-5 py-3.5 border-t border-slate-800/80 bg-slate-900/70 flex items-center justify-between gap-3">
            <button id="btn-prev" type="button" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 border border-slate-700 transition cursor-pointer">
              <i data-lucide="chevron-left" class="w-4 h-4"></i>
              <span>Previous</span>
            </button>

            <div class="flex flex-col items-center">
              <span id="footer-counter" class="text-xs font-mono font-medium text-slate-300">1 / ${slides.length}</span>
              <span class="hidden sm:inline text-[10px] text-slate-500">Use ← → arrow keys</span>
            </div>

            <button id="btn-next" type="button" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold shadow-lg transition cursor-pointer ${ACCENT_NEXT_BTN[accent]}">
              <span id="btn-next-label">Next Step</span>
              <i data-lucide="chevron-right" class="w-4 h-4"></i>
            </button>
          </div>
        </section>
      </div>

      <div class="flex md:hidden items-center justify-center gap-1.5 py-1" id="mobile-step-dots"></div>

      <footer class="text-center text-[11px] text-slate-500 py-1">
        ${escapeHtml(lesson.footerText)}
        <span class="mx-2 opacity-50">·</span>
        <a id="hdht-feedback-link" href="https://github.com/Stucke03/How_Did_They_Hack_That/issues" target="_blank" rel="noopener noreferrer" class="underline decoration-dotted hover:opacity-100 opacity-85 transition">Report an issue or suggest a module</a>
      </footer>
    </main>

    <div id="quiz-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div class="w-full max-w-lg bg-panel border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i data-lucide="graduation-cap" class="w-5 h-5 text-emerald-400"></i>
            <h3 class="text-base font-semibold text-white">${escapeHtml(meta.shortTitle)} Knowledge Check</h3>
          </div>
          <button id="btn-close-quiz" type="button" aria-label="Close quiz" class="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
        <div id="quiz-body" class="p-5 space-y-4"></div>
      </div>
    </div>
  `;

  ensureSkipLink();
  initModuleNav({ current: meta, allModules, rootPrefix });

  let state = lesson.createInitialState();
  let currentSlide = 0;

  const canvasEl = document.getElementById('sim-canvas') as HTMLCanvasElement;
  const toastEl = document.getElementById('canvas-toast');
  const controlsEl = document.getElementById('slide-controls')!;
  const telemetryEl = document.getElementById('telemetry-grid')!;
  const statusDotEl = document.getElementById('stage-status-dot')!;
  const statusTextEl = document.getElementById('stage-status-text')!;

  const stage = new CanvasStage({
    canvas: canvasEl,
    toastEl,
    scene: lesson.scene,
    getState: () => state,
    getSlideIndex: () => currentSlide,
  });

  const pauseCtrl = initPauseController({
    onPauseChange: (paused) => stage.setPaused(paused),
  });

  const quiz = initQuizModal({
    moduleId: meta.id,
    questions: lesson.quiz,
    modalEl: document.getElementById('quiz-modal')!,
    bodyEl: document.getElementById('quiz-body')!,
    closeBtn: document.getElementById('btn-close-quiz')!,
  });

  function updateTelemetry(): void {
    const snap = lesson.computeTelemetry(state, currentSlide);
    statusTextEl.textContent = snap.statusLabel;
    statusDotEl.className = `w-2 h-2 rounded-full ${snap.statusDotClass} ${pauseCtrl.isPaused() ? '' : 'animate-pulse'}`;

    telemetryEl.innerHTML = snap.cards
      .map(
        (c, i) => `
          <div class="px-3.5 py-2.5">
            <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400">${escapeHtml(c.label)}</div>
            <div class="mt-0.5 flex items-baseline gap-1">
              <span id="metric-${i}" class="text-sm sm:text-base font-mono font-bold ${c.valueClass ?? 'text-slate-100'}">${escapeHtml(c.value)}</span>
              ${c.unit ? `<span class="text-[11px] font-mono text-slate-400">${escapeHtml(c.unit)}</span>` : ''}
            </div>
            ${
              c.bar
                ? `<div class="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full transition-all duration-300 ${c.bar.colorClass}" style="width:${Math.max(0, Math.min(100, c.bar.pct))}%"></div></div>`
                : ''
            }
          </div>
        `,
      )
      .join('');
  }

  function renderControls(): void {
    controlsEl.innerHTML = '';
    lesson.renderControls({
      container: controlsEl,
      state,
      slideIndex: currentSlide,
      refresh: () => {
        renderControls();
        renderInspector();
        updateTelemetry();
        if (pauseCtrl.isPaused()) stage.renderStatic();
      },
      toast: (msg, tone) => stage.showToast(msg, tone),
      triggerBurst: (kind) => stage.triggerBurst(kind),
    });
    pauseCtrl.sync();
  }

  function renderInspector(): void {
    const slide = slides[currentSlide];
    document.getElementById('inspector-title')!.textContent = slide.inspectorTitle;
    document.getElementById('inspector-badge')!.textContent = slide.inspectorBadge;
    document.getElementById('inspector-log')!.textContent = slide.getInspectorLog(state);
  }

  function renderStepDots(): void {
    const makeDots = (container: HTMLElement | null) => {
      if (!container) return;
      container.innerHTML = '';
      slides.forEach((s, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.title = `Step ${idx + 1}: ${s.title}`;
        btn.setAttribute('aria-label', `Go to step ${idx + 1}: ${s.title}`);
        btn.className = `h-2 rounded-full transition-all cursor-pointer ${
          idx === currentSlide ? `w-6 ${ACCENT_DOT_ACTIVE[accent]}` : 'w-2 bg-slate-700 hover:bg-slate-500'
        }`;
        btn.addEventListener('click', () => goToSlide(idx));
        container.appendChild(btn);
      });
    };
    makeDots(document.getElementById('desktop-step-dots'));
    makeDots(document.getElementById('mobile-step-dots'));
  }

  function renderSlide(): void {
    const slide = slides[currentSlide];
    const pct = Math.round(((currentSlide + 1) / slides.length) * 100);
    (document.getElementById('top-progress-bar') as HTMLElement).style.width = `${pct}%`;

    document.getElementById('canvas-phase-pill')!.textContent = slide.phaseCode;

    const badge = document.getElementById('slide-badge')!;
    badge.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium border ${ACCENT_BADGE[slide.badgeColor]}`;
    badge.textContent = `Step ${currentSlide + 1} of ${slides.length}`;

    document.getElementById('slide-category')!.textContent = slide.category;
    document.getElementById('slide-title')!.textContent = slide.title;
    document.getElementById('slide-summary')!.innerHTML = formatInlineCode(slide.summary);
    document.getElementById('slide-bullets-title')!.textContent = slide.bulletsTitle ?? 'What’s happening here';

    document.getElementById('slide-bullets')!.innerHTML = slide.bullets
      .map(
        (b) => `
          <li class="flex items-start gap-2">
            <span class="w-1.5 h-1.5 rounded-full ${ACCENT_BULLET[slide.badgeColor]} mt-2 shrink-0"></span>
            <span>${formatInlineCode(b)}</span>
          </li>
        `,
      )
      .join('');

    const attackRow = document.getElementById('slide-attack-row')!;
    const techniques = slide.attackTechniques ?? [];
    if (techniques.length > 0) {
      attackRow.classList.remove('hidden');
      attackRow.classList.add('flex');
      attackRow.innerHTML = `
        <span class="text-[10px] font-mono uppercase tracking-wider text-slate-500">MITRE ATT&amp;CK:</span>
        ${techniques
          .map(
            (id) =>
              `<a href="https://attack.mitre.org/techniques/${id.replace('.', '/')}/" target="_blank" rel="noopener noreferrer" class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800/90 hover:bg-slate-700 text-sky-300 border border-slate-700/80 transition">${escapeHtml(id)}</a>`,
          )
          .join('')}
      `;
    } else {
      attackRow.classList.add('hidden');
      attackRow.classList.remove('flex');
    }

    document.getElementById('slide-takeaway')!.innerHTML = formatInlineCode(slide.takeaway);
    document.getElementById('footer-counter')!.textContent = `${currentSlide + 1} / ${slides.length}`;

    const prevBtn = document.getElementById('btn-prev') as HTMLButtonElement;
    prevBtn.disabled = currentSlide === 0;
    document.getElementById('btn-next-label')!.textContent =
      currentSlide === slides.length - 1 ? 'Take Quiz' : 'Next Step';

    renderStepDots();
    renderControls();
    renderInspector();
    updateTelemetry();
    ProgressStore.recordSlide(meta.id, currentSlide, slides.length);
    stage.clearTransient();
    refreshIcons();
  }

  function goToSlide(index: number): void {
    if (index >= 0 && index < slides.length) {
      currentSlide = index;
      renderSlide();
    }
  }

  document.getElementById('btn-prev')?.addEventListener('click', () => goToSlide(currentSlide - 1));
  document.getElementById('btn-next')?.addEventListener('click', () => {
    if (currentSlide < slides.length - 1) goToSlide(currentSlide + 1);
    else quiz.open();
  });
  document.getElementById('btn-open-quiz')?.addEventListener('click', () => quiz.open());
  document.getElementById('btn-reset-slide')?.addEventListener('click', () => {
    state = lesson.createInitialState();
    renderSlide();
    stage.showToast('Simulation state reset', 'sky');
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!document.getElementById('quiz-modal')?.classList.contains('hidden')) return;
    if (!document.getElementById('hdht-sources-modal')?.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight' && currentSlide < slides.length - 1) goToSlide(currentSlide + 1);
    if (e.key === 'ArrowLeft' && currentSlide > 0) goToSlide(currentSlide - 1);
  });

  window.addEventListener('hashchange', () => {
    const target = parseStepHash();
    if (target !== null && target >= 0 && target < slides.length) goToSlide(target);
  });

  // Boot at deep-linked #step-N if present
  const initialHash = parseStepHash();
  if (initialHash !== null && initialHash >= 0 && initialHash < slides.length) {
    currentSlide = initialHash;
  }

  renderSlide();
  stage.start();
}
