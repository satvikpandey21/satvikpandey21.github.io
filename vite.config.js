import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { renderCase } from './src/data.js';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'prerender-project-case-studies',
    transformIndexHtml(html) {
      let result = html.replace(/(<div class="case-content" data-case="([a-z]+)">)<\/div>/g,
        (_, opening, id) => `${opening}${renderCase(id)}</div>`);
      if (process.env.SITE_URL) {
        const url = process.env.SITE_URL.replace(/\/$/, '');
        result = result.replace('content="./social-preview.png"', `content="${url}/social-preview.png"`);
        result = result.replace('</head>', `<meta property="og:url" content="${url}/"><link rel="canonical" href="${url}/"></head>`);
      }
      return result;
    },
  }, {
    name: 'preserve-original-resume',
    closeBundle() {
      copyFileSync('Satvik-Pandey-Resume.pdf', 'dist/Satvik-Pandey-Resume.pdf');
    },
  }],
  build: {
    target: 'es2022',
    rollupOptions: { output: { manualChunks(id) { if (id.includes('/node_modules/three/')) return 'three'; } } },
  },
});
