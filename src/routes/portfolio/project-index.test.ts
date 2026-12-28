import { describe, expect, it } from 'vitest'
import type { TFunction } from 'i18next'
import type { Project } from '../../content/projects'
import { visibleGroups } from './project-index'

const project = (slug: string, phase: Project['phase'], tags: Project['tags'], tech: string[]): Project => ({
  slug, title: slug, year: '2026', group: 'shipped', phase, tags, tech, description: '', links: [], body: '',
})

describe('visibleGroups', () => {
  it('needs both the tag and the search term, drops emptied groups and keeps the list order of groups', () => {
    const list = [
      project('old', 'chaos-era', ['security'], ['Rust']),
      project('wrong-language', 'building', ['security'], ['Go']),
      project('wrong-tag', 'on-ice', ['systems'], ['Rust']),
      project('new', 'shipped', ['security'], ['Rust']),
    ]
    const t = ((key: string) => key) as unknown as TFunction

    const groups = visibleGroups(list, ' RUST ', 'security', t)

    expect(groups.map((group) => [group.phase, group.items.map((p) => p.slug)])).toEqual([
      ['shipped', ['new']],
      ['chaos-era', ['old']],
    ])
  })
})
