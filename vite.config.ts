import { createRequire } from 'node:module'
import { readdirSync, readFileSync } from 'node:fs'
import { excludeDrafts, publishedSlugs } from './scripts/drafts.mjs'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { vitePrerenderPlugin } from 'vite-prerender-plugin'

const require = createRequire(import.meta.url)

const locales = JSON.parse(readFileSync('src/i18n/locales.json', 'utf8'))

// A draft gets no route, so no prerendered page; scripts/drafts.mjs decides.
const blogSlugs = publishedSlugs()

// One .tsx per project page; types.ts and index.ts are the module's own files.
const projectSlugs = readdirSync('src/routes/portfolio/content')
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.replace(/\.tsx$/, ''))

export default defineConfig({
  test: {
    // Agent worktrees live under .claude/worktrees/ with their own copies of src;
    // without this a root run collects their tests too and fails on their imports.
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
  resolve: {
    alias: {
      // its browser build touches document at import time and crashes prerendering;
      // hoisted via .npmrc so the Node build resolves from the project root
      'decode-named-character-reference': require.resolve('decode-named-character-reference'),
      // ponytail: rehype-katex uses this; browser build uses DOMParser which crashes SSR
      'hast-util-from-html-isomorphic': require.resolve('hast-util-from-html-isomorphic'),
    },
  },
  plugins: [
    excludeDrafts(),
    react(),
    tailwindcss(),
    vitePrerenderPlugin({
      renderTarget: '#root',
      prerenderScript: new URL('./src/main.tsx', import.meta.url).pathname,
      additionalPrerenderRoutes: (() => {
        const bare = [
          '/', '/about', '/blog', '/portfolio', '/research', '/stack', '/stack/editorial', '/stack/graph', '/blips', '/404',
          ...blogSlugs.map((s) => `/blog/${s}`),
          ...projectSlugs.map((s) => `/portfolio/${s}`),
        ]
        // the plugin prerenders '/' on its own, so the bare root would be a duplicate
        return [
          ...locales.flatMap((l) =>
            bare
              .filter((r) => !(l.default && r === '/'))
              .map((r) => (r === '/' ? l.prefix : `${l.prefix}${r}`)),
          ),
          // English-only legal pages, so no locale copies (see src/routes/privacy/outreach.tsx)
          '/privacy',
          '/privacy/outreach',
        ]
      })(),
    }),
    {
      // the prerender pass leaves a handle open and the process sometimes never
      // exits, which stalls the `vite build && postbuild` chain (and CI). All
      // output is flushed by closeBundle; only the gzip size report is skipped.
      name: 'force-exit-after-build',
      apply: 'build' as const,
      closeBundle: {
        order: 'post' as const,
        handler() {
          console.log('force-exit-after-build: bundle closed, exiting in 200ms')
          setTimeout(() => process.exit(0), 200)
        },
      },
    },
  ],
})
