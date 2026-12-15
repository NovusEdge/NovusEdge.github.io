import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

// cf dev delegates to vite and cannot forward --port, so the port lives here.
export default defineConfig({
  plugins: [cloudflare()],
  server: { port: 8787, strictPort: true },
})
