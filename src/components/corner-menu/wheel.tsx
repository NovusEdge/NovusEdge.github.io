import { AnimatePresence, motion, useIsPresent, type Variants } from 'framer-motion'
import { useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { arcPositions } from '../../lib/corner-menu'
import { prefersReducedMotion } from '../../lib/motion'
import type { Side } from '../../lib/pet/corners'
import { slab } from '../surfaces'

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

// Every distance is measured from the trigger's centre.
// At 108 four items sit 56px apart, which leaves the 56px selection ring clear of its neighbours.
const ITEM_RADIUS = 108
const RING = 56
const PLATE_RADIUS = 144
// The trigger's centre is 48px from both screen edges of its corner. The plate is cut on those two
// lines as well, so on a page that lifts the corner (--corner-lift) it rests on the strip below
// instead of covering it.
const EDGE = 48
const SHADOW_ROOM = 32
const TICK_STEP = 7.5
const TICK_RADIUS = 64

const INSTANT = { duration: 0 } as const
const ITEM_SPRING = { type: 'spring', stiffness: 520, damping: 30, mass: 0.9 } as const
const PLATE_SPRING = { type: 'spring', stiffness: 380, damping: 30 } as const
const SWING_SPRING = { type: 'spring', stiffness: 480, damping: 32 } as const

// Presentational only: CornerMenu owns state, keyboard handling and ARIA wiring. The parent is a
// 48px box with the trigger inside it.
export function Wheel(props: WheelProps) {
  return <AnimatePresence>{props.open && <Dial key="dial" {...props} />}</AnimatePresence>
}

function Dial({ items, activeIndex, side, caption, menuId, menuLabel, itemRef, onSelect, onActivate, onHover, onKeyDown }: WheelProps) {
  const reduce = prefersReducedMotion()
  const closing = !useIsPresent()
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const count = items.length
  const positions = arcPositions(count, ITEM_RADIUS, side)
  const selected = Math.min(hoverIndex ?? activeIndex, count - 1)
  const label = caption ?? items[selected]?.label ?? ''
  // Degrees from straight up, the same sweep arcPositions lays the items on.
  const itemAngles = items.map((_, i) => (count > 1 ? (90 * i) / (count - 1) : 0))

  const timed = <T,>(transition: T) => (reduce ? INSTANT : transition)

  const plate: Variants = {
    closed: { opacity: 0, scale: reduce ? 1 : 0.2, transition: timed({ duration: 0.18, ease: 'easeIn', delay: 0.04 }) },
    open: { opacity: 1, scale: 1, transition: timed({ ...PLATE_SPRING, opacity: { duration: 0.1 } }) },
  }
  const ticks: Variants = {
    closed: { opacity: 0, transition: timed({ duration: 0.08 }) },
    open: { opacity: 1, transition: timed({ duration: 0.2, delay: 0.14 }) },
  }
  const selector: Variants = {
    closed: { opacity: 0, scale: reduce ? 1 : 0.7, transition: timed({ duration: 0.08 }) },
    open: { opacity: 1, scale: 1, transition: timed({ ...ITEM_SPRING, delay: 0.12, opacity: { duration: 0.12, delay: 0.12 } }) },
  }
  const chip: Variants = {
    closed: { opacity: 0, y: reduce ? 0 : 6, transition: timed({ duration: 0.08 }) },
    open: { opacity: 1, y: 0, transition: timed({ duration: 0.18, ease: 'easeOut', delay: 0.16 }) },
  }
  const item = (index: number): Variants => {
    const { x, y } = positions[index]
    return {
      closed: {
        ...(reduce ? { x, y, scale: 1 } : { x: 0, y: 0, scale: 0.4 }),
        opacity: 0,
        transition: timed({ duration: 0.14, ease: 'easeIn', delay: (count - 1 - index) * 0.02 }),
      },
      open: {
        x,
        y,
        scale: 1,
        opacity: 1,
        transition: timed({ ...ITEM_SPRING, delay: 0.03 + index * 0.035, opacity: { duration: 0.12, delay: 0.03 + index * 0.035 } }),
      },
    }
  }

  return (
    <motion.div initial="closed" animate="open" exit="closed" className="absolute left-1/2 top-1/2 h-0 w-0">
      {/* Drawn once for the left corner and mirrored for the right. */}
      <div aria-hidden className="pointer-events-none absolute left-0 top-0" style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}>
        <div
          className="absolute overflow-hidden"
          style={{ left: -EDGE, top: -(PLATE_RADIUS + SHADOW_ROOM), width: EDGE + PLATE_RADIUS + SHADOW_ROOM, height: PLATE_RADIUS + SHADOW_ROOM + EDGE }}
        >
          <motion.div
            variants={plate}
            // A press on the plate would otherwise take focus off the current item.
            onMouseDown={(e) => e.preventDefault()}
            className={`pointer-events-auto absolute ring-1 ring-charcoal/[0.07] ${slab}`}
            style={{ left: EDGE - PLATE_RADIUS, top: SHADOW_ROOM, width: PLATE_RADIUS * 2, height: PLATE_RADIUS * 2, borderRadius: '50%' }}
          />
        </div>

        <motion.svg variants={ticks} width="1" height="1" className="absolute left-0 top-0 overflow-visible text-charcoal dark:text-bone">
          {Array.from({ length: 90 / TICK_STEP + 1 }, (_, k) => {
            const degrees = k * TICK_STEP
            const major = itemAngles.includes(degrees)
            const half = major ? 5 : 2.5
            const sin = Math.sin((degrees * Math.PI) / 180)
            const cos = Math.cos((degrees * Math.PI) / 180)
            return (
              <line
                key={degrees}
                x1={(TICK_RADIUS - half) * sin}
                y1={-(TICK_RADIUS - half) * cos}
                x2={(TICK_RADIUS + half) * sin}
                y2={-(TICK_RADIUS + half) * cos}
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity={major ? 0.35 : 0.18}
              />
            )
          })}
        </motion.svg>

        <motion.div variants={selector} className="absolute left-0 top-0 h-0 w-0">
          <motion.div initial={false} animate={{ rotate: itemAngles[selected] ?? 0 }} transition={timed(SWING_SPRING)} className="absolute left-0 top-0 h-0 w-0">
            <span className="absolute rounded-full border-2 border-gold" style={{ left: -RING / 2, top: -(ITEM_RADIUS + RING / 2), width: RING, height: RING }} />
            <span className="absolute rounded-full bg-gold" style={{ left: -1.5, top: -(TICK_RADIUS + 7), width: 3, height: 14 }} />
          </motion.div>
        </motion.div>
      </div>

      <div id={menuId} role="menu" aria-label={menuLabel} onKeyDown={onKeyDown} inert={closing}>
        {items.map((entry, i) => (
          <motion.button
            key={entry.id}
            ref={itemRef(i)}
            type="button"
            role="menuitem"
            aria-label={entry.label}
            tabIndex={i === activeIndex ? 0 : -1}
            onClick={() => onSelect(entry.id)}
            onPointerEnter={() => {
              setHoverIndex(i)
              onHover(entry.label)
            }}
            onPointerLeave={() => {
              setHoverIndex(null)
              onHover(null)
            }}
            onFocus={() => {
              // Arrow keys take the selection back from a pointer resting on another item.
              setHoverIndex(null)
              onActivate(i)
              onHover(entry.label)
            }}
            onBlur={() => onHover(null)}
            variants={item(i)}
            whileTap={reduce ? undefined : { scale: 0.92 }}
            // The gold ring marks focus, so the site-wide :focus-visible outline (unlayered CSS, hence the !) is off.
            className="absolute -left-[22px] -top-[22px] h-11 w-11 cursor-pointer rounded-full outline-none!"
          >
            <motion.span
              animate={{ scale: i === selected && !reduce ? 1.14 : 1 }}
              transition={timed(SWING_SPRING)}
              className={`flex h-full w-full items-center justify-center rounded-full transition-colors duration-150 motion-reduce:transition-none ${i === selected ? 'bg-gold/15' : 'bg-charcoal/[0.05] dark:bg-bone/[0.07]'}`}
            >
              <span className="relative flex">{entry.icon}</span>
            </motion.span>
          </motion.button>
        ))}
      </div>

      <motion.div aria-hidden variants={chip} className="pointer-events-none absolute h-0 w-0" style={{ bottom: PLATE_RADIUS + 10, [side]: -24 }}>
        <AnimatePresence initial={false}>
          <motion.span
            key={label}
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -4 }}
            transition={timed({ duration: 0.14, ease: 'easeOut' })}
            // The hairline keeps the chip's edge on pages that stay dark in the light theme (portfolio).
            className={`absolute bottom-0 ${side === 'left' ? 'left-0' : 'right-0'} max-w-[calc(100vw-3rem)] truncate rounded-[9px] bg-charcoal px-2.5 py-2 font-mono text-[11px] uppercase leading-none tracking-wider text-bone shadow-md ring-1 ring-bone/20 dark:bg-bone dark:text-charcoal dark:ring-charcoal/15`}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
