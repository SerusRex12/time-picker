import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const core = (file: string) => fileURLToPath(new URL(`../packages/core/src/${file}`, import.meta.url));

// The demo runs against the core sources, so edits show up without a build.
export default defineConfig({
  resolve: {
    alias: [
      { find: '@serusrex/time-picker/define', replacement: core('define.ts') },
      { find: '@serusrex/time-picker', replacement: core('index.ts') },
    ],
  },
});
