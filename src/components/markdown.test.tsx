import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Markdown } from './markdown'
import continuityPost from '../content/blog/true-intelligence-needs-continuity.md?raw'

const render = (md: string) => renderToStaticMarkup(<Markdown>{md}</Markdown>)

describe('Markdown', () => {
  it('renders status:<tone> inline code as a pill and leaves unknown tones as code', () => {
    const html = render('`status:wait Lean, pending` and `status:nope x`')
    expect(html).toContain('rounded-full')
    expect(html).toContain('>Lean, pending</span>')
    expect(html).toContain('<code>status:nope x</code>')
  })

  it('styles a blockquote opening with a curly quote as a pull quote, and plain ones as normal', () => {
    expect(render('> “Flew, and danced.”\n>\n> — Alpöge')).toMatch(/<blockquote class="[^"]*border-gold/)
    expect(render('> plain quote')).toContain('<blockquote>')
  })

  it('renders a blockquote opening with a [label](#aside) link as a side note with the label as its kicker', () => {
    const html = render('> [To be fair](#aside) Sales matter.')
    expect(html).toMatch(/<aside[^>]*>\s*<p><span[^>]*>To be fair<\/span> Sales matter\.<\/p>\s*<\/aside>/)
    expect(html).not.toContain('href="#aside"')
  })

  it('renders a graph-table fence as a framed table with a title, aligned columns and a footer row', () => {
    const html = render(
      ['```graph-table', '# usage', '| Month | Cost |', '|---|---:|', '| 2026-09 | $1.00 |', '|---|---:|', '| Total | $1.00 |', '```'].join('\n'),
    )
    expect(html).toContain('[ usage ]')
    expect(html).toMatch(/<th[^>]*text-right[^>]*>.*Cost<\/th>/)
    expect(html).toMatch(/<tfoot>.*Total.*<\/tfoot>/)
    expect(html).not.toContain('<pre>')
  })

  it('renders an agent-figure fence as the named figure, whole and with a text alternative', () => {
    const html = render(['```agent-figure', 'guess-vs-idk', '```'].join('\n'))
    expect(html).toContain('[ expected points at 30% sure ]')
    expect(html).toMatch(/class="sr-only">Expected points for a model that is 30% sure/)
    expect(html).toContain('+0.3')
    expect(html).toContain('−0.4')
    expect(html).not.toContain('<pre>')
  })

  it('renders a continuity-figure fence as the named figure, on its last beat and with a text alternative', () => {
    const html = render(['```continuity-figure', 'two-numbers', '```'].join('\n'))
    expect(html).toContain('[ two numbers per memory ]')
    expect(html).toMatch(/class="sr-only">A claim is heard eight times/)
    // All eight hearings are in: availability counts each one, belief only the two sources.
    expect(html).toMatch(/cf-count">8<.*cf-count">2</)
    expect(html).not.toContain('<pre>')
  })

  // A fence that names no figure renders nothing, so a typo in the post would drop a figure silently.
  it('resolves every continuity-figure fence in the continuity post', () => {
    const fences = continuityPost.match(/^```continuity-figure$/gm) ?? []
    expect(fences.length).toBeGreaterThan(0)
    expect(render(continuityPost).match(/class="graph-frame/g)).toHaveLength(fences.length)
  })
})
