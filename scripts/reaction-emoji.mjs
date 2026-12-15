// One-off: fetches Google's Noto animated emoji and writes the committed reaction assets.
// Needs ImageMagick 7 (`magick`) on PATH. Rerun only to change the emoji set.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const OUT = 'public/assets/reactions'
const BASE = 'https://fonts.gstatic.com/s/e/notoemoji/latest'

// [name, codepoint, rest frame]. null = use the lottie's "rest" marker.
// Frame numbers for the marker-less ones were measured in the spec review.
const EMOJI = [
  ['clap', '1f44f', null],
  ['heart', '2764_fe0f', 75],
  ['mindblown', '1f92f', 29],
  ['joy', '1f602', 116],
  ['sob', '1f62d', 100],
  ['sparkles', '2728', null],
  ['dancer', '1f483', null],
  ['wilted', '1f940', null],
  ['thinking', '1f914', null],
  ['skull', '1f480', 4],
  ['moai', '1f5ff', 0],
  ['fire', '1f525', null],
  ['party', '1f389', 25],
]

async function get(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

function restFrame(lottie, fixed, name) {
  if (fixed !== null) return fixed
  const marker = (lottie.markers ?? []).find((m) => m.cm === 'rest')
  if (!marker) throw new Error(`${name}: no rest marker`)
  return marker.tm
}

// Index of the webp frame matching a Lottie frame. The webp spans the Lottie's
// ip..op at an even step; ImageMagick misreports webp delays (30 for ~33 ms),
// so summing them gives indices ~10x too small. Map proportionally instead.
function webpFrameAt(webpPath, frame, lottie) {
  const count = execFileSync('magick', ['identify', '-format', '%n\n', webpPath], { encoding: 'utf8' })
    .trim().split('\n').length
  const span = lottie.op - lottie.ip
  return Math.min(count - 1, Math.floor(((frame - lottie.ip) / span) * count))
}

mkdirSync(OUT, { recursive: true })
const scratch = mkdtempSync(join(tmpdir(), 'reaction-emoji-'))

for (const [name, cp, fixed] of EMOJI) {
  const json = await get(`${BASE}/${cp}/lottie.json`)
  const lottie = JSON.parse(json.toString('utf8'))
  writeFileSync(join(OUT, `${name}.json`), json)

  const webp = join(scratch, `${name}.webp`)
  writeFileSync(webp, await get(`${BASE}/${cp}/512.webp`))
  const frame = restFrame(lottie, fixed, name)
  const index = webpFrameAt(webp, frame, lottie)
  execFileSync('magick', [`${webp}[${index}]`, '-coalesce', '-resize', '96x96', '-strip', join(OUT, `${name}.png`)])
  console.log(`${name}: lottie frame ${frame} -> webp frame ${index}`)
}

writeFileSync(
  join(OUT, 'CREDITS.txt'),
  'Animated emoji: Noto by Google (https://googlefonts.github.io/noto-emoji-animation/),\n' +
    'licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/legalcode).\n' +
    'Resized to 96px PNG rest frames; Lottie files unmodified.\n',
)
