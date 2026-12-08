import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serve o site em /sql-misterio/
  base: '/sql-misterio/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
