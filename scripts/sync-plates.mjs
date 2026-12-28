// node scripts/sync-plates.mjs <path to serum site/data> [more site/data paths]
// Serum's stills are CI renders that a checkout may only partly hold; each file comes from the first path that has it.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const sources = process.argv.slice(2)
if (!sources.length) throw new Error('usage: node scripts/sync-plates.mjs <path to serum site/data> [more site/data paths]')
const find = (shader, file) => sources.map((source) => join(source, shader, file)).find((path) => existsSync(path))

const root = join(import.meta.dirname, '..')
const output = join(root, 'public/assets/portfolio/plates')
const plates = readFileSync(join(root, 'src/routes/portfolio/plates.ts'), 'utf8')
const shaders = [...plates.matchAll(/shader: '([a-z0-9_]+)'/g)].map((match) => match[1])

// Checked before anything is written, so a renamed shader does not leave a half-synced folder.
const missing = shaders.flatMap((shader) =>
  ['runtime.json', 'still.png'].filter((file) => !find(shader, file)).map((file) => `${shader}/${file}`),
)
if (missing.length) throw new Error(`missing shader sources:\n${missing.join('\n')}`)

mkdirSync(output, { recursive: true })
let bytes = 0
for (const shader of shaders) {
  const json = join(output, `${shader}.json`)
  const webp = join(output, `${shader}.webp`)
  copyFileSync(find(shader, 'runtime.json'), json)
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', find(shader, 'still.png'), '-c:v', 'libwebp', '-quality', '82', webp])
  bytes += statSync(json).size + statSync(webp).size
}
console.log(`${shaders.length} plates, ${(bytes / 1024).toFixed(0)} KiB in ${output}`)
