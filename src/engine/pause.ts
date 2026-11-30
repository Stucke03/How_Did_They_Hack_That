import { refreshIcons } from './icons';

export interface PauseController {
  isPaused: () => boolean;
  setPaused: (next: boolean) => void;
  toggle: () => void;
  sync: () => void;
}

/**
 * Mount and manage the Pause / Resume traffic controller for a lesson stage.
 * Pausing halts animation, clears active particles, shows a PAUSED badge,
 * and disables all interactive lab controls until resumed.
 */
export function initPauseController(options: {
  onPauseChange?: (paused: boolean) => void;
}): PauseController {
  let paused = false;

  const statusDot = document.getElementById('stage-status-dot');
  const canvasWrapper = document.getElementById('canvas-wrapper');
  const slideControls = document.getElementById('slide-controls');
  const resetBtn = document.getElementById('btn-reset-slide') as HTMLButtonElement | null;

  let pauseBtn = document.getElementById('btn-pause-sim') as HTMLButtonElement | null;
  if (!pauseBtn && statusDot?.parentElement) {
    pauseBtn = document.createElement('button');
    pauseBtn.id = 'btn-pause-sim';
    pauseBtn.type = 'button';
    pauseBtn.setAttribute('aria-pressed', 'false');
    pauseBtn.title = 'Pause or resume traffic animation';
    statusDot.parentElement.appendChild(pauseBtn);
  }

  let pausedPill = document.getElementById('canvas-paused-pill');
  if (!pausedPill && canvasWrapper) {
    pausedPill = document.createElement('div');
    pausedPill.id = 'canvas-paused-pill';
    pausedPill.className =
      'hidden absolute top-3 right-3 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-medium bg-amber-500/15 border border-amber-400/40 text-amber-200 backdrop-blur-sm';
    pausedPill.innerHTML =
      '<i data-lucide="pause-circle" class="w-3.5 h-3.5 text-amber-300"></i><span>TRAFFIC PAUSED</span>';
    canvasWrapper.appendChild(pausedPill);
  }

  let lockNotice = document.getElementById('controls-paused-badge');
  if (!lockNotice && slideControls?.previousElementSibling) {
    const headerRow = slideControls.previousElementSibling;
    headerRow.classList.add('flex-wrap');
    const labelSpan = headerRow.querySelector('span');
    if (labelSpan) labelSpan.classList.add('mr-auto');
    lockNotice = document.createElement('span');
    lockNotice.id = 'controls-paused-badge';
    lockNotice.className = 'hidden inline-flex items-center gap-1 text-[11px] font-mono text-amber-300/90';
    lockNotice.innerHTML = '<i data-lucide="lock" class="w-3 h-3"></i><span>Paused — resume to adjust settings</span>';
    headerRow.appendChild(lockNotice);
  }

  function updateButtonVisual(): void {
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
    refreshIcons();
  }

  function applyLockState(): void {
    if (slideControls) {
      slideControls
        .querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
          'button, input, select, textarea',
        )
        .forEach((el) => {
          el.disabled = paused;
          if (paused) el.setAttribute('aria-disabled', 'true');
          else el.removeAttribute('aria-disabled');
        });
      slideControls.classList.toggle('opacity-45', paused);
      slideControls.classList.toggle('pointer-events-none', paused);
      slideControls.classList.toggle('select-none', paused);
      slideControls.parentElement?.classList.toggle('cursor-not-allowed', paused);
    }

    if (resetBtn) {
      resetBtn.disabled = paused;
      resetBtn.classList.toggle('opacity-40', paused);
      resetBtn.classList.toggle('cursor-not-allowed', paused);
      resetBtn.classList.toggle('pointer-events-none', paused);
    }

    pausedPill?.classList.toggle('hidden', !paused);
    lockNotice?.classList.toggle('hidden', !paused);
    statusDot?.classList.toggle('animate-pulse', !paused);
  }

  function setPaused(next: boolean): void {
    paused = Boolean(next);
    updateButtonVisual();
    applyLockState();
    options.onPauseChange?.(paused);
  }

  function toggle(): void {
    setPaused(!paused);
  }

  pauseBtn?.addEventListener('click', toggle);

  updateButtonVisual();
  applyLockState();

  return {
    isPaused: () => paused,
    setPaused,
    toggle,
    sync: applyLockState,
  };
}
