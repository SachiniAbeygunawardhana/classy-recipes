import { useCallback, useEffect, useRef, useState } from 'react'

/** Keeps the screen on while cooking (where the browser supports the Wake Lock API). */
export function useWakeLock() {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator
  const [active, setActive] = useState(false)
  const lock = useRef<WakeLockSentinel | null>(null)

  const request = useCallback(async () => {
    try {
      lock.current = await navigator.wakeLock.request('screen')
      setActive(true)
      lock.current.addEventListener('release', () => setActive(false))
    } catch {
      setActive(false)
    }
  }, [])

  const toggle = useCallback(() => {
    if (lock.current && !lock.current.released) {
      lock.current.release()
      lock.current = null
    } else {
      void request()
    }
  }, [request])

  // The browser drops the lock when the tab is hidden; take it again when the user returns.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && lock.current?.released) void request()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      lock.current?.release()
    }
  }, [request])

  return { supported, active, toggle }
}
