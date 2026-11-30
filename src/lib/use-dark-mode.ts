import { useEffect, useState } from 'react'

// Follows the `dark` class the header toggles on <html>. False on the first render,
// so anything that reads it must already be client-only.
export function useDarkMode() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const check = () => setDark(document.documentElement.classList.contains('dark'))
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}
