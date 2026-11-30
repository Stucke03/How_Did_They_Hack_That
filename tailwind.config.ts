import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './404.html',
    './src/**/*.{ts,tsx,html}',
    './vite-plugins/**/*.ts',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#070B14',
        panel: '#0F172A',
        card: '#162033',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
