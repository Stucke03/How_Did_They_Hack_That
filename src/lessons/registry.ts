import type { LessonDefinition } from '../schema/lesson.schema';

// Lazy dynamic imports allow Vite to code-split each lesson into its own small chunk.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyLesson = LessonDefinition<any>;

const LOADERS: Record<string, () => Promise<AnyLesson>> = {
  ddos: () => import('./ddos/lesson').then((m) => m.ddosLesson),
  sqli: () => import('./sqli/lesson').then((m) => m.sqliLesson),
  xss: () => import('./xss/lesson').then((m) => m.xssLesson),
  phishing: () => import('./phishing/lesson').then((m) => m.phishingLesson),
  mitm: () => import('./mitm/lesson').then((m) => m.mitmLesson),
  ransomware: () => import('./ransomware/lesson').then((m) => m.ransomwareLesson),
  notpetya_2017: () => import('./notpetya/lesson').then((m) => m.notpetyaLesson),
  stuxnet_2010: () => import('./stuxnet/lesson').then((m) => m.stuxnetLesson),
  equifax_2017: () => import('./equifax/lesson').then((m) => m.equifaxLesson),
  colonial_pipeline_2021: () => import('./colonial/lesson').then((m) => m.colonialLesson),
  mgm_resorts_2023: () => import('./mgm/lesson').then((m) => m.mgmLesson),
};

export const REGISTERED_LESSON_IDS = Object.keys(LOADERS);

export async function loadLessonById(id: string): Promise<AnyLesson> {
  const loader = LOADERS[id];
  if (!loader) throw new Error(`No lesson registered for id "${id}"`);
  return loader();
}
