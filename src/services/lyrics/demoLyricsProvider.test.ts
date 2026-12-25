import { describe, expect, it } from 'vitest'
import { demoLyricsProvider } from './demoLyricsProvider'
import { LYRICS_UNAVAILABLE_MESSAGE } from './lyricsProvider'

const REAL_TRACK_ID = '4uLU6hMCjMI75M1A2tKUQC'

describe('demoLyricsProvider', () => {
  it('searches the original demo library', async () => {
    const results = await demoLyricsProvider.searchLyrics({ title: 'quiet' })
    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({
      id: 'demo-quiet-hours',
      title: 'Quiet Hours',
      providerId: 'lyrica-demo',
      kind: 'demo',
      synced: false,
      attribution: 'Original demo lyrics written for LYRICA.',
    })
    expect(results[0].stanzas).toHaveLength(2)
    expect(results[0].stanzas.flat()).toHaveLength(8)

    expect(await demoLyricsProvider.searchLyrics({})).toEqual([])
    expect(await demoLyricsProvider.searchLyrics({ artist: 'someone else' })).toEqual([])
    expect(await demoLyricsProvider.searchLyrics({ artist: 'LYRICA' })).toHaveLength(3)
  })

  it('returns a demo piece only for demo IDs, never for real Spotify tracks', async () => {
    const realTrack = await demoLyricsProvider.getLyrics({
      spotifyTrackId: REAL_TRACK_ID,
      title: 'Quiet Hours',
      artists: ['Artist'],
    })
    expect(realTrack).toBeNull()

    const demo = await demoLyricsProvider.getLyrics({
      spotifyTrackId: 'demo-quiet-hours',
      title: 'Quiet Hours',
      artists: [],
    })
    expect(demo).toMatchObject({ id: 'demo-quiet-hours', kind: 'demo', synced: false })
  })

  it('reports that licensed lyrics are not available', async () => {
    expect(await demoLyricsProvider.getLicensedLyricsMetadata()).toEqual({
      providerId: null,
      available: false,
      requiresLicense: true,
      message: LYRICS_UNAVAILABLE_MESSAGE,
    })
  })

  it('returns a deterministic, isolated preview piece for development', () => {
    const first = demoLyricsProvider.getPreviewLyrics(REAL_TRACK_ID)
    const second = demoLyricsProvider.getPreviewLyrics(REAL_TRACK_ID)
    expect(first.id).toBe(second.id)
    expect(first.kind).toBe('demo')
    expect(first.synced).toBe(false)
    expect(first.stanzas.flat().length).toBeGreaterThan(0)

    first.stanzas[0][0] = 'mutated'
    expect(demoLyricsProvider.getPreviewLyrics(REAL_TRACK_ID).stanzas[0][0]).not.toBe('mutated')
  })
})
