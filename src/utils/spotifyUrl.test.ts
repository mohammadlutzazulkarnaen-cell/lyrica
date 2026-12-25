import { describe, expect, it } from 'vitest'
import { isSpotifyPlaylistId, parseSpotifyPlaylistUrl } from './spotifyUrl'

const ID = '37i9dQZF1DXcBWIGoYBM5M'

describe('isSpotifyPlaylistId', () => {
  it('accepts 22 base-62 characters', () => {
    expect(isSpotifyPlaylistId(ID)).toBe(true)
  })

  it('rejects wrong length or characters', () => {
    expect(isSpotifyPlaylistId('short')).toBe(false)
    expect(isSpotifyPlaylistId(`${ID}x`)).toBe(false)
    expect(isSpotifyPlaylistId('37i9dQZF1DXcBWIGoYBM5-')).toBe(false)
    expect(isSpotifyPlaylistId('')).toBe(false)
  })
})

describe('parseSpotifyPlaylistUrl', () => {
  const accepted = [
    `https://open.spotify.com/playlist/${ID}`,
    `https://open.spotify.com/playlist/${ID}?si=abc123`,
    `http://open.spotify.com/playlist/${ID}`,
    `open.spotify.com/playlist/${ID}`,
    `https://www.open.spotify.com/playlist/${ID}`,
    `https://play.spotify.com/playlist/${ID}`,
    `https://open.spotify.com/intl-id/playlist/${ID}`,
    `https://open.spotify.com/playlist/${ID}/`,
    `https://open.spotify.com/embed/playlist/${ID}`,
    `spotify:playlist:${ID}`,
    `  https://open.spotify.com/playlist/${ID}  `,
  ]

  it.each(accepted)('accepts %s', (input) => {
    expect(parseSpotifyPlaylistUrl(input)).toEqual({
      ok: true,
      playlistId: ID,
      normalizedUrl: `https://open.spotify.com/playlist/${ID}`,
    })
  })

  it('returns empty for blank input', () => {
    expect(parseSpotifyPlaylistUrl('   ')).toMatchObject({ ok: false, reason: 'empty' })
  })

  const rejected: Array<[string, string]> = [
    [`https://open.spotify.com/track/${ID}`, 'unsupported-link'],
    [`https://open.spotify.com/album/${ID}`, 'unsupported-link'],
    [`spotify:track:${ID}`, 'unsupported-link'],
    [`spotify:user:someone:playlist:${ID}`, 'unsupported-link'],
    ['https://spotify.link/abc123', 'unsupported-link'],
    ['https://spoti.fi/abc123', 'unsupported-link'],
    [`https://example.com/playlist/${ID}`, 'malformed'],
    [`https://open.spotify.com/playlist/${ID}/extra`, 'malformed'],
    ['https://open.spotify.com/playlist/short', 'invalid-id'],
    ['https://open.spotify.com/playlist/', 'malformed'],
    ['https://open.spotify.com/', 'malformed'],
    [`https://user@open.spotify.com/playlist/${ID}`, 'malformed'],
    [`ftp://open.spotify.com/playlist/${ID}`, 'malformed'],
    ['not a url', 'malformed'],
    ['javascript:alert(1)', 'malformed'],
  ]

  it.each(rejected)('rejects %s as %s', (input, reason) => {
    const result = parseSpotifyPlaylistUrl(input)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.reason).toBe(reason)
      expect(result.message.length).toBeGreaterThan(10)
    }
  })
})
