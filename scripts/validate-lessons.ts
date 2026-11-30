import { LESSON_CATALOG } from '../src/lessons/catalog';
import { loadLessonById, REGISTERED_LESSON_IDS } from '../src/lessons/registry';
import { validateLessonDefinition } from '../src/schema/lesson.schema';

async function main(): Promise<void> {
  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();

  for (const meta of LESSON_CATALOG) {
    if (seenIds.has(meta.id)) throw new Error(`Duplicate lesson id in catalog: ${meta.id}`);
    if (seenPaths.has(meta.path)) throw new Error(`Duplicate lesson path in catalog: ${meta.path}`);
    seenIds.add(meta.id);
    seenPaths.add(meta.path);

    const def = await loadLessonById(meta.id);
    validateLessonDefinition(def);

    // Smoke-test createInitialState, computeTelemetry, and getInspectorLog for every slide
    const state = def.createInitialState();
    for (let i = 0; i < def.slides.length; i++) {
      const log = def.slides[i].getInspectorLog(state);
      if (typeof log !== 'string' || log.trim().length === 0) {
        throw new Error(`[${meta.id}] Slide ${i + 1} returned an empty inspector log.`);
      }
      const tel = def.computeTelemetry(state, i);
      if (tel.cards.length !== 4) {
        throw new Error(`[${meta.id}] Slide ${i + 1} must return exactly 4 telemetry cards.`);
      }
    }
    console.log(`✓ ${meta.id} (${meta.steps} slides, ${def.quiz.length} quiz Qs, ATT&CK: ${meta.attackTechniques.join(', ')})`);
  }

  for (const id of REGISTERED_LESSON_IDS) {
    if (!seenIds.has(id)) {
      throw new Error(`Registered lesson "${id}" is missing from LESSON_CATALOG.`);
    }
  }

  console.log(`\nAll ${LESSON_CATALOG.length} lessons passed schema & runtime smoke validation.`);
}

main().catch((err) => {
  console.error('Lesson validation failed:', err);
  process.exit(1);
});
