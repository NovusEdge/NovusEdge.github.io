import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig(({ mode }) => {
  const local = mode === 'development'
  return {
    worker: {
      name: 'khimani-reactions',
      entrypoint,
      compatibilityDate: '2026-12-01',
      domains: ['api.khimani.dev'],
      // The CI sender calls workers.dev: Bot Fight Mode on khimani.dev answers GitHub runner IPs with 403.
      workersDev: true,
      previewUrls: false,
      triggers: [triggers.scheduled({ schedule: '15 0 * * *' })],
      env: {
        DB: bindings.d1({ name: 'khimani-reactions' }),
        ALLOWED_ORIGIN: bindings.text(local ? 'http://localhost:5173' : 'https://khimani.dev'),
        // Local dev has no feed (scripts/postbuild.mjs writes it), so the Worker skips the slug check.
        FEED_URL: bindings.text(local ? '' : 'https://khimani.dev/feed.xml'),
      },
    },
  }
})
