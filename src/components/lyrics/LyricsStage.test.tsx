// @vitest-environment jsdom
import type { ComponentProps } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LyricsStage } from './LyricsStage'
import { LYRICS_UNAVAILABLE_MESSAGE } from '@/services/lyrics/lyricsProvider'
import type { LyricsResult } from '@/types/lyrics'

const demo: LyricsResult = {
  id: 'demo-quiet-hours',
  providerId: 'lyrica-demo',
  title: 'Quiet Hours',
  artist: 'LYRICA Demo',
  stanzas: [
    ['Demo line one', 'Demo line two'],
    ['Demo line three'],
  ],
  language: 'en',
  synced: false,
  kind: 'demo',
  attribution: 'Original demo lyrics written for LYRICA.',
}

function renderStage(overrides: Partial<ComponentProps<typeof LyricsStage>> = {}) {
  const props: ComponentProps<typeof LyricsStage> = {
    state: { status: 'unavailable', message: LYRICS_UNAVAILABLE_MESSAGE },
    demoPreview: demo,
    showDemo: false,
    hasTrack: true,
    onShowDemo: vi.fn(),
    onHideDemo: vi.fn(),
    ...overrides,
  }
  render(<LyricsStage {...props} />)
  return props
}

afterEach(cleanup)

describe('LyricsStage', () => {
  it('shows the exact unavailable message and lets the user preview demo lyrics', () => {
    const props = renderStage()
    expect(screen.getByText(LYRICS_UNAVAILABLE_MESSAGE)).toBeTruthy()
    expect(
      screen.getByText(/Licensed lyrics can appear here only when a provider/),
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Show original demo lyrics' }))
    expect(props.onShowDemo).toHaveBeenCalledTimes(1)
    expect(props.onHideDemo).not.toHaveBeenCalled()
  })

  it('asks for a single track when no track metadata is available', () => {
    renderStage({ hasTrack: false })
    expect(screen.getByText(LYRICS_UNAVAILABLE_MESSAGE)).toBeTruthy()
    expect(screen.getByText(/Choose a track from the playlist/)).toBeTruthy()
  })

  it('renders the loading state', () => {
    renderStage({ state: { status: 'loading' } })
    expect(screen.getByRole('status').textContent).toContain('Looking for lyrics')
  })

  it('renders clearly labelled original demo lyrics', () => {
    const props = renderStage({ showDemo: true })
    expect(screen.getByText('Original demo · Quiet Hours')).toBeTruthy()
    expect(screen.getByText('Demo line one')).toBeTruthy()
    expect(screen.getByText('Demo line three')).toBeTruthy()
    expect(screen.getByText(/not the lyrics of this song and are not synced/)).toBeTruthy()
    expect(screen.queryByText(LYRICS_UNAVAILABLE_MESSAGE)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Hide demo lyrics' }))
    expect(props.onHideDemo).toHaveBeenCalledTimes(1)
  })

  it('renders licensed lyrics with an attribution and no sync claim', () => {
    const licensed: LyricsResult = {
      ...demo,
      id: 'lic-1',
      providerId: 'test-provider',
      title: 'Song A',
      kind: 'licensed',
      attribution: 'Licensed by Test Provider.',
      stanzas: [['Licensed line one']],
    }
    renderStage({
      state: { status: 'available', lyrics: licensed },
      showDemo: true,
    })
    expect(screen.getByText('Licensed line one')).toBeTruthy()
    expect(screen.getByText(/Licensed by Test Provider\./)).toBeTruthy()
    expect(screen.getByText(/Not synced to audio/)).toBeTruthy()
    expect(screen.queryByText(/Original demo/)).toBeNull()
  })

  it('omits the not-synced note when a provider supplies verified sync', () => {
    const synced: LyricsResult = {
      ...demo,
      id: 'lic-2',
      kind: 'licensed',
      synced: true,
      attribution: 'Licensed by Test Provider.',
      stanzas: [['Synced line one']],
    }
    const { container } = render(
      <LyricsStage
        state={{ status: 'available', lyrics: synced }}
        demoPreview={demo}
        showDemo={false}
        hasTrack
        onShowDemo={vi.fn()}
        onHideDemo={vi.fn()}
      />,
    )
    expect(container.textContent).toContain('Synced line one')
    expect(container.textContent).not.toContain('Not synced to audio')
  })
})
