import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const di = p => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: di('.'), base: './', publicDir: process.env.TANPA_PUBLIK ? false : di('./public'), build: { outDir: di(process.env.TANPA_PUBLIK ? '../.cache/ukur/baru' : '../dist-ringan'), emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1', port: 8099, strictPort: true, fs: { allow: [di('..')] } }, preview: { host: '127.0.0.1', port: 8099, strictPort: true },
});
