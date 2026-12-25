import { afterEach, describe, expect, it, vi } from 'vitest'
import { htmlResponse, jsonResponse } from '@/test/http'
import { LYRICS_UNAVAILABLE_MESSAGE } from './lyricsProvider'
import { lookupLicensedLyrics } from './lyricsService'
import type { LyricsResult, LyricsTrackQuery } from '@/types/lyrics'

const track: LyricsTrackQuery = {
  spotifyTrackId: '4uLU6hMCjMI75M1A2tKUQC',
  title: 'Song A',
  artists: ['Artist A', 'Artist B'],
  durationMs: 210000,
}

const licensedLyrics: LyricsResult = {
  id: 'lic-1',
  providerId: 'test-provider',
  title: 'Song A',
  artist: 'Artist A',
  stanzas: [['Licensed line one', 'Licensed line two']],
  language: 'en',
  synced: false,
  kind: 'licensed',
  attribution: 'Licensed by Test Provider.',
}

function mockFetch(implementation: (url: string) => Promise<Response>) {
  const spy = vi.spyOn(globalThis, 'fetch')
  spy.mockImplementation((input) => implementation(String(input)))
  return spy
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('lookupLicensedLyrics', () => {
  it('sends the track to our own lyrics endpoint', async () => {
    const spy = mockFetch(async () =>
      jsonResponse({ ok: true, available: false, message: LYRICS_UNAVAILABLE_MESSAGE }),
    )
    await lookupLicensedLyrics(track)
    const calledUrl = String(spy.mock.calls[0]?.[0])
    expect(calledUrl).toContain('/api/lyrics/lookup?')
    expect(calledUrl).toContain(`trackId=${track.spotifyTrackId}`)
    expect(calledUrl).toContain('title=Song+A')
    expect(calledUrl).toContain('artist=Artist+A%2C+Artist+B')
  })

  it('returns the standard unavailable state from the API', async () => {
    mockFetch(async () =>
      jsonResponse({
        ok: true,
        available: false,
        providerId: null,
        requiresLicense: true,
        message: LYRICS_UNAVAILABLE_MESSAGE,
      }),
    )
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
  })

  it('returns licensed lyrics when a provider supplies valid data', async () => {
    mockFetch(async () =>
      jsonResponse({ ok: true, available: true, providerId: 'test-provider', lyrics: licensedLyrics }),
    )
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'available',
      lyrics: licensedLyrics,
    })
  })

  it('treats non-JSON, malformed and failed responses as unavailable', async () => {
    mockFetch(async () => htmlResponse(200))
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })

    mockFetch(async () =>
      jsonResponse({ ok: true, available: true, lyrics: { id: 'broken' } }, 200),
    )
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })

    mockFetch(async () => jsonResponse({ ok: false, message: 'Method not allowed.' }, 405))
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
  })

  it('returns unavailable when the network request fails', async () => {
    mockFetch(async () => {
      throw new Error('offline')
    })
    expect(await lookupLicensedLyrics(track)).toEqual({
      status: 'unavailable',
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
  })

  it('rethrows when aborted', async () => {
    const controller = new AbortController()
    controller.abort()
    mockFetch(async () => {
      throw new Error('aborted')
    })
    await expect(lookupLicensedLyrics(track, { signal: controller.signal })).rejects.toThrow(
      'aborted',
    )
  })
})
