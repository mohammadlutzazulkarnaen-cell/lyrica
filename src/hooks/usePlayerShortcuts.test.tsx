// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePlayerShortcuts } from './usePlayerShortcuts'

function press(target: EventTarget, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

afterEach(cleanup)

describe('usePlayerShortcuts', () => {
  it('handles Escape, F and arrow keys', () => {
    const handlers = {
      onEscape: vi.fn(),
      onToggleFullscreen: vi.fn(),
      onPreviousTrack: vi.fn(),
      onNextTrack: vi.fn(),
    }
    renderHook(() => usePlayerShortcuts(handlers))

    press(window, 'Escape')
    expect(handlers.onEscape).toHaveBeenCalledTimes(1)

    const f = press(document.body, 'f')
    expect(handlers.onToggleFullscreen).toHaveBeenCalledTimes(1)
    expect(f.defaultPrevented).toBe(true)

    press(document.body, 'F')
    expect(handlers.onToggleFullscreen).toHaveBeenCalledTimes(2)

    const left = press(document.body, 'ArrowLeft')
    const right = press(document.body, 'ArrowRight')
    expect(handlers.onPreviousTrack).toHaveBeenCalledTimes(1)
    expect(handlers.onNextTrack).toHaveBeenCalledTimes(1)
    expect(left.defaultPrevented).toBe(true)
    expect(right.defaultPrevented).toBe(true)
  })

  it('does not capture keys without a handler and never captures Space', () => {
    const onEscape = vi.fn()
    renderHook(() => usePlayerShortcuts({ onEscape }))

    const f = press(document.body, 'f')
    const left = press(document.body, 'ArrowLeft')
    const right = press(document.body, 'ArrowRight')
    const space = press(document.body, ' ')

    expect(f.defaultPrevented).toBe(false)
    expect(left.defaultPrevented).toBe(false)
    expect(right.defaultPrevented).toBe(false)
    expect(space.defaultPrevented).toBe(false)
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('ignores keys while typing and when modifiers are held', () => {
    const onEscape = vi.fn()
    const onNextTrack = vi.fn()
    const onToggleFullscreen = vi.fn()
    renderHook(() => usePlayerShortcuts({ onEscape, onNextTrack, onToggleFullscreen }))

    const input = document.createElement('input')
    const textarea = document.createElement('textarea')
    const editable = document.createElement('div')
    Object.defineProperty(editable, 'isContentEditable', { value: true })
    document.body.append(input, textarea, editable)

    press(input, 'ArrowRight')
    press(input, 'f')
    press(textarea, 'Escape')
    press(editable, 'ArrowRight')
    press(document.body, 'ArrowRight', { ctrlKey: true })
    press(document.body, 'ArrowRight', { metaKey: true })
    press(document.body, 'f', { altKey: true })

    expect(onNextTrack).not.toHaveBeenCalled()
    expect(onToggleFullscreen).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()

    input.remove()
    textarea.remove()
    editable.remove()
  })

  it('uses the latest handlers after rerender', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ onNext }: { onNext: () => void }) =>
        usePlayerShortcuts({ onEscape: vi.fn(), onNextTrack: onNext }),
      { initialProps: { onNext: first } },
    )

    press(document.body, 'ArrowRight')
    rerender({ onNext: second })
    press(document.body, 'ArrowRight')

    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })
})
