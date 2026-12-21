import { useCallback, useEffect, useState } from 'react'
import { useHydrated } from './use-hydrated'
import { applicationServerKey, deleteEndpoint, pushSupport, putEndpoint, rememberLocale, syncIfDue } from './notify'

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
    navigator.serviceWorker.getRegistration('/').then(async (existing) => {
      const sub = await existing?.pushManager.getSubscription()
      if (!live) return
      if (existing) setReg(existing)
      if (sub) void syncIfDue(sub.endpoint)
      setPhase(sub ? 'on' : 'off')
    })
    return () => {
      live = false
    }
  }, [hydrated])

  useEffect(() => {
    if (!active || reg || phase !== 'off') return
    navigator.serviceWorker.register('/sw.js').then(setReg, () => setPhase('none'))
  }, [active, reg, phase])

  const turnOn = useCallback(() => {
    if (!reg) return
    setPhase('asking')
    reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey() }).then(
      async (sub) => {
        setPhase('on')
        await rememberLocale(location.pathname)
        if (await putEndpoint(sub.endpoint)) localStorage.setItem('notify-synced', String(Date.now()))
      },
      () => setPhase(Notification.permission === 'denied' ? 'blocked' : 'off'),
    )
  }, [reg])

  const turnOff = useCallback(async () => {
    const sub = await reg?.pushManager.getSubscription()
    if (sub) {
      await deleteEndpoint(sub.endpoint)
      await sub.unsubscribe()
    }
    setPhase('off')
  }, [reg])

  return { phase, ready: reg !== null, turnOn, turnOff }
}
