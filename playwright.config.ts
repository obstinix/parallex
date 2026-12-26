import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: 6, timeout: 90_000, expect: { timeout: 15_000 }, reporter: [['list']],
  use: { baseURL: 'http://localhost:4190', channel: process.env.PW_CHANNEL, permissions: ['clipboard-read', 'clipboard-write'] },
  webServer: { command: 'npm run build && npx vite preview --port 4190 --strictPort --bypass-lock', url: 'http://localhost:4190', stdout: 'ignore' },
});
