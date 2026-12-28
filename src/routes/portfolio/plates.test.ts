import { describe, expect, it } from 'vitest'
import { projects } from '../../content/projects'
import type { Runtime } from '../../lib/serum-host'
import { PLATES } from './plates'

const runtimes = import.meta.glob<Runtime>('../../../public/assets/portfolio/plates/*.json', { eager: true, import: 'default' })
const stills = Object.keys(import.meta.glob('../../../public/assets/portfolio/plates/*.webp'))
const asset = (name: string) => `../../../public/assets/portfolio/plates/${name}`

describe('PLATES', () => {
  it.each(Object.entries(PLATES))('%s has a project, its shader files and only real parameters', (slug, plate) => {
    expect(projects.map((p) => p.slug)).toContain(slug)
    expect(stills).toContain(asset(`${plate.shader}.webp`))
    const runtime = runtimes[asset(`${plate.shader}.json`)]
    expect(runtime, `${plate.shader}.json`).toBeDefined()
    const colourFields = runtime.layout.filter((f) => f.type === 'vec3f').map((f) => f.key)
    expect(colourFields).toEqual(expect.arrayContaining(Object.keys(plate.colors)))
    const settingFields = runtime.layout.filter((f) => f.type !== 'vec3f').map((f) => f.key)
    expect(settingFields).toEqual(expect.arrayContaining(Object.keys(plate.settings ?? {})))
  })
})
