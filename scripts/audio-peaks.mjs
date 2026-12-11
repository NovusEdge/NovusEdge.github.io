// Writes <name>.peaks.json beside each narration, which the listen bar draws as the whole-file
// waveform while someone seeks. Precomputed because decoding a 15-minute narration in the
// browser means ~300 MB of samples, which phones choke on. Rerun after replacing a recording.
//
//   node scripts/audio-peaks.mjs public/assets/blog/<slug>.mp3 [...more]
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const BARS = 160
const RATE = 8000

const files = process.argv.slice(2)
if (!files.length) {
  console.error('usage: node scripts/audio-peaks.mjs <audio file>...')
  process.exit(1)
}

for (const file of files) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], {
    maxBuffer: 1 << 30,
  })
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.byteLength >> 1)
  const size = Math.max(1, Math.floor(samples.length / BARS))
  const rms = []
  for (let b = 0; b < BARS; b++) {
    const start = b * size
    const end = Math.min(samples.length, start + size)
    let sum = 0
    for (let i = start; i < end; i++) sum += samples[i] * samples[i]
    rms.push(Math.sqrt(sum / Math.max(1, end - start)))
  }
  const loudest = Math.max(...rms) || 1
  const peaks = rms.map((v) => Math.round((v / loudest) * 100) / 100)
  const out = file.replace(/\.[^.]+$/, '.peaks.json')
  writeFileSync(out, JSON.stringify(peaks) + '\n')
  console.log(`${out}: ${BARS} bars from ${(samples.length / RATE).toFixed(1)}s`)
}
