// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useLyrics } from './useLyrics'
import { LYRICS_UNAVAILABLE_MESSAGE } from '@/services/lyrics/lyricsProvider'
import type { LyricsResult, LyricsTrackQuery } from '@/types/lyrics'

const track: LyricsTrackQuery = {
  spotifyTrackId: '4uLU6hMCjMI75M1A2tKUQC',
  title: 'Song A',
  artists: ['Artist A'],
  durationMs: 210000,
}

const nextTrack: LyricsTrackQuery = {
  spotifyTrackId: '11dFghVXANMlKmJXsNCbNl',
  title: 'Song B',
  artists: [],
  durationMs: 185000,
}

const licensedLyrics: LyricsResult = {
  id: 'lic-1',
  providerId: 'test-provider',
  title: 'Song A',
  stanzas: [['Licensed line one']],
  language: 'en',
  synced: false,
  kind: 'licensed',
  attribution: 'Licensed by Test Provider.',
}

function fakeResponse(
  body: unknown,
  status = 200,
  contentType = 'application/json',
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => (name.toLowerCase() === 'content-type' ? contentType : null),
    },
    json: async () => body,
  } as Response
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useLyrics', () => {
  it('returns the standard message for a null track without fetching', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(() => useLyrics(null))
    expect(result.current).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('starts loading and resolves an unavailable response', async () => {
    let resolveFetch: (value: Response) => void = () => undefined
    const fetchMock = vi.fn(
      (_input: RequestInfo | URL) =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useLyrics(track))
    expect(result.current.status).toBe('loading')

    await act(async () => {
      resolveFetch(
        fakeResponse({ ok: true, available: false, message: LYRICS_UNAVAILABLE_MESSAGE }),
      )
    })

    await waitFor(() => expect(result.current.status).toBe('unavailable'))
    expect(result.current).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      `/api/lyrics/lookup?trackId=${track.spotifyTrackId}`,
    )
  })

  it('returns licensed lyrics when the API supplies them', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        fakeResponse({ ok: true, available: true, providerId: 'test-provider', lyrics: licensedLyrics }),
      ),
    )

    const { result } = renderHook(() => useLyrics(track))
    await waitFor(() => expect(result.current.status).toBe('available'))
    expect(result.current).toEqual({ status: 'available', lyrics: licensedLyrics })
  })

  it('falls back to unavailable when the request fails or returns HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline')
      }),
    )
    const { result, unmount } = renderHook(() => useLyrics(track))
    await waitFor(() => expect(result.current.status).toBe('unavailable'))
    expect(result.current).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
    unmount()

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => fakeResponse('<html></html>', 200, 'text/html')),
    )
    const second = renderHook(() => useLyrics(track))
    await waitFor(() => expect(second.result.current.status).toBe('unavailable'))
    expect(second.result.current).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
  })

  it('fetches again when the track changes', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      return fakeResponse({
        ok: true,
        available: false,
        message: url.includes(nextTrack.spotifyTrackId) ? 'Second track message.' : 'First track message.',
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const { result, rerender } = renderHook(({ current }) => useLyrics(current), {
      initialProps: { current: track },
    })
    await waitFor(() => expect(result.current).toEqual({ status: 'unavailable', message: 'First track message.' }))

    rerender({ current: nextTrack })
    await waitFor(() => expect(result.current).toEqual({ status: 'unavailable', message: 'Second track message.' }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
