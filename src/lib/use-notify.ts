import { useCallback, useEffect, useState } from 'react'
import { useHydrated } from './use-hydrated'
import { applicationServerKey, pushSupport, registerSubscription, registerWorker, removeSubscription, syncIfDue } from './notify'

export type NotifyPhase = 'loading' | 'off' | 'asking' | 'on' | 'blocked' | 'ios-browser' | 'none'

// `active` is true while the pop-up or the bell panel is on screen: the service worker
// registers then, so the yes click can call subscribe() with no await before it (Safari).
export function useNotify(active: boolean) {
  const hydrated = useHydrated()
  const [phase, setPhase] = useState<NotifyPhase>('loading')
  const [reg, setReg] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (!hydrated) return
    const support = pushSupport(navigator, window)
    if (support !== 'ok') return setPhase(support)
    if (Notification.permission === 'denied') return setPhase('blocked')
    let live = true
    navigator.serviceWorker
      .getRegistration('/')
      .then(async (existing) => {
        const sub = await existing?.pushManager.getSubscription()
        if (!live) return
        if (existing?.active) setReg(existing)
        if (sub) void syncIfDue(sub.endpoint)
        setPhase(sub ? 'on' : 'off')
      })
      .catch(() => live && setPhase('none'))
    return () => {
      live = false
    }
  }, [hydrated])

  useEffect(() => {
    if (!active || reg || phase !== 'off') return
    registerWorker().then(setReg, () => setPhase('none'))
  }, [active, reg, phase])

  const turnOn = useCallback(() => {
    if (!reg) return
    setPhase('asking')
    reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey() }).then(
      (sub) => {
        setPhase('on')
        return registerSubscription(sub.endpoint, location.pathname).catch(() => {})
      },
      () => setPhase(Notification.permission === 'denied' ? 'blocked' : 'off'),
    )
  }, [reg])

  const turnOff = useCallback(async () => {
    // reg is null when a subscription exists but its worker was not active at load.
    const current = reg ?? (await navigator.serviceWorker.getRegistration('/'))
    const sub = await current?.pushManager.getSubscription()
    if (sub) await removeSubscription(sub)
    setPhase('off')
  }, [reg])

  return { phase, ready: reg !== null, turnOn, turnOff }
}
