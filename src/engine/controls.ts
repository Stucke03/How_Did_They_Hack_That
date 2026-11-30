import type { AccentColor } from '../schema/lesson.schema';

const ACTIVE_CHOICE: Record<AccentColor, string> = {
  sky: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
  amber: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
  rose: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
  emerald: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
};

const ACTION_BTN: Record<AccentColor, string> = {
  sky: 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border-sky-400/40',
  amber: 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40',
  rose: 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border-rose-400/40',
  emerald: 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/40',
};

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Append a segmented choice button group to `container`.
 */
export function addChoiceGroup<T extends string>(
  container: HTMLElement,
  options: {
    label?: string;
    choices: ChoiceOption<T>[];
    value: T;
    accent?: AccentColor;
    onChange: (next: T) => void;
  },
): void {
  const wrap = document.createElement('div');
  wrap.className = 'inline-flex flex-wrap items-center gap-1.5';
  if (options.label) {
    const lbl = document.createElement('span');
    lbl.className = 'text-[11px] font-mono text-slate-400 mr-1';
    lbl.textContent = options.label;
    wrap.appendChild(lbl);
  }
  const activeCls = ACTIVE_CHOICE[options.accent ?? 'sky'];
  for (const choice of options.choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = choice.value === options.value;
    btn.className = `px-2.5 py-1 rounded-lg text-xs font-mono border transition cursor-pointer ${
      isActive
        ? activeCls
        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
    }`;
    btn.textContent = choice.label;
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.addEventListener('click', () => options.onChange(choice.value));
    wrap.appendChild(btn);
  }
  container.appendChild(wrap);
}

/**
 * Append a single trigger/action button to `container`.
 */
export function addActionButton(
  container: HTMLElement,
  options: {
    label: string;
    accent?: AccentColor;
    onClick: () => void;
  },
): void {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
    ACTION_BTN[options.accent ?? 'sky']
  }`;
  btn.textContent = options.label;
  btn.addEventListener('click', options.onClick);
  container.appendChild(btn);
}

/**
 * Append a labeled range slider to `container`.
 */
export function addSlider(
  container: HTMLElement,
  options: {
    label: string;
    min: number;
    max: number;
    step?: number;
    value: number;
    formatValue?: (v: number) => string;
    onChange: (next: number) => void;
  },
): void {
  const wrap = document.createElement('label');
  wrap.className = 'inline-flex items-center gap-2 text-xs text-slate-300';

  const lbl = document.createElement('span');
  lbl.className = 'font-mono text-[11px] text-slate-400';
  lbl.textContent = options.label;

  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(options.min);
  input.max = String(options.max);
  input.step = String(options.step ?? 1);
  input.value = String(options.value);
  input.className = 'w-28 sm:w-36 accent-sky-400 cursor-pointer';

  const readout = document.createElement('span');
  readout.className = 'font-mono text-xs text-sky-300 min-w-[44px]';
  readout.textContent = options.formatValue ? options.formatValue(options.value) : String(options.value);

  input.addEventListener('input', () => {
    const next = Number(input.value);
    readout.textContent = options.formatValue ? options.formatValue(next) : String(next);
    options.onChange(next);
  });

  wrap.append(lbl, input, readout);
  container.appendChild(wrap);
}

export interface ToggleItem {
  key: string;
  label: string;
  checked: boolean;
}

/**
 * Append a row of defense / incident-response toggle pills to `container`.
 */
export function addToggleGroup(
  container: HTMLElement,
  options: {
    items: ToggleItem[];
    accent?: AccentColor;
    onToggle: (key: string, nextChecked: boolean) => void;
  },
): void {
  const activeCls = ACTIVE_CHOICE[options.accent ?? 'emerald'];
  for (const item of options.items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', item.checked ? 'true' : 'false');
    btn.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
      item.checked
        ? activeCls
        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
    }`;
    btn.innerHTML = `<span class="inline-block w-2 h-2 rounded-full ${
      item.checked ? 'bg-emerald-400' : 'bg-slate-500'
    }"></span><span>${item.label}</span>`;
    btn.addEventListener('click', () => options.onToggle(item.key, !item.checked));
    container.appendChild(btn);
  }
}
