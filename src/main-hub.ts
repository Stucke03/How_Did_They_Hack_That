import './styles/theme.css';
import './styles/hub.css';

import { ensureSkipLink } from './engine/a11y';
import { refreshIcons } from './engine/icons';
import { ProgressStore, type ProgressMap } from './engine/progress';
import { bindThemeToggle, initTheme } from './engine/theme';
import { LESSON_CATALOG } from './lessons/catalog';
import type { LessonMeta } from './schema/lesson.schema';

const SECTION_META = [
  {
    key: 'fundamentals' as const,
    title: 'Attack Anatomy Fundamentals',
    subtitle:
      'Interactive 7-step labs explaining how common network, web, identity, and endpoint attacks work and how to stop them.',
  },
  {
    key: 'incidents' as const,
    title: 'Real-World Cyber Attacks',
    subtitle:
      'Forensic case studies of major historical cyber incidents—covering both the attackers’ kill chain and how defenders actually responded.',
  },
];

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);
}

function renderModuleCard(m: LessonMeta, progress: ProgressMap): string {
  const p = progress[m.id];
  const maxStep = p ? Math.min(m.steps, (p.maxSlide || 0) + 1) : 0;
  const done = Boolean(p?.completed);
  const pct = done ? 100 : Math.round((maxStep / m.steps) * 100);
  const isIncident = m.section === 'incidents';
  const statusLabel = done
    ? `Quiz Passed (${p.quizBest}/${p.quizTotal})`
    : maxStep > 0
      ? `Explored ${maxStep} / ${m.steps} steps`
      : `${m.steps} interactive steps`;
  const ctaText = done
    ? isIncident
      ? 'Review Case'
      : 'Review Lab'
    : maxStep > 0
      ? 'Continue'
      : isIncident
        ? 'Open Case Study'
        : 'Launch Lab';

  return `
    <article class="module-card ${isIncident ? 'is-incident' : ''}">
      <div class="card-top">
        <div class="card-icon ${m.accent}">
          <i data-lucide="${m.icon}" style="width:20px;height:20px;"></i>
        </div>
        <div class="card-meta-right">
          <span class="module-num">${isIncident ? `CASE ${m.number} · ${m.year}` : `MODULE ${m.number}`}</span>
          ${isIncident ? `<span class="incident-impact-tag">${m.impact}</span>` : `<span class="cia-tag">${m.cia}</span>`}
        </div>
      </div>
      <div class="card-category">${isIncident ? `${m.attribution} · Incident + Response` : `${m.category} · ${m.difficulty}`}</div>
      <h3 class="card-title">${m.title}</h3>
      <p class="card-summary">${m.summary}</p>
      <div class="topic-row">
        ${m.topics.map((t) => `<span class="topic-chip">${t}</span>`).join('')}
      </div>
      <div class="card-footer">
        <div class="card-progress">
          <span class="card-progress-text ${done ? 'done' : ''}">${statusLabel}</span>
          <div class="mini-track">
            <div class="mini-fill ${done ? 'done' : ''}" style="width:${pct}%;"></div>
          </div>
        </div>
        <a href="${m.path}" class="launch-link" aria-label="${ctaText}: ${m.title}">
          <span>${ctaText}</span>
          <i data-lucide="arrow-right" style="width:14px;height:14px;"></i>
        </a>
      </div>
    </article>
  `;
}

initTheme();

let activeCategory = 'All';
let searchQuery = '';

const sectionsEl = document.getElementById('catalog-sections')!;
const completedEl = document.getElementById('completed-count')!;
const continueBtn = document.getElementById('btn-continue-next') as HTMLAnchorElement | null;
const continueLabel = document.getElementById('continue-label');
const resetBtn = document.getElementById('btn-reset-progress') as HTMLButtonElement;
const themeBtn = document.getElementById('btn-theme-toggle');

function updateStats(): void {
  const totalModules = LESSON_CATALOG.length;
  const totalSteps = LESSON_CATALOG.reduce((sum, m) => sum + m.steps, 0);
  const totalQuizzes = totalModules * 3;
  const sm = document.getElementById('stat-modules');
  const ss = document.getElementById('stat-steps');
  const sq = document.getElementById('stat-quizzes');
  const tabAll = document.getElementById('tab-all');
  if (sm) sm.textContent = String(totalModules);
  if (ss) ss.textContent = String(totalSteps);
  if (sq) sq.textContent = String(totalQuizzes);
  if (tabAll) tabAll.textContent = `All Modules (${totalModules})`;
}

function updateHeaderProgress(): void {
  const progress = ProgressStore.getAll();
  let passed = 0;
  let hasAnyProgress = false;
  let nextModule = LESSON_CATALOG[0];

  for (const m of LESSON_CATALOG) {
    const p = progress[m.id];
    if (p) {
      hasAnyProgress = true;
      if (p.completed) passed++;
    }
  }

  const firstIncomplete = LESSON_CATALOG.find((m) => !progress[m.id]?.completed);
  if (firstIncomplete) nextModule = firstIncomplete;

  completedEl.textContent = `${passed} / ${LESSON_CATALOG.length}`;
  resetBtn.style.display = hasAnyProgress ? 'inline-flex' : 'none';

  if (nextModule) {
    const p = progress[nextModule.id];
    const continueText =
      passed === LESSON_CATALOG.length
        ? 'Review Lab 01'
        : p && p.maxSlide > 0
          ? `Continue ${nextModule.shortTitle}`
          : `Start ${nextModule.shortTitle}`;
    if (continueBtn) continueBtn.href = nextModule.path;
    if (continueLabel) continueLabel.textContent = continueText;
  }
}

function renderCatalog(): void {
  const progress = ProgressStore.getAll();
  const q = searchQuery.trim().toLowerCase();

  const filtered = LESSON_CATALOG.filter((m) => {
    const catOk = activeCategory === 'All' || m.category === activeCategory;
    if (!catOk) return false;
    if (!q) return true;
    const haystack = [
      m.title,
      m.category,
      m.cia,
      m.year,
      m.impact,
      m.attribution,
      m.summary,
      ...m.topics,
      ...m.attackTechniques,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  if (filtered.length === 0) {
    sectionsEl.innerHTML = `<div class="empty-state">No modules match "<strong>${escapeHtml(searchQuery)}</strong>". Try clearing the filter or searching for DDoS, SQL, Stuxnet, Equifax, NotPetya, Colonial, or MGM.</div>`;
    return;
  }

  sectionsEl.innerHTML = SECTION_META.map((sec) => {
    const items = filtered.filter((m) => m.section === sec.key);
    if (items.length === 0) return '';
    return `
      <section class="catalog-section" id="section-${sec.key}" aria-labelledby="heading-${sec.key}">
        <div class="section-head">
          <div>
            <h2 id="heading-${sec.key}">${sec.title}</h2>
            <p>${sec.subtitle}</p>
          </div>
          <span class="section-count">${items.length} ${items.length === 1 ? 'Module' : 'Modules'}</span>
        </div>
        <div class="module-grid">
          ${items.map((m) => renderModuleCard(m, progress)).join('')}
        </div>
      </section>
    `;
  }).join('');

  refreshIcons();
}

document.querySelectorAll<HTMLButtonElement>('.filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.cat ?? 'All';
    document.querySelectorAll('.filter-tab').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    renderCatalog();
  });
});

document.getElementById('module-search')?.addEventListener('input', (e) => {
  searchQuery = (e.target as HTMLInputElement).value;
  renderCatalog();
});

resetBtn.addEventListener('click', () => {
  ProgressStore.resetAll();
  updateHeaderProgress();
  renderCatalog();
});

ensureSkipLink();
bindThemeToggle(themeBtn);
updateStats();
updateHeaderProgress();
renderCatalog();
refreshIcons();
