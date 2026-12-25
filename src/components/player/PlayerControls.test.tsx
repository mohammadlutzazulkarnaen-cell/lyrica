// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PlayerControls } from './PlayerControls'
import type { ComponentProps } from 'react'

const TRACK_ID = '4uLU6hMCjMI75M1A2tKUQC'

const baseProps: ComponentProps<typeof PlayerControls> = {
  embedKind: 'track',
  embedId: TRACK_ID,
  embedTitle: 'Spotify player for Song A',
  mode: 'cinematic',
  onModeChange: vi.fn(),
  trackPosition: null,
  openInSpotifyUrl: `https://open.spotify.com/track/${TRACK_ID}`,
  hints: ['Esc Back'],
}

afterEach(cleanup)

describe('PlayerControls', () => {
  it('mounts the official Spotify Embed and hides prev/next without a track list', () => {
    render(<PlayerControls {...baseProps} />)

    const iframe = screen.getByTitle('Spotify player for Song A')
    expect(iframe.getAttribute('src')).toBe(
      `https://open.spotify.com/embed/track/${TRACK_ID}?utm_source=generator&theme=0`,
    )
    expect(iframe.getAttribute('height')).toBe('152')
    expect(screen.queryByRole('button', { name: 'Previous track' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Next track' })).toBeNull()

    const spotifyLink = screen.getByRole('link', { name: /open in spotify/i })
    expect(spotifyLink.getAttribute('target')).toBe('_blank')
    expect(spotifyLink.getAttribute('rel')).toContain('noopener')

    expect(screen.getByText('Esc Back')).toBeTruthy()
  })

  it('shows prev/next with a counter when track navigation is available', () => {
    const onPreviousTrack = vi.fn()
    const onNextTrack = vi.fn()
    const onModeChange = vi.fn()

    render(
      <PlayerControls
        {...baseProps}
        mode="minimal"
        onModeChange={onModeChange}
        trackPosition={{ index: 1, total: 5 }}
        onPreviousTrack={onPreviousTrack}
        onNextTrack={onNextTrack}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Previous track' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next track' }))
    expect(onPreviousTrack).toHaveBeenCalledTimes(1)
    expect(onNextTrack).toHaveBeenCalledTimes(1)

    expect(document.body.textContent?.replace(/\s+/g, ' ')).toContain('02 / 05')
    expect(screen.getByRole('button', { name: 'Minimal' }).getAttribute('aria-pressed')).toBe(
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Ambient' }))
    expect(onModeChange).toHaveBeenCalledWith('ambient')
  })
})
