import { defineConfig } from 'vite';

export default defineConfig({
  // The base must be configured for GitHub Pages if not deploying to a custom domain.
  // Using './' makes the built assets use relative paths, which often works well for GH Pages out of the box,
  // though if deployed to a subfolder like https://username.github.io/repo/, it's usually '/repo/'.
  // './' is a safe default for a generic build.
  base: './',
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
