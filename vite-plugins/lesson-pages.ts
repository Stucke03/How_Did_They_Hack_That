import path from 'node:path';
import type { Plugin } from 'vite';
import { LESSON_CATALOG } from '../src/lessons/catalog';
import type { LessonMeta } from '../src/schema/lesson.schema';

const CSP_CONTENT =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'";

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderLessonHtml(meta: LessonMeta): string {
  const depth = meta.path.split('/').length - 1;
  const rootPrefix = depth > 0 ? '../'.repeat(depth) : '';
  const title = `${meta.title} — How Did They Hack That?`;
  const desc = escapeAttr(meta.summary);
  const ogUrl = `https://stucke03.github.io/How_Did_They_Hack_That/${meta.path}`;

  return `<!DOCTYPE html>
<html lang="en" class="dark" data-lesson-id="${meta.id}" data-root-prefix="${rootPrefix}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="${CSP_CONTENT}" />
  <title>${escapeAttr(title)}</title>
  <meta name="description" content="${desc}" />
  <meta name="theme-color" content="#070B14" />
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}assets/favicon.svg" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeAttr(title)}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="https://stucke03.github.io/How_Did_They_Hack_That/assets/og-preview.png" />
  <meta property="og:url" content="${ogUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
</head>
<body>
  <noscript>JavaScript is required to run the interactive cybersecurity labs.</noscript>
  <script type="module" src="/src/main-lesson.ts"></script>
</body>
</html>
`;
}

/**
 * Vite plugin that generates all 11 lesson HTML pages from `LESSON_CATALOG`
 * without storing duplicated HTML files in the repository.
 * Preserves every legacy URL (`modules/*.html`, `incidents/*.html`, and the
 * root DDoS page) in both `vite dev` and `vite build`.
 */
export function lessonPagesPlugin(rootDir: string): Plugin {
  const virtualMap = new Map<string, LessonMeta>();
  for (const meta of LESSON_CATALOG) {
    virtualMap.set(path.resolve(rootDir, meta.path), meta);
  }

  return {
    name: 'hdht-lesson-pages',
    enforce: 'pre',
    resolveId(id) {
      if (virtualMap.has(id)) return id;
      const normalized = path.resolve(rootDir, id.replace(/^\//, ''));
      if (virtualMap.has(normalized)) return normalized;
      return null;
    },
    load(id) {
      const meta = virtualMap.get(id);
      if (!meta) return null;
      return renderLessonHtml(meta);
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0].split('#')[0];
        const normalized = path.resolve(rootDir, rawUrl.replace(/^\//, ''));
        const meta = virtualMap.get(normalized);
        if (!meta) return next();
        const html = await server.transformIndexHtml(rawUrl, renderLessonHtml(meta));
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(html);
      });
    },
  };
}
