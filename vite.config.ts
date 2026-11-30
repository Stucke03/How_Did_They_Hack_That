import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { LESSON_CATALOG } from './src/lessons/catalog';
import { lessonPagesPlugin } from './vite-plugins/lesson-pages';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const inputs: Record<string, string> = {
  main: path.resolve(__dirname, 'index.html'),
  notFound: path.resolve(__dirname, '404.html'),
};
for (const meta of LESSON_CATALOG) {
  inputs[meta.id] = path.resolve(__dirname, meta.path);
}

export default defineConfig({
  // Relative paths allow the built site to work both on GitHub Pages subpaths
  // (/How_Did_They_Hack_That/) and local preview servers (/).
  base: './',
  plugins: [lessonPagesPlugin(__dirname)],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: inputs,
    },
  },
});
