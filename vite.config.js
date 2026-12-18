import { defineConfig } from 'vite';

// base './' so the build works on GitHub Pages project sites
// (https://<user>.github.io/sheru-bhai-sim/) and locally.
export default defineConfig({
  base: './',
  build: { target: 'es2020', sourcemap: false },
});
