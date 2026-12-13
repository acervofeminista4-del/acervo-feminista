import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://acervofeminista.org',
  output: 'static',
  // Keep /admin.html, /senha.html and nested /index.html URLs unchanged.
  build: { format: 'preserve' },
  // The existing pages include inline scripts and whitespace-sensitive content.
  compressHTML: false,
});
