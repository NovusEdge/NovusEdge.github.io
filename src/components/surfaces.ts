// Shared classes for the floating chrome (nav, listen bar) and its primary buttons, taken from
// askfolo.com's nav: a squared slab with a soft drop shadow, and a filled ink button for the one
// action that matters, squared to match the slab rather than askfolo's round pill. The paper pages in global.css repaint .bg-charcoal and .dark:bg-bone
// inside header.fixed, so the filled pill follows their ink there.

export const slab =
  'rounded-[14px] bg-bone text-charcoal shadow-[0_1px_2px_rgba(26,26,26,.06),0_10px_28px_-10px_rgba(26,26,26,.22)] dark:bg-charcoal dark:text-bone dark:shadow-[0_1px_2px_rgba(0,0,0,.3),0_10px_28px_-10px_rgba(0,0,0,.6)] dark:ring-1 dark:ring-bone/10'

export const filledButton =
  'filled-pill cursor-pointer rounded-[10px] bg-charcoal text-bone transition-[background-color,transform] duration-200 hover:bg-charcoal/85 active:translate-y-px dark:bg-bone dark:text-charcoal dark:hover:bg-bone/85'
