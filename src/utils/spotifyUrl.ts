import type { SpotifyPlaylistErrorReason, SpotifyPlaylistLookup } from '@/types/spotify'

/** Spotify playlist IDs are 22 base-62 characters. */
const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9]{22}$/

const SPOTIFY_HOSTS = new Set(['open.spotify.com', 'www.open.spotify.com', 'play.spotify.com'])
const SHORT_LINK_HOSTS = new Set(['spotify.link', 'spoti.fi'])

/** Non-playlist content types that users may paste by mistake. */
const OTHER_CONTENT_KINDS = new Set([
  'track',
  'album',
  'artist',
  'episode',
  'show',
  'user',
  'search',
  'genre',
])

export function isSpotifyPlaylistId(value: string): boolean {
  return PLAYLIST_ID_PATTERN.test(value)
}

function fail(reason: SpotifyPlaylistErrorReason, message: string): SpotifyPlaylistLookup {
  return { ok: false, reason, message }
}

function buildResult(rawId: string | undefined): SpotifyPlaylistLookup {
  if (!rawId || !isSpotifyPlaylistId(rawId)) {
    return fail('invalid-id', 'The playlist ID in this link is not valid. Copy the link from Spotify again.')
  }

  return {
    ok: true,
    playlistId: rawId,
    normalizedUrl: `https://open.spotify.com/playlist/${rawId}`,
  }
}

function unsupportedKind(kind: string): SpotifyPlaylistLookup {
  return fail('unsupported-link', `This is a ${kind} link. LYRICA needs a playlist link.`)
}

/**
 * Accepts an open.spotify.com playlist URL (with optional locale prefix,
 * /embed/ prefix and query string) or a spotify:playlist: URI. Returns a typed
 * result instead of throwing, so the form can show a clear message for each
 * failure case.
 */
export function parseSpotifyPlaylistUrl(input: string): SpotifyPlaylistLookup {
  const raw = input.trim()

  if (!raw) {
    return fail('empty', 'Paste a Spotify playlist link to begin.')
  }

  const uriMatch = /^spotify:([a-z]+):(.+)$/i.exec(raw)
  if (uriMatch) {
    const kind = uriMatch[1].toLowerCase()
    if (kind !== 'playlist') {
      if (OTHER_CONTENT_KINDS.has(kind)) return unsupportedKind(kind)
      return fail('malformed', 'That link type is not supported. Paste an open.spotify.com playlist URL.')
    }
    return buildResult(uriMatch[2])
  }

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    return fail('malformed', 'That does not look like a valid link. Paste the full Spotify playlist URL.')
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return fail('malformed', 'That link type is not supported. Paste an open.spotify.com playlist URL.')
  }

  if (url.username || url.password) {
    return fail('malformed', 'That link is not a standard Spotify playlist URL. Copy the link from Spotify again.')
  }

  const host = url.hostname.toLowerCase()

  if (SHORT_LINK_HOSTS.has(host)) {
    return fail(
      'unsupported-link',
      'Short Spotify links are not supported yet. Open the link, then copy the full address from the address bar.',
    )
  }

  if (!SPOTIFY_HOSTS.has(host)) {
    return fail('malformed', 'Only Spotify playlist links are accepted. A valid link starts with open.spotify.com/playlist/.')
  }

  const segments = url.pathname.split('/').filter(Boolean)

  // Remove locale prefix such as /intl-id/ or /intl-de/.
  if (segments[0]?.toLowerCase().startsWith('intl-')) {
    segments.shift()
  }

  // Accept official embed links such as /embed/playlist/{id}.
  if (segments[0]?.toLowerCase() === 'embed') {
    segments.shift()
  }

  const [rawKind, rawId, ...rest] = segments
  const kind = rawKind?.toLowerCase()

  if (kind !== 'playlist') {
    if (kind && OTHER_CONTENT_KINDS.has(kind)) return unsupportedKind(kind)
    return fail('malformed', 'That is not a playlist link. The address should contain /playlist/.')
  }

  if (rest.length > 0 || !rawId) {
    return fail('malformed', 'That is not a playlist link. The address should look like open.spotify.com/playlist/{id}.')
  }

  return buildResult(rawId)
}
