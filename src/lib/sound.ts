import { bind, play, setEnabled, setTheme, unlock, type PlayOptions, type SoundName, type ThemeName } from 'cuelume'

const ENABLED_KEY = 'sound-enabled'
const THEME_KEY = 'sound-theme'
const MARKED =
  '[data-cuelume-tap],[data-cuelume-select],[data-cuelume-toggle],[data-cuelume-open],[data-cuelume-close],[data-cuelume-navigate],[data-cuelume-type]'
const CONTROLS =
  'summary, button, a[href], select, input[type="checkbox"], input[type="radio"], [role="button"], [role="tab"], [role="switch"], [role="option"], [role="menuitem"], [role="radio"]'
const TEXT_FIELDS = 'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="url"]'

type Cue = [SoundName, PlayOptions?]

export const soundEnabled = () => localStorage.getItem(ENABLED_KEY) !== 'off'
export const soundTheme = () => (localStorage.getItem(THEME_KEY) as ThemeName | null) ?? 'mech'

export function setSound(on: boolean) {
  localStorage.setItem(ENABLED_KEY, on ? 'on' : 'off')
  setEnabled(on)
  // Some browsers start audio only inside the gesture that asks for it.
  if (on) void unlock()
}

export function setSoundTheme(theme: ThemeName) {
  localStorage.setItem(THEME_KEY, theme)
  setTheme(theme)
}

// Picks a cue from what the control is, so pages get the right sound without marking every element.
// A control carrying its own data-cuelume-* attribute is left to bind().
function cueForClick(control: Element): Cue | null {
  if (control instanceof HTMLSelectElement) return null // sounds on change, not on opening the list

  if (control.matches('summary')) {
    // The click arrives before <details> flips, so open is still the old state.
    return [(control.parentElement as HTMLDetailsElement | null)?.open ? 'close' : 'open', { emphasis: 'subtle' }]
  }
  const expanded = control.getAttribute('aria-expanded')
  if (expanded !== null) return [expanded === 'true' ? 'close' : 'open']

  if (control instanceof HTMLInputElement && control.type === 'checkbox') {
    return ['toggle', { direction: control.checked ? 'forward' : 'back' }]
  }
  const pressed = control.getAttribute('aria-pressed') ?? (control.matches('[role="switch"]') ? control.getAttribute('aria-checked') : null)
  if (pressed !== null) return ['toggle', { direction: pressed === 'true' ? 'back' : 'forward' }]

  if (control.matches('input[type="radio"], [role="tab"], [role="option"], [role="menuitem"], [role="radio"]')) return ['select']

  const name = `${control.getAttribute('aria-label') ?? ''} ${control.getAttribute('title') ?? ''} ${control.textContent ?? ''}`.toLowerCase()
  if (/\bcop(y|ied)\b/.test(name)) return ['success', { emphasis: 'subtle' }]
  if (/\b(close|dismiss)\b/.test(name)) return ['close']

  if (control instanceof HTMLAnchorElement) {
    // A same-origin link changes the route, and the route change plays navigate.
    if (control.origin === location.origin && !control.target) return null
    return ['tap']
  }
  const isPrimary = control instanceof HTMLButtonElement && control.type === 'submit'
  return ['tap', isPrimary ? undefined : { emphasis: 'subtle' }]
}

function onClick(event: MouseEvent) {
  const control = (event.target as Element | null)?.closest?.(CONTROLS)
  if (!control || control.closest(MARKED)) return
  const cue = cueForClick(control)
  if (cue) play(...cue)
}

function onChange(event: Event) {
  const field = event.target as Element | null
  if (field instanceof HTMLSelectElement && !field.closest(MARKED)) play('select')
}

// bind() shapes each keystroke by its key, so text fields are handed to it instead of played from here.
function onFocus(event: FocusEvent) {
  const field = event.target as Element | null
  if (field?.matches?.(TEXT_FIELDS) && !field.closest(MARKED)) field.setAttribute('data-cuelume-type', '')
}

let wentBack = false
const onPopState = () => {
  wentBack = true
}

/** The route changed. Back and forward buttons play the whoosh falling instead of rising. */
export function playRouteChange() {
  play('navigate', { emphasis: 'subtle', direction: wentBack ? 'back' : 'forward' })
  wentBack = false
}

export function startSound(): () => void {
  setTheme(soundTheme())
  setEnabled(soundEnabled())
  const unbind = bind()
  document.addEventListener('click', onClick)
  document.addEventListener('change', onChange)
  document.addEventListener('focusin', onFocus)
  addEventListener('popstate', onPopState)
  return () => {
    unbind()
    document.removeEventListener('click', onClick)
    document.removeEventListener('change', onChange)
    document.removeEventListener('focusin', onFocus)
    removeEventListener('popstate', onPopState)
  }
}
