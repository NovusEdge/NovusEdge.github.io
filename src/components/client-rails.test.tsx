import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { SideFlourish, MarginQuote } from './side-flourish'
import { TableOfContents } from './table-of-contents'
import { FloatingPill } from './inline-blips'
import { GridIndex } from './grid-index'
import { SeasonalSnow } from './seasonal-snow'
import { ReactionsPill } from './reactions-pill'

const CONTENT = '## One\n\n## Two\n\n## Three\n'
const HEADS = [{ id: 'one', n: '01', text: 'One', line: 1 }, { id: 'two', n: '02', text: 'Two', line: 3 }]

const rails: [string, ReactNode][] = [
  ['SideFlourish', <SideFlourish variant={2} heroGate />],
  ['SideFlourish without the hero gate', <SideFlourish variant={0} />],
  ['MarginQuote', <MarginQuote lines={['a', 'b']} translation="ab" />],
  ['TableOfContents', <TableOfContents content={CONTENT} />],
  ['FloatingPill', <FloatingPill />],
  ['GridIndex', <GridIndex heads={HEADS} />],
  ['SeasonalSnow', <SeasonalSnow />],
  ['ReactionsPill', <ReactionsPill slug="x" lift={0} />],
]

const render = (node: ReactNode) => renderToString(<StaticRouter location="/blog/x/">{node}</StaticRouter>)

// The prerender has no document and the hydrating browser does. A component whose first render
// depends on that difference (a portal gated on `typeof document`) fails hydration with React #418.
describe('client-only rails', () => {
  afterEach(() => {
    delete (globalThis as { document?: unknown }).document
  })

  it.each(rails)('%s renders the same first pass with or without a document', (_, node) => {
    const prerendered = render(node)
    ;(globalThis as { document?: unknown }).document = { body: {}, documentElement: { classList: { contains: () => false } } }
    expect(render(node)).toBe(prerendered)
  })
})
