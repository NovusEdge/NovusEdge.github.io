import type { KeyboardEvent, ReactNode, Ref } from 'react'
import { arcPositions } from '../../lib/corner-menu'
import type { Side } from '../../lib/pet/corners'

export type WheelItem = { id: string; label: string; icon: ReactNode }

export type WheelProps = {
  items: WheelItem[]
  activeIndex: number
  open: boolean
  side: Side
  // Text for the label chip: the hovered or focused item's name, or the "Link copied" notice.
  caption: string | null
  menuId: string
  menuLabel: string
  itemRef: (index: number) => Ref<HTMLButtonElement>
  onSelect: (id: string) => void
  onActivate: (index: number) => void
  onHover: (label: string | null) => void
  onKeyDown: (e: KeyboardEvent) => void
}

// Presentational only: CornerMenu owns state, keyboard handling and ARIA wiring. Items are absolutely
// positioned from the trigger's centre; the parent is a 48px box with the trigger inside it.
export function Wheel({ items, activeIndex, open, side, caption, menuId, menuLabel, itemRef, onSelect, onActivate, onHover, onKeyDown }: WheelProps) {
  if (!open) return null
  const positions = arcPositions(items.length, 92, side)
  return (
    <>
      <div id={menuId} role="menu" aria-label={menuLabel} onKeyDown={onKeyDown}>
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={itemRef(i)}
            type="button"
            role="menuitem"
            aria-label={item.label}
            tabIndex={i === activeIndex ? 0 : -1}
            onClick={() => onSelect(item.id)}
            onPointerEnter={() => onHover(item.label)}
            onPointerLeave={() => onHover(null)}
            onFocus={() => {
              onActivate(i)
              onHover(item.label)
            }}
            onBlur={() => onHover(null)}
            style={{ transform: `translate(${positions[i].x}px, ${positions[i].y}px)` }}
            className="absolute left-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-full border border-charcoal/20 bg-bone shadow-lg ring-2 ring-transparent hover:ring-gold focus-visible:outline-none focus-visible:ring-gold dark:border-bone/20 dark:bg-charcoal"
          >
            <span className="relative flex">{item.icon}</span>
          </button>
        ))}
      </div>
      {caption && (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-xs uppercase tracking-wider ${side === 'left' ? 'left-[calc(24px+114px+8px)]' : 'right-[calc(24px+114px+8px)]'}`}
        >
          {caption}
        </span>
      )}
    </>
  )
}
