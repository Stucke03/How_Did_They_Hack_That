# Adding a New Lesson or Case Study

Adding a new Attack Fundamental (7 steps) or Real-World Case Study (8 steps) requires **no HTML copying**—only metadata in the catalog, a typed folder under `src/lessons/<id>/`, and one line in the registry.

## Step 1 — Register Metadata in `src/lessons/catalog.ts`

Add a `LessonMeta` entry to `LESSON_CATALOG`:

```ts
{
  id: 'ssrf',
  section: 'fundamentals', // or 'incidents'
  number: '07',
  title: 'Server-Side Request Forgery (SSRF)',
  shortTitle: 'SSRF',
  category: 'Web Application',
  cia: 'Confidentiality · Integrity',
  difficulty: 'Intermediate',
  steps: 7, // 7 for fundamentals, 8 for incidents
  path: 'modules/ssrf_anatomy.html',
  icon: 'globe',
  accent: 'amber',
  summary: 'Trace how unvalidated server-side URL fetchers reach internal metadata services and how egress allowlists stop them.',
  topics: ['Metadata Service', 'Internal Recon', 'Egress Allowlists'],
  attackTechniques: ['T1190', 'T1552.005'],
}
```

> **Note:** If you use a new Lucide icon name, add it to `ICONS` in [`src/engine/icons.ts`](../src/engine/icons.ts). For `section: 'incidents'`, you must also include `year`, `impact`, `attribution`, and a non-empty `sources` array.

## Step 2 — Create `src/lessons/<id>/scene.ts`

Export your lesson's state interface and a `SceneController<TState>` factory:

```ts
import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface SsrfState {
  targetUrl: string;
  defenses: { allowlist: boolean; imdsv2: boolean };
}

export function createSsrfScene(): SceneController<SsrfState> {
  return {
    clearTransient() { /* clear packets/ripples */ },
    step(h: SceneCanvasHelpers, state: SsrfState, slideIndex: number, staticOnly: boolean) {
      // Draw topology using h.ctx, h.drawLine, h.drawBoxNode, h.drawCircleNode, h.roundRect
      // When staticOnly is true, render the current frame without advancing animation state.
    },
  };
}
```

## Step 3 — Create `src/lessons/<id>/lesson.ts`

Use `defineLesson<TState>()` and the control builders from `src/engine/controls.ts` (`addChoiceGroup`, `addActionButton`, `addSlider`, `addToggleGroup`):

```ts
import { addChoiceGroup, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createSsrfScene, type SsrfState } from './scene';

export const ssrfLesson = defineLesson<SsrfState>({
  meta: getLessonMeta('ssrf'),
  pageDescription: 'Interactive 7-step SSRF lab...',
  stageLabel: 'LIVE EGRESS PIPELINE',
  legend: [
    { label: 'Normal', dotClass: 'bg-sky-400' },
    { label: 'Probe', dotClass: 'bg-amber-400' },
    { label: 'SSRF Pivot', dotClass: 'bg-rose-400' },
    { label: 'Blocked', dotClass: 'bg-emerald-400' },
  ],
  footerText: 'Educational simulation only — all endpoints and metadata responses are synthetic.',
  createInitialState: () => ({ targetUrl: 'http://169.254.169.254', defenses: { allowlist: true, imdsv2: true } }),
  slides: [ /* 7 slides (or 8 for incidents), each with getInspectorLog(state) */ ],
  quiz: [ /* at least 3 QuizQuestion items */ ],
  computeTelemetry: (state, slideIndex) => ({ /* statusLabel, statusDotClass, 4 cards */ }),
  renderControls: ({ container, state, slideIndex, refresh }) => { /* wire controls */ },
  scene: createSsrfScene(),
});
```

## Step 4 — Wire the Registry

Add one lazy loader line to `LOADERS` in [`src/lessons/registry.ts`](../src/lessons/registry.ts):

```ts
ssrf: () => import('./ssrf/lesson').then((m) => m.ssrfLesson),
```

## Step 5 — Validate & Preview

```bash
npm run typecheck         # TypeScript strict check
npm run validate:lessons  # Zod schema + runtime smoke validation
npm run dev               # Preview locally (Vite generates the new HTML route automatically)
npm run build             # Verify production multi-page build
```
