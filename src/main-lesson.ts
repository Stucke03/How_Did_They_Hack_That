import './styles/tailwind.css';
import './styles/theme.css';

import { mountLesson } from './engine/deck';
import { LESSON_CATALOG } from './lessons/catalog';
import { loadLessonById } from './lessons/registry';

async function boot(): Promise<void> {
  const html = document.documentElement;
  const lessonId = html.dataset.lessonId;
  const rootPrefix = html.dataset.rootPrefix ?? '';
  if (!lessonId) {
    throw new Error('Missing data-lesson-id attribute on <html>');
  }
  const lesson = await loadLessonById(lessonId);
  mountLesson({
    lesson,
    allModules: LESSON_CATALOG,
    rootPrefix,
  });
}

void boot();
