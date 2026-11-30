import { z } from 'zod';

/** Valid MITRE ATT&CK technique or sub-technique ID (e.g. T1190, T1059.001). */
export const AttackTechniqueIdSchema = z
  .string()
  .regex(/^T\d{4}(\.\d{3})?$/, 'Must be a valid MITRE ATT&CK technique ID (e.g. T1190 or T1059.001)');

export const AccentColorSchema = z.enum(['sky', 'amber', 'rose', 'emerald']);
export type AccentColor = z.infer<typeof AccentColorSchema>;

export const LessonSectionSchema = z.enum(['fundamentals', 'incidents']);
export type LessonSection = z.infer<typeof LessonSectionSchema>;

export const ForensicSourceSchema = z.object({
  title: z.string().min(3),
  org: z.string().min(2),
  url: z.string().url(),
  note: z.string().min(5),
});
export type ForensicSource = z.infer<typeof ForensicSourceSchema>;

export const LessonMetaSchema = z.object({
  id: z.string().regex(/^[a-z0-9_-]+$/),
  section: LessonSectionSchema,
  number: z.string().min(2),
  title: z.string().min(3),
  shortTitle: z.string().min(2),
  category: z.string().min(2),
  cia: z.string().min(3),
  difficulty: z.string().min(3),
  steps: z.number().int().min(5).max(12),
  /** Output path relative to site root; preserves legacy URLs. */
  path: z.string().endsWith('.html'),
  /** Lucide icon name (kebab-case). */
  icon: z.string().min(2),
  accent: AccentColorSchema,
  summary: z.string().min(20),
  topics: z.array(z.string().min(2)).min(2).max(5),
  /** Primary MITRE ATT&CK techniques demonstrated in this lesson. */
  attackTechniques: z.array(AttackTechniqueIdSchema).min(1),
  year: z.string().optional(),
  impact: z.string().optional(),
  attribution: z.string().optional(),
  sources: z.array(ForensicSourceSchema).optional(),
});
export type LessonMeta = z.infer<typeof LessonMetaSchema>;

export const QuizQuestionSchema = z
  .object({
    q: z.string().min(10),
    options: z.array(z.string().min(1)).min(2).max(6),
    answer: z.number().int().nonnegative(),
    explain: z.string().min(10),
  })
  .refine((item) => item.answer < item.options.length, {
    message: 'Quiz answer index must be within options bounds',
    path: ['answer'],
  });
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export const SlideDataSchema = z.object({
  id: z.number().int().positive(),
  phaseCode: z.string().min(3),
  category: z.string().min(2),
  bulletsTitle: z.string().optional(),
  badgeColor: AccentColorSchema,
  title: z.string().min(3),
  summary: z.string().min(15),
  bullets: z.array(z.string().min(5)).min(2).max(5),
  inspectorTitle: z.string().min(2),
  inspectorBadge: z.string().min(2),
  takeaway: z.string().min(10),
  attackTechniques: z.array(AttackTechniqueIdSchema).optional(),
});

export interface SlideDefinition<TState> extends z.infer<typeof SlideDataSchema> {
  /** Produce the technical log / inspector output for the current lab state. */
  getInspectorLog: (state: TState) => string;
}

export interface LegendItem {
  label: string;
  /** Tailwind background class for the legend dot (e.g. "bg-sky-400"). */
  dotClass: string;
}

export interface TelemetryCard {
  label: string;
  value: string;
  unit?: string;
  valueClass?: string;
  bar?: {
    pct: number;
    colorClass: string;
  };
}

export interface TelemetrySnapshot {
  statusLabel: string;
  statusDotClass: string;
  cards: [TelemetryCard, TelemetryCard, TelemetryCard, TelemetryCard];
}

export interface ControlContext<TState> {
  container: HTMLElement;
  state: TState;
  slideIndex: number;
  /** Re-render controls, inspector, and telemetry after mutating state. */
  refresh: () => void;
  /** Show a brief toast notification on the canvas stage. */
  toast: (message: string, tone?: AccentColor) => void;
  /** Optional scene-specific hook (e.g. spawning a one-off probe burst). */
  triggerBurst: (kind?: string) => void;
}

export interface SceneCanvasHelpers {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  drawLine: (a: { x: number; y: number }, b: { x: number; y: number }) => void;
  drawBoxNode: (
    x: number,
    y: number,
    w: number,
    h: number,
    stroke: string,
    title: string,
    sub?: string,
    fill?: string,
  ) => void;
  drawCircleNode: (
    x: number,
    y: number,
    r: number,
    fill: string,
    stroke: string,
    label?: string,
    labelColor?: string,
  ) => void;
  roundRect: (x: number, y: number, w: number, h: number, r: number) => void;
}

export interface SceneController<TState> {
  /** Called once per animation frame (or once with staticOnly=true when paused/resized). */
  step: (
    helpers: SceneCanvasHelpers,
    state: TState,
    slideIndex: number,
    staticOnly: boolean,
  ) => void;
  /** Clear active transient particles (called when pausing or resetting a slide). */
  clearTransient: () => void;
  /** Optional handler invoked when a lab control triggers a visual burst. */
  onBurst?: (kind: string | undefined, state: TState, slideIndex: number, width: number, height: number) => void;
}

export interface LessonDefinition<TState> {
  meta: LessonMeta;
  /** Short subtitle shown in the HTML <title> and meta description. */
  pageDescription: string;
  /** Header badge text (defaults to "INTERACTIVE LAB" or "CASE STUDY"). */
  headerBadge?: string;
  /** Stage bar title next to the live status dot (e.g. "LIVE QUERY PIPELINE"). */
  stageLabel: string;
  /** 4-item legend displayed in the stage bar. */
  legend: [LegendItem, LegendItem, LegendItem, LegendItem];
  /** Footer educational disclaimer. */
  footerText: string;
  /** Factory returning a fresh initial state object (used on boot and Reset). */
  createInitialState: () => TState;
  /** Ordered slide definitions (7 for fundamentals, 8 for incidents). */
  slides: SlideDefinition<TState>[];
  /** Knowledge Check quiz questions. */
  quiz: QuizQuestion[];
  /** Compute live telemetry cards and status dot for the current state & slide. */
  computeTelemetry: (state: TState, slideIndex: number) => TelemetrySnapshot;
  /** Render per-slide interactive lab controls into `ctx.container`. */
  renderControls: (ctx: ControlContext<TState>) => void;
  /** Canvas 2D scene controller. */
  scene: SceneController<TState>;
}

/**
 * Identity helper providing full generic inference for a lesson's state type.
 */
export function defineLesson<TState>(definition: LessonDefinition<TState>): LessonDefinition<TState> {
  return definition;
}

/**
 * Validate a lesson definition at runtime against the Zod schema and cross-field invariants.
 * Throws a descriptive Error if any constraint is violated.
 */
export function validateLessonDefinition<TState>(def: LessonDefinition<TState>): void {
  const meta = LessonMetaSchema.parse(def.meta);

  if (meta.section === 'fundamentals' && meta.steps !== 7) {
    throw new Error(`[${meta.id}] Fundamental lessons must have exactly 7 steps (got ${meta.steps}).`);
  }
  if (meta.section === 'incidents') {
    if (meta.steps !== 8) {
      throw new Error(`[${meta.id}] Incident case studies must have exactly 8 steps (got ${meta.steps}).`);
    }
    if (!meta.sources || meta.sources.length === 0) {
      throw new Error(`[${meta.id}] Incident case studies must include at least one public forensic source.`);
    }
  }

  if (def.slides.length !== meta.steps) {
    throw new Error(`[${meta.id}] meta.steps (${meta.steps}) does not match slides.length (${def.slides.length}).`);
  }

  def.slides.forEach((slide, idx) => {
    SlideDataSchema.parse(slide);
    if (slide.id !== idx + 1) {
      throw new Error(`[${meta.id}] Slide at index ${idx} must have id=${idx + 1} (got ${slide.id}).`);
    }
    if (typeof slide.getInspectorLog !== 'function') {
      throw new Error(`[${meta.id}] Slide ${slide.id} is missing getInspectorLog().`);
    }
  });

  if (def.quiz.length < 3) {
    throw new Error(`[${meta.id}] Lesson must have at least 3 quiz questions (got ${def.quiz.length}).`);
  }
  def.quiz.forEach((q) => QuizQuestionSchema.parse(q));
}
