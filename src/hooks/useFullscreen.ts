import { useCallback, useEffect, useState } from 'react'

/** Wraps the browser Fullscreen API and keeps the state in sync. */
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  )
  const supported =
    typeof document !== 'undefined' && document.fullscreenEnabled !== undefined
      ? document.fullscreenEnabled
      : false

  useEffect(() => {
    const handleChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', handleChange)
    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  const enter = useCallback(async () => {
    if (document.fullscreenElement || !document.fullscreenEnabled) return
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      // The browser can refuse fullscreen; the room still works without it.
    }
  }, [])

  const exit = useCallback(async () => {
    if (!document.fullscreenElement) return
    try {
      await document.exitFullscreen()
    } catch {
      // Nothing left to restore.
    }
  }, [])

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void exit()
    } else {
      void enter()
    }
  }, [enter, exit])

  return { isFullscreen, supported, toggle, exit }
}
