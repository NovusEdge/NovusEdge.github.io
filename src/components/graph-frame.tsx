// Ported from graph-frame in shadcn-labs/mdxcn (MIT, Copyright (c) 2026 Keshav Bagaade), trimmed to
// the dashed frame, its corner marks and the title on the top edge, and recoloured with the site
// tokens. The dashed lines and the --graph-* colours are .graph-* in global.css.
import type { ComponentProps, ReactNode } from 'react'

// Sits on the frame's edge and paints the page colour behind itself, so the dashes stop either side of it.
export const onEdge = 'absolute z-10 bg-bone dark:bg-charcoal'
export const muted = 'text-charcoal/60 dark:text-bone/60'
export const accent = 'text-[var(--graph-accent)]'

const CORNERS = [
  'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
  'top-0 right-0 translate-x-1/2 -translate-y-1/2',
  'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
  'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
]

export const RuleY = ({ className = 'inset-y-0 left-0' }: { className?: string }) => (
  <span aria-hidden="true" className={`graph-rule-y pointer-events-none absolute ${className}`} />
)
export const Rule = () => <div aria-hidden="true" className="graph-rule w-full" />

export function GraphFrame({ title, className = '', children, ...rest }: { title?: string; children: ReactNode } & ComponentProps<'figure'>) {
  return (
    <figure {...rest} className={`graph-frame not-prose relative my-10 w-full font-mono text-charcoal dark:text-bone ${className}`}>
      {title ? (
        <figcaption className={`${onEdge} ${accent} top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap px-2.5 uppercase tracking-wide`}>
          [ {title} ]
        </figcaption>
      ) : null}
      {CORNERS.map((at) => (
        <span key={at} aria-hidden="true" className={`${onEdge} pointer-events-none flex size-4 select-none items-center justify-center leading-none text-charcoal/35 dark:text-bone/30 ${at}`}>
          +
        </span>
      ))}
      {children}
    </figure>
  )
}
