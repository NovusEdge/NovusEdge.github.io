import { ClipboardCheck, FileText, Laugh, ListChecks, Microscope, Palette, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { STACK, DEPTH, PROJECTS, type Depth, type Tech } from './data'

// Same hubs and members as graph.tsx. They are ordered shortest stack first, so the skyline rises
// to the right and the top-left stays free for the title and the project chips.
// `tools` name STACK items; `practices` are keys under stack.nodes, with no logo and no depth rating.
const HUBS: { hub: string; tools: string[]; practices: string[]; wide?: boolean }[] = [
  { hub: 'chaos', tools: [], practices: ['ricing', 'jokeRepos'] },
  { hub: 'hardware', tools: ['ESP32', 'Raspberry Pi', 'Arduino', 'C'], practices: [] },
  { hub: 'research', tools: [], practices: ['papers', 'preregistration', 'probing', 'fineTuning', 'evals'] },
  { hub: 'autonomy', tools: ['MCP', 'Cedar', 'Stripe', 'SQLite', 'Datasette'], practices: [] },
  { hub: 'web', tools: ['React', 'Expo', 'Tailwind', 'Vite', 'GSAP', 'WebGL', 'WASM', 'Godot'], practices: [] },
  { hub: 'ai', tools: ['Claude', 'Python', 'Gemini', 'Qwen', 'PyTorch', 'HuggingFace', 'Ollama', 'LangChain', 'ElevenLabs', 'Qdrant', 'Neo4j', 'Redis', 'LiteLLM', 'Pydantic AI'], practices: [] },
  { hub: 'craft', tools: ['Rust', 'Go', 'TypeScript', 'JavaScript', 'Lua', 'C#', 'Linux', 'Docker', 'QEMU', 'Nix', 'Cloudflare', 'Tailscale', 'Neovim', 'Git', 'Postgres', 'uv', 'Ruff', 'mypy'], practices: [], wide: true },
]

const PRACTICE_GLYPH: Record<string, LucideIcon> = {
  ricing: Palette,
  jokeRepos: Laugh,
  papers: FileText,
  preregistration: ClipboardCheck,
  probing: Microscope,
  fineTuning: SlidersHorizontal,
  evals: ListChecks,
}

const NAME2TECH = new Map(STACK.flatMap((g) => g.items.map((t) => [t.name, t] as const)))
const DEPTHS: Depth[] = ['daily', 'comfortable', 'dabbling']

// `size` picks the slab thickness. A practice has no depth, so it takes the middle size.
export type Slab = { id: string; label: string; hub: string; size: Depth; depth?: Depth; tech?: Tech; Glyph?: LucideIcon }
export type Tower = { hub: string; label: string; note: string; wide: boolean; slabs: Slab[] }

export function buildTowers(t: (key: string) => string): Tower[] {
  return HUBS.map((h) => {
    const tools: Slab[] = h.tools.map((name) => {
      const depth = DEPTH[name] ?? 'dabbling'
      return { id: name, label: name, hub: h.hub, size: depth, depth, tech: NAME2TECH.get(name) }
    })
    const practices: Slab[] = h.practices.map((key) => ({
      id: `${h.hub}:${key}`,
      label: t(`stack.nodes.${key}`),
      hub: h.hub,
      size: 'comfortable',
      Glyph: PRACTICE_GLYPH[key],
    }))
    // most-used first: the bottom of a stack on the wide layout, the top of the list on phones
    const slabs = DEPTHS.flatMap((d) => [...tools, ...practices].filter((s) => s.size === d))
    return { hub: h.hub, label: t(`stack.hubs.${h.hub}`), note: t(`stack.hubNotes.${h.hub}`), wide: !!h.wide, slabs }
  })
}

// A project connects the tools it ships. Tools that have no slab (Memgraph, npm, RF...) drop out.
const ON_MAP = new Set(HUBS.flatMap((h) => h.tools))
export const BUILDS = PROJECTS.map((p) => ({ slug: p.slug, name: p.name, tools: p.tech.filter((n) => ON_MAP.has(n)) }))
export const SHIPS_IN = new Map<string, string[]>()
export const COUSED = new Map<string, Set<string>>()
for (const b of BUILDS)
  for (const tool of b.tools) {
    SHIPS_IN.set(tool, [...(SHIPS_IN.get(tool) ?? []), b.slug])
    const mates = COUSED.get(tool) ?? new Set<string>()
    for (const other of b.tools) if (other !== tool) mates.add(other)
    COUSED.set(tool, mates)
  }
export const HUB_OF = new Map(HUBS.flatMap((h) => h.tools.map((name) => [name, h.hub] as const)))

export const SLAB_H: Record<Depth, number> = { daily: 44, comfortable: 32, dabbling: 24 }
const ROW_GAP = 3
const MARGIN = 112 // clears the stack page's edge switchers
const TOP = 108 // below the nav pill
const BELOW = 200 // hub names, then clear air above the desk sprite in the bottom-left corner
const MAX_COL = 168
const MIN_SCALE = 0.8 // below this the thinnest slab cannot hold a 12px name
const MAX_SCALE = 1.45
const NARROW_COL = 135 // under this a column gives every spare pixel to the tool name

const stackHeight = (slabs: Slab[], scale: number) =>
  slabs.reduce((sum, s) => sum + Math.round(SLAB_H[s.size] * scale), 0) + ROW_GAP * Math.max(0, slabs.length - 1)

// Bottom-up piles. A wide tower splits its slabs into two piles of near-equal height, so both
// still run from most-used at the bottom to least-used on top.
function pilesOf(tower: Tower): Slab[][] {
  if (!tower.wide) return [tower.slabs]
  let split = 1
  const lean = (k: number) => Math.abs(stackHeight(tower.slabs.slice(0, k), 1) - stackHeight(tower.slabs.slice(k), 1))
  for (let k = 2; k < tower.slabs.length; k++) if (lean(k) < lean(split)) split = k
  return [tower.slabs.slice(0, split), tower.slabs.slice(split)]
}

// Slabs sit a few px off true, like a pile stacked by hand: a stable per-name offset in [-reach, reach].
const jitterOf = (id: string, reach: number) => ([...id].reduce((sum, ch, i) => sum + ch.charCodeAt(0) * (i + 3), 0) % (reach * 2 + 1)) - reach

export type Rect = { x: number; y: number; w: number; h: number }
export type Placed = Rect & { slab: Slab; tower: number; row: number }
export type Layout = {
  height: number
  ground: number
  scale: number
  left: number
  right: number
  titleW: number
  chips: { left: number; width: number }
  towers: { x: number; w: number; top: number }[]
  placed: Placed[]
}

export function layoutTowers(towers: Tower[], width: number, viewportH: number): Layout {
  const gap = width < 1400 ? 12 : width < 1560 ? 20 : 28
  const inner = 4
  const columns = towers.reduce((n, t) => n + (t.wide ? 2 : 1), 0)
  const wideCount = towers.filter((t) => t.wide).length
  const fixed = gap * (towers.length - 1) + inner * wideCount
  const colW = Math.min(MAX_COL, (width - MARGIN * 2 - fixed) / columns)
  const jitter = colW < NARROW_COL ? 2 : 4
  const span = colW * columns + fixed
  const left = Math.round((width - span) / 2)

  const piles = towers.map(pilesOf)
  const tallest = (scale: number) => Math.max(...piles.flat().map((pile) => stackHeight(pile, scale)))
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, (viewportH - BELOW - TOP) / tallest(1)))
  // a short window keeps the minimum scale and scrolls, instead of shrinking names below 12px
  const height = Math.max(viewportH, TOP + tallest(scale) + BELOW)
  const ground = height - BELOW

  const placed: Placed[] = []
  const spans: Layout['towers'] = []
  let x = left
  towers.forEach((tower, ti) => {
    const w = colW * piles[ti].length + inner * (piles[ti].length - 1)
    let top = ground
    piles[ti].forEach((pile, pi) => {
      let y = ground
      pile.forEach((slab, row) => {
        const h = Math.round(SLAB_H[slab.size] * scale)
        y -= h
        placed.push({ slab, tower: ti, row, x: x + pi * (colW + inner) + jitter + jitterOf(slab.id, jitter), y, w: colW - jitter * 2, h })
        top = Math.min(top, y)
        y -= ROW_GAP
      })
    })
    spans.push({ x, w, top })
    x += w + gap
  })

  // The title sits over the first two (short) stacks; the chips fill the gap up to the first stack
  // tall enough to reach into the header band (caption plus about four rows of chips).
  const titleW = Math.min(360, spans[1].x + spans[1].w - left)
  const headerBottom = TOP + 200
  const firstTall = spans.find((s) => s.top < headerBottom)
  const chipsLeft = left + titleW + 44
  const chipsRight = (firstTall?.x ?? left + span + 32) - 32
  return { height, ground, scale, left, right: left + span, titleW, chips: { left: chipsLeft, width: chipsRight - chipsLeft }, towers: spans, placed }
}

export type ChipAnchor = { x: number; top: number; bottom: number }

// A thread leaves a project chip vertically, from the edge that faces the slab, and lands
// horizontally on the slab's near side.
export function threadPath(chip: ChipAnchor, slab: Rect): string {
  const fromLeft = chip.x < slab.x + slab.w / 2
  const ex = fromLeft ? slab.x : slab.x + slab.w
  const ey = slab.y + slab.h / 2
  const sy = ey < chip.bottom ? chip.top : chip.bottom
  const reach = Math.max(36, Math.abs(ex - chip.x) * 0.55) * (fromLeft ? 1 : -1)
  const n = (v: number) => Math.round(v * 10) / 10
  return `M${n(chip.x)},${n(sy)} C${n(chip.x)},${n(sy + (ey - sy) * 0.72)} ${n(ex - reach)},${n(ey)} ${n(ex)},${n(ey)}`
}
