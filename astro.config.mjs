// Versatile.lk — clickable stakeholder prototype (Astro static output + Tailwind v4).
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://versatile.lk',
  trailingSlash: 'ignore',
  build: { format: 'directory' }, // clean URLs: /land/slug, never .html
  vite: { plugins: [tailwindcss()] },
});
