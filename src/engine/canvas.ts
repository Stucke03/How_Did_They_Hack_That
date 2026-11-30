import type { AccentColor, SceneCanvasHelpers, SceneController } from '../schema/lesson.schema';

export interface Point {
  x: number;
  y: number;
}

export interface Packet {
  from: Point;
  to: Point;
  t: number;
  speed: number;
  type: 'legit' | 'probe' | 'attack' | 'blocked';
  label: string;
}

export interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const PACKET_COLORS: Record<Packet['type'], string> = {
  legit: '#38bdf8',
  probe: '#f59e0b',
  attack: '#f43f5e',
  blocked: '#10b981',
};

/**
 * Reusable particle/ripple state helper for topology scenes.
 * Keeps packet interpolation, drawing, and ripple decay out of individual lessons.
 */
export class ParticleSystem {
  packets: Packet[] = [];
  ripples: Ripple[] = [];

  spawnPacket(
    from: Point,
    to: Point,
    type: Packet['type'],
    speed = 0.022,
    label = '',
  ): void {
    this.packets.push({ from, to, t: 0, speed, type, label });
  }

  addRipple(x: number, y: number, color: string, maxR = 38): void {
    this.ripples.push({ x, y, r: 4, maxR, color, alpha: 0.75 });
  }

  clear(): void {
    this.packets = [];
    this.ripples = [];
  }

  /**
   * Advance and render all active packets and ripples.
   * When `staticOnly` is true, existing particles are drawn without advancing time.
   */
  stepAndDraw(
    ctx: CanvasRenderingContext2D,
    staticOnly: boolean,
    onArrive?: (packet: Packet) => void,
  ): void {
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      if (!staticOnly) p.t += p.speed;
      if (p.t >= 1) {
        onArrive?.(p);
        this.packets.splice(i, 1);
        continue;
      }
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      const color = PACKET_COLORS[p.type];
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, p.type === 'attack' ? 4.2 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (p.label) {
        ctx.shadowBlur = 0;
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, x, y - 8);
      }
      ctx.restore();
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      if (!staticOnly) {
        r.r += 1.4;
        r.alpha -= 0.025;
      }
      if (r.alpha <= 0 || r.r >= r.maxR) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function createCanvasHelpers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): SceneCanvasHelpers {
  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  return {
    ctx,
    width,
    height,
    roundRect,
    drawLine(a, b) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    },
    drawBoxNode(x, y, w, h, stroke, title, sub = '', fill = '#0f172a') {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8;
      roundRect(x - w / 2, y - h / 2, w, h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, x, y - (sub ? 3 : -4));
      if (sub) {
        ctx.fillStyle = stroke;
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, x, y + 11);
      }
      ctx.restore();
    },
    drawCircleNode(x, y, r, fill, stroke, label = '', labelColor = '#cbd5e1') {
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (label) {
        ctx.fillStyle = labelColor;
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + r + 14);
      }
      ctx.restore();
    },
  };
}

/**
 * Manages DPR-aware canvas sizing, `requestAnimationFrame` loop, pause state,
 * and toast notifications for a lesson's visualization stage.
 */
export class CanvasStage<TState> {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private toastEl: HTMLElement | null;
  private scene: SceneController<TState>;
  private getState: () => TState;
  private getSlideIndex: () => number;
  private paused = false;
  private width = 640;
  private height = 340;
  private rafId: number | null = null;
  private toastTimer: number | null = null;

  constructor(options: {
    canvas: HTMLCanvasElement;
    toastEl: HTMLElement | null;
    scene: SceneController<TState>;
    getState: () => TState;
    getSlideIndex: () => number;
  }) {
    this.canvas = options.canvas;
    const ctx = options.canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.toastEl = options.toastEl;
    this.scene = options.scene;
    this.getState = options.getState;
    this.getSlideIndex = options.getSlideIndex;

    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(300, rect.width || 640);
    this.height = Math.max(280, rect.height || 340);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.renderStatic();
  }

  start(): void {
    if (this.rafId !== null) return;
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.scene.clearTransient();
      this.renderStatic();
    }
  }

  clearTransient(): void {
    this.scene.clearTransient();
    this.renderStatic();
  }

  triggerBurst(kind?: string): void {
    if (this.paused) return;
    this.scene.onBurst?.(kind, this.getState(), this.getSlideIndex(), this.width, this.height);
  }

  renderStatic(): void {
    const helpers = createCanvasHelpers(this.ctx, this.width, this.height);
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.scene.step(helpers, this.getState(), this.getSlideIndex(), true);
  }

  showToast(message: string, tone: AccentColor = 'rose'): void {
    if (!this.toastEl) return;
    const toneClasses: Record<AccentColor, string> = {
      sky: 'bg-sky-500/15 border-sky-400/40 text-sky-200',
      amber: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
      rose: 'bg-rose-500/15 border-rose-400/40 text-rose-200',
      emerald: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
    };
    this.toastEl.className = `pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg border text-xs font-mono backdrop-blur-md shadow-lg transition-opacity duration-300 ${toneClasses[tone]}`;
    this.toastEl.textContent = message;
    this.toastEl.style.opacity = '1';
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      if (this.toastEl) this.toastEl.style.opacity = '0';
    }, 2400);
  }

  private tick(): void {
    if (!this.paused) {
      const helpers = createCanvasHelpers(this.ctx, this.width, this.height);
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.scene.step(helpers, this.getState(), this.getSlideIndex(), false);
    }
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  destroy(): void {
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
  }
}
