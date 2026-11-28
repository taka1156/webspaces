import { defineConfig, defineWorker } from 'cf/config';

export default defineConfig({
  worker: defineWorker({
    name: 'webspaces',
    compatibilityDate: '2026-10-09',
    workersDev: false,
    previewUrls: true,
    assets: { notFoundHandling: '404-page' }
  })
});
