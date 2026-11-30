import type { QuizQuestion } from '../schema/lesson.schema';
import { getVisibleFocusable, handleFocusTrap } from './a11y';
import { refreshIcons } from './icons';
import { ProgressStore } from './progress';

export interface QuizController {
  open: () => void;
  close: () => void;
}

/**
 * Mount the interactive Knowledge Check quiz modal with focus trapping,
 * Escape-to-close, immediate answer feedback, and progress persistence.
 */
export function initQuizModal(options: {
  moduleId: string;
  questions: QuizQuestion[];
  modalEl: HTMLElement;
  bodyEl: HTMLElement;
  closeBtn: HTMLElement;
}): QuizController {
  const { moduleId, questions, modalEl, bodyEl, closeBtn } = options;

  let index = 0;
  let score = 0;
  let answered = false;
  let selected: number | null = null;
  let triggerEl: HTMLElement | null = null;

  modalEl.setAttribute('role', 'dialog');
  modalEl.setAttribute('aria-modal', 'true');

  function close(): void {
    modalEl.classList.add('hidden');
    triggerEl?.focus();
  }

  function open(): void {
    triggerEl =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : document.getElementById('btn-open-quiz');
    index = 0;
    score = 0;
    answered = false;
    selected = null;
    modalEl.classList.remove('hidden');
    render();
    const focusables = getVisibleFocusable(modalEl);
    focusables[0]?.focus();
  }

  function render(): void {
    if (index >= questions.length) {
      ProgressStore.recordQuiz(moduleId, score, questions.length);
      const passed = score >= Math.ceil(questions.length * 0.66);
      bodyEl.innerHTML = `
        <div class="text-center py-4 space-y-3">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl ${
            passed
              ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-400'
              : 'bg-amber-500/15 border border-amber-400/40 text-amber-400'
          }">
            <i data-lucide="${passed ? 'award' : 'rotate-ccw'}" class="w-6 h-6"></i>
          </div>
          <h4 class="text-lg font-bold text-white">Score: ${score} / ${questions.length}</h4>
          <p class="text-sm text-slate-300">${
            passed
              ? 'Great work! Your progress has been saved to this browser.'
              : 'Review the slides and try again to lock in the defensive concepts.'
          }</p>
          <div class="flex items-center justify-center gap-2 pt-2">
            <button id="quiz-retry" type="button" class="px-4 py-2 rounded-xl text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer">Try Again</button>
            <button id="quiz-done" type="button" class="px-4 py-2 rounded-xl text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer">Done</button>
          </div>
        </div>
      `;
      bodyEl.querySelector('#quiz-retry')?.addEventListener('click', open);
      bodyEl.querySelector('#quiz-done')?.addEventListener('click', close);
      refreshIcons();
      return;
    }

    const q = questions[index];
    bodyEl.innerHTML = `
      <div class="flex items-center justify-between text-xs font-mono text-slate-400">
        <span>Question ${index + 1} of ${questions.length}</span>
        <span>Score: ${score}</span>
      </div>
      <p class="text-sm sm:text-base font-medium text-white leading-snug">${q.q}</p>
      <div class="space-y-2" id="quiz-options">
        ${q.options
          .map((opt, i) => {
            let cls =
              'bg-slate-900/90 hover:bg-slate-800 border-slate-700 text-slate-200';
            if (answered) {
              if (i === q.answer) {
                cls = 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200';
              } else if (i === selected) {
                cls = 'bg-rose-500/15 border-rose-400/60 text-rose-200';
              } else {
                cls = 'bg-slate-900/50 border-slate-800 text-slate-500';
              }
            }
            return `
              <button type="button" data-opt="${i}" ${answered ? 'disabled' : ''}
                      class="w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${cls}">
                ${opt}
              </button>
            `;
          })
          .join('')}
      </div>
      ${
        answered
          ? `
            <div class="rounded-xl p-3 text-xs leading-relaxed ${
              selected === q.answer
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-200'
                : 'bg-amber-500/10 border border-amber-500/30 text-amber-200'
            }">
              ${q.explain}
            </div>
            <div class="flex justify-end">
              <button id="quiz-next" type="button" class="px-4 py-2 rounded-xl text-sm font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer">
                ${index === questions.length - 1 ? 'See Results' : 'Next Question →'}
              </button>
            </div>
          `
          : ''
      }
    `;

    bodyEl.querySelectorAll<HTMLButtonElement>('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        selected = Number(btn.dataset.opt);
        answered = true;
        if (selected === q.answer) score++;
        render();
      });
    });

    bodyEl.querySelector('#quiz-next')?.addEventListener('click', () => {
      index++;
      answered = false;
      selected = null;
      render();
    });
  }

  closeBtn.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });
  modalEl.addEventListener('keydown', (e) => {
    if (modalEl.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    handleFocusTrap(modalEl, e);
  });

  return { open, close };
}
