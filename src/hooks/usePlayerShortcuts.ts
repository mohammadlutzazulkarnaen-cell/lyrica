import { useEffect, useRef } from 'react'

type PlayerShortcutHandlers = {
  onEscape: () => void
  onToggleFullscreen?: () => void
  onPreviousTrack?: () => void
  onNextTrack?: () => void
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

/**
 * Immersive player shortcuts: Esc, F, ArrowLeft and ArrowRight.
 * Space is not captured: playback lives inside the Spotify Embed and cannot
 * be controlled from outside it. Shortcuts are ignored while typing.
 */
export function usePlayerShortcuts(handlers: PlayerShortcutHandlers) {
  const handlersRef = useRef(handlers)

  useEffect(() => {
    handlersRef.current = handlers
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      if (isTypingTarget(event.target)) return

      const current = handlersRef.current

      if (event.key === 'Escape') {
        current.onEscape()
        return
      }

      if (event.key === 'f' || event.key === 'F') {
        if (!current.onToggleFullscreen) return
        event.preventDefault()
        current.onToggleFullscreen()
        return
      }

      if (event.key === 'ArrowLeft') {
        if (!current.onPreviousTrack) return
        event.preventDefault()
        current.onPreviousTrack()
        return
      }

      if (event.key === 'ArrowRight') {
        if (!current.onNextTrack) return
        event.preventDefault()
        current.onNextTrack()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
