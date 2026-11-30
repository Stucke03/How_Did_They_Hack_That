import { refreshIcons } from './icons';

export type ThemeMode = 'dark' | 'light';

const THEME_KEY = 'hdht_theme_v1';
const LEGACY_LAYOUT_KEY = 'hdht_layout_v1';
const FONT_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';

let currentTheme: ThemeMode = 'dark';
let canvasPatched = false;

/** Dark-palette hex color -> Light-mode equivalent for Canvas 2D drawing. */
const LIGHT_CANVAS_MAP: Record<string, string> = {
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
  '#64748b': '#64748b',
};

const LIGHT_RGBA_MAP: Array<[string, string]> = [
  ['56, 189, 248', '3, 105, 161'],
  ['244, 63, 94', '190, 18, 60'],
  ['245, 158, 11', '180, 83, 9'],
  ['16, 185, 129', '21, 128, 61'],
];

/**
 * Translate a dark-palette canvas color to a readable Light-mode equivalent.
 * Returns the original value unchanged in Dark mode.
 */
export function mapCanvasColor(val: unknown, isGradient: boolean, theme: ThemeMode = currentTheme): unknown {
  if (typeof val !== 'string' || theme === 'dark') return val;
  const key = val.trim().toLowerCase();
  if (LIGHT_CANVAS_MAP[key]) return LIGHT_CANVAS_MAP[key];

  if (key.startsWith('rgba(')) {
    if (key.includes('7, 11, 20')) return 'rgba(250, 252, 255, 0)';
    const alpha = isGradient ? ', 0.08)' : ', 0.36)';
    for (const [from, to] of LIGHT_RGBA_MAP) {
      if (key.includes(from)) {
        return key.replace(from, to).replace(/,\s*0\.(1\d|2\d)\)/, alpha);
      }
    }
    if (key.includes('148, 163, 184') || key.includes('100, 116, 139')) {
      return 'rgba(100, 116, 139, 0.42)';
    }
  }
  return val;
}

/**
 * Patch `CanvasRenderingContext2D` color setters once so every lesson canvas
 * adapts automatically to Light mode without per-scene branching.
 */
export function patchCanvasForTheme(): void {
  if (canvasPatched || typeof window === 'undefined' || typeof window.CanvasRenderingContext2D === 'undefined') {
    return;
  }
  canvasPatched = true;
  try {
    const proto = window.CanvasRenderingContext2D.prototype;
    const wrap = (prop: 'fillStyle' | 'strokeStyle' | 'shadowBlur', transform: (v: unknown) => unknown) => {
      const desc = Object.getOwnPropertyDescriptor(proto, prop);
      if (!desc?.set || !desc.get) return;
      Object.defineProperty(proto, prop, {
        configurable: true,
        get() {
          return desc.get!.call(this);
        },
        set(v: unknown) {
          desc.set!.call(this, transform(v));
        },
      });
    };
    wrap('fillStyle', (v) => mapCanvasColor(v, false));
    wrap('strokeStyle', (v) => mapCanvasColor(v, false));
    wrap('shadowBlur', (v) => (currentTheme === 'dark' ? v : 0));

    if (typeof window.CanvasGradient !== 'undefined' && window.CanvasGradient.prototype.addColorStop) {
      const origAdd = window.CanvasGradient.prototype.addColorStop;
      window.CanvasGradient.prototype.addColorStop = function (offset: number, color: string) {
        return origAdd.call(this, offset, String(mapCanvasColor(color, true)));
      };
    }
  } catch {
    // Ignore if environment restricts prototype descriptors
  }
}

function ensureFonts(): void {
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

export function readSavedTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage unavailable
  }
  return 'dark';
}

export function getTheme(): ThemeMode {
  return currentTheme;
}

export function updateThemeToggleButtons(): void {
  const isDark = currentTheme === 'dark';
  document.querySelectorAll<HTMLElement>('[data-hdht-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.innerHTML = isDark
      ? '<i data-lucide="sun" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Light</span>'
      : '<i data-lucide="moon" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Dark</span>';
  });
  refreshIcons();
}

export function applyTheme(mode: ThemeMode, persist = true): void {
  currentTheme = mode === 'light' ? 'light' : 'dark';
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.documentElement.classList.toggle('dark', currentTheme === 'dark');
  }
  if (persist) {
    try {
      window.localStorage.setItem(THEME_KEY, currentTheme);
    } catch {
      // Ignore storage errors
    }
  }
  updateThemeToggleButtons();
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('hdht-theme-change', { detail: { theme: currentTheme } }));
      window.dispatchEvent(new Event('resize'));
    } catch {
      // Ignore
    }
  }
}

export function toggleTheme(): void {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
}

export function bindThemeToggle(el: HTMLElement | null): void {
  if (!el) return;
  el.setAttribute('data-hdht-theme-toggle', 'true');
  el.addEventListener('click', toggleTheme);
  updateThemeToggleButtons();
}

/**
 * Initialize theme state, clear retired multi-layout preferences, load fonts,
 * and patch Canvas 2D color setters before first paint.
 */
export function initTheme(): void {
  try {
    window.localStorage.removeItem(LEGACY_LAYOUT_KEY);
  } catch {
    // Ignore
  }
  ensureFonts();
  patchCanvasForTheme();
  applyTheme(readSavedTheme(), false);
}
