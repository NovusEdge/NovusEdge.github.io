// Ported from GraphTable in shadcn-labs/mdxcn (MIT, Copyright (c) 2026 Keshav Bagaade), trimmed to
// the props a post uses and recoloured with the site tokens. The frame is graph-frame.tsx.
import { motion, useReducedMotion } from 'framer-motion'
import { GraphFrame, Rule, RuleY, accent } from './graph-frame'

type Align = 'left' | 'right'
type Table = { title?: string; headers: string[]; align: Align[]; rows: string[][]; footer?: string[] }

const cells = (line: string) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const isRule = (line: string) => /^\|?(\s*:?-{3,}:?\s*\|?)+$/.test(line)

// A pipe table; an optional `# title` line above it, and a second separator line before the footer row.
export function parseGraphTable(src: string): Table {
  const lines = src.split('\n').map((l) => l.trim()).filter(Boolean)
  const title = lines[0]?.startsWith('# ') ? lines.shift()!.slice(2) : undefined
  const [head = '', rule = '', ...rest] = lines
  const cut = rest.findIndex(isRule)
  return {
    title,
    headers: cells(head),
    align: cells(rule).map((c) => (c.endsWith(':') ? 'right' : 'left')),
    rows: (cut < 0 ? rest : rest.slice(0, cut)).map(cells),
    footer: cut < 0 || !rest[cut + 1] ? undefined : cells(rest[cut + 1]),
  }
}

export function GraphTable({ src }: { src: string }) {
  const { title, headers, align, rows, footer } = parseGraphTable(src)
  const reduce = useReducedMotion()
  const right = (i: number) => (align[i] ?? (i === 0 ? 'left' : 'right')) === 'right'
  const side = (i: number) => (right(i) ? 'text-right tabular-nums' : 'text-left')
  // Text columns after the first wrap so the number columns still fit a 390px phone without scrolling.
  const wrap = (i: number) => (i > 0 && !right(i) ? 'whitespace-normal' : 'whitespace-nowrap')

  return (
    <GraphFrame title={title} className="text-[11px] sm:text-[13px]">
      <div className="overflow-x-auto overflow-y-hidden px-2 py-6 sm:px-6 sm:py-8">
        <table className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} className={`relative whitespace-nowrap px-1.5 pb-3 font-normal text-charcoal/60 sm:px-3 dark:text-bone/60 ${side(i)}`}>
                  {i > 0 ? <RuleY /> : null}
                  {h}
                </th>
              ))}
            </tr>
            <tr>
              <th colSpan={headers.length} className="p-0">
                <Rule />
              </th>
            </tr>
          </thead>
          <motion.tbody
            initial={reduce ? false : 'hidden'}
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } }}
          >
            {rows.map((row, r) => (
              <motion.tr
                key={r}
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } } }}
              >
                {row.map((c, i) => (
                  <td key={i} className={`relative px-1.5 py-2.5 sm:px-3 ${wrap(i)} ${side(i)}`}>
                    {i > 0 ? <RuleY /> : null}
                    {c}
                  </td>
                ))}
              </motion.tr>
            ))}
          </motion.tbody>
          {footer ? (
            <tfoot>
              <tr>
                <td colSpan={headers.length} className="pt-2 pb-3">
                  <Rule />
                </td>
              </tr>
              <tr>
                {footer.map((c, i) => (
                  <td key={i} className={`relative whitespace-nowrap px-1.5 pt-1 font-semibold sm:px-3 ${accent} ${side(i)}`}>
                    {i > 0 ? <RuleY /> : null}
                    {c}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </GraphFrame>
  )
}
