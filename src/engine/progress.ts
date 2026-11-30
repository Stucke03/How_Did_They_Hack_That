const STORAGE_KEY = 'hdht_progress_v1';

export interface ModuleProgress {
  maxSlide: number;
  totalSlides: number;
  quizBest: number;
  quizTotal: number;
  completed: boolean;
  lastVisited: number;
}

export type ProgressMap = Record<string, ModuleProgress>;

function readStorage(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

function writeStorage(data: ProgressMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Parse a `#step-N` URL hash into a 0-indexed slide number, or `null` if absent/invalid.
 */
export function parseStepHash(hash: string = typeof window !== 'undefined' ? window.location.hash : ''): number | null {
  const match = /^#step-(\d+)$/i.exec(hash);
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  return Number.isFinite(n) && n >= 1 ? n - 1 : null;
}

/**
 * Update the browser URL hash to `#step-N` using `history.replaceState` without scrolling.
 */
export function syncStepHash(slideIdx: number): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const target = `#step-${slideIdx + 1}`;
  if (window.location.hash === target) return;
  try {
    window.history.replaceState(null, '', target);
  } catch {
    // Ignore restricted history contexts
  }
}

export const ProgressStore = {
  getAll(): ProgressMap {
    return readStorage();
  },

  get(moduleId: string): ModuleProgress | null {
    const all = readStorage();
    return all[moduleId] ?? null;
  },

  recordSlide(moduleId: string, slideIdx: number, totalSlides: number): void {
    const all = readStorage();
    const prev: ModuleProgress = all[moduleId] ?? {
      maxSlide: 0,
      totalSlides,
      quizBest: 0,
      quizTotal: 3,
      completed: false,
      lastVisited: Date.now(),
    };
    prev.maxSlide = Math.max(prev.maxSlide || 0, slideIdx);
    prev.totalSlides = totalSlides;
    prev.lastVisited = Date.now();
    all[moduleId] = prev;
    writeStorage(all);
    syncStepHash(slideIdx);
  },

  recordQuiz(moduleId: string, score: number, total: number): void {
    const all = readStorage();
    const prev: ModuleProgress = all[moduleId] ?? {
      maxSlide: 0,
      totalSlides: 7,
      quizBest: 0,
      quizTotal: total,
      completed: false,
      lastVisited: Date.now(),
    };
    prev.quizBest = Math.max(prev.quizBest || 0, score);
    prev.quizTotal = total;
    prev.completed = prev.completed || score >= Math.ceil(total * 0.66);
    prev.lastVisited = Date.now();
    all[moduleId] = prev;
    writeStorage(all);
  },

  resetAll(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};
