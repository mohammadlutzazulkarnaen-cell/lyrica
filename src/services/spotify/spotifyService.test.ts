import { afterEach, describe, expect, it, vi } from 'vitest'
import { htmlResponse, jsonResponse } from '@/test/http'
import {
  fetchSpotifyPlaylist,
  getSpotifyErrorMessage,
  getSpotifyPlaylistEmbedUrl,
  getSpotifyPlaylistUrl,
  getSpotifyTrackEmbedUrl,
} from './spotifyService'
import type { SpotifyPlaylist } from '@/types/spotify'

const ID = '37i9dQZF1DXcBWIGoYBM5M'
const TRACK_ID = '4uLU6hMCjMI75M1A2tKUQC'

const playlist: SpotifyPlaylist = {
  id: ID,
  name: 'Night Drive',
  ownerName: 'Curator',
  description: null,
  artworkUrl: null,
  trackCount: 1,
  tracks: [
    {
      id: TRACK_ID,
      title: 'Song A',
      artists: ['Artist A'],
      albumArt: null,
      durationMs: 210000,
      spotifyUrl: `https://open.spotify.com/track/${TRACK_ID}`,
    },
  ],
  hasMoreTracks: false,
  totalDurationMs: 210000,
  spotifyUrl: `https://open.spotify.com/playlist/${ID}`,
}

function mockFetch(implementation: (url: string) => Promise<Response>) {
  const spy = vi.spyOn(globalThis, 'fetch')
  spy.mockImplementation((input) => implementation(String(input)))
  return spy
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Spotify URL builders', () => {
  it('uses official Spotify web and embed URLs', () => {
    expect(getSpotifyPlaylistUrl(ID)).toBe(`https://open.spotify.com/playlist/${ID}`)
    expect(getSpotifyPlaylistEmbedUrl(ID)).toBe(
      `https://open.spotify.com/embed/playlist/${ID}?utm_source=generator&theme=0`,
    )
    expect(getSpotifyTrackEmbedUrl(TRACK_ID)).toBe(
      `https://open.spotify.com/embed/track/${TRACK_ID}?utm_source=generator&theme=0`,
    )
  })

  it('has a non-empty message for every error reason', () => {
    const reasons = [
      'invalid-url',
      'not-found',
      'private',
      'api-unavailable',
      'rate-limit',
      'network',
      'unknown',
    ] as const
    for (const reason of reasons) {
      expect(getSpotifyErrorMessage(reason).length).toBeGreaterThan(10)
    }
  })
})

describe('fetchSpotifyPlaylist', () => {
  it('rejects an invalid playlist ID without calling the API', async () => {
    const spy = mockFetch(async () => jsonResponse({ ok: true, playlist }))
    const result = await fetchSpotifyPlaylist('bad-id')
    expect(result).toEqual({
      ok: false,
      reason: 'invalid-url',
      message: getSpotifyErrorMessage('invalid-url'),
    })
    expect(spy).not.toHaveBeenCalled()
  })

  it('loads and validates a successful payload', async () => {
    const spy = mockFetch(async () => jsonResponse({ ok: true, playlist }))
    const result = await fetchSpotifyPlaylist(ID)
    expect(result).toEqual({ ok: true, playlist })
    expect(spy).toHaveBeenCalledWith(
      `/api/spotify/playlist?id=${ID}`,
      expect.objectContaining({ headers: { Accept: 'application/json' } }),
    )
  })

  it('maps typed server errors', async () => {
    mockFetch(async () =>
      jsonResponse(
        { ok: false, error: { reason: 'not-found', message: 'We could not find this playlist.' } },
        404,
      ),
    )
    expect(await fetchSpotifyPlaylist(ID)).toEqual({
      ok: false,
      reason: 'not-found',
      message: 'We could not find this playlist.',
    })

    mockFetch(async () =>
      jsonResponse(
        {
          ok: false,
          error: {
            reason: 'rate-limit',
            message: 'Wait a moment.',
            retryAfterSeconds: 15,
          },
        },
        429,
      ),
    )
    expect(await fetchSpotifyPlaylist(ID)).toEqual({
      ok: false,
      reason: 'rate-limit',
      message: 'Wait a moment.',
      retryAfterSeconds: 15,
    })
  })

  it('treats a non-JSON response (for example local Vite) as API unavailable', async () => {
    mockFetch(async () => htmlResponse(200))
    const result = await fetchSpotifyPlaylist(ID)
    expect(result).toEqual({
      ok: false,
      reason: 'api-unavailable',
      message: getSpotifyErrorMessage('api-unavailable'),
    })
  })

  it('maps non-JSON HTTP statuses', async () => {
    mockFetch(async () => htmlResponse(404))
    expect(await fetchSpotifyPlaylist(ID)).toMatchObject({ ok: false, reason: 'not-found' })

    mockFetch(async () => htmlResponse(500))
    expect(await fetchSpotifyPlaylist(ID)).toMatchObject({ ok: false, reason: 'api-unavailable' })
  })

  it('rejects a malformed success payload', async () => {
    mockFetch(async () => jsonResponse({ ok: true, playlist: { id: ID } }, 200))
    expect(await fetchSpotifyPlaylist(ID)).toMatchObject({ ok: false, reason: 'api-unavailable' })
  })

  it('returns a network error when the request throws', async () => {
    mockFetch(async () => {
      throw new Error('offline')
    })
    expect(await fetchSpotifyPlaylist(ID)).toEqual({
      ok: false,
      reason: 'network',
      message: getSpotifyErrorMessage('network'),
    })
  })

  it('rethrows when the request is aborted', async () => {
    const controller = new AbortController()
    controller.abort()
    mockFetch(async () => {
      throw new Error('aborted')
    })
    await expect(fetchSpotifyPlaylist(ID, { signal: controller.signal })).rejects.toThrow('aborted')
  })
})
