import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * GET /api/spotify/playlist?id={playlistId}
 *
 * Reads public playlist metadata through the official Spotify Web API using
 * the Client Credentials flow. No user login is involved. Credentials live
 * only in server environment variables:
 *   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET
 *
 * When credentials are missing or Spotify does not answer, the endpoint
 * returns a typed error so the UI can fall back to the official Embed.
 */

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token'
const SPOTIFY_API_URL = 'https://api.spotify.com/v1'
const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9]{22}$/

type ErrorReason =
  | 'invalid-url'
  | 'not-found'
  | 'private'
  | 'api-unavailable'
  | 'rate-limit'
  | 'network'
  | 'unknown'

interface SpotifyImage {
  url?: string | null
  width?: number | null
  height?: number | null
}

interface SpotifyArtist {
  name?: string | null
}

interface SpotifyTrackRaw {
  id?: string | null
  type?: string | null
  name?: string | null
  artists?: SpotifyArtist[] | null
  album?: { images?: SpotifyImage[] | null } | null
  duration_ms?: number | null
  external_urls?: { spotify?: string | null } | null
  is_local?: boolean | null
}

interface SpotifyPlaylistItemsRaw {
  total?: number | null
  items?: Array<{ track?: SpotifyTrackRaw | null; item?: SpotifyTrackRaw | null } | null> | null
}

interface SpotifyPlaylistRaw {
  id?: string | null
  name?: string | null
  description?: string | null
  images?: SpotifyImage[] | null
  owner?: { display_name?: string | null } | null
  /** Current field name since the February 2026 Web API change. */
  items?: SpotifyPlaylistItemsRaw | null
  /** Deprecated alias kept for older responses. */
  tracks?: SpotifyPlaylistItemsRaw | null
  external_urls?: { spotify?: string | null } | null
}

interface NormalizedTrack {
  id: string
  title: string
  artists: string[]
  albumArt: string | null
  durationMs: number | null
  spotifyUrl: string | null
}

interface NormalizedPlaylist {
  id: string
  name: string
  ownerName: string | null
  description: string | null
  artworkUrl: string | null
  trackCount: number | null
  tracks: NormalizedTrack[]
  hasMoreTracks: boolean
  totalDurationMs: number | null
  spotifyUrl: string
}

let tokenCache: { value: string; expiresAt: number } | null = null

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function sendJson(
  response: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value)
  response.end(JSON.stringify(body))
}

function fail(
  response: ServerResponse,
  status: number,
  reason: ErrorReason,
  message: string,
  options: { retryAfterSeconds?: number } = {},
) {
  const headers: Record<string, string> = { 'Cache-Control': 'no-store' }
  const error: Record<string, unknown> = { reason, message }

  if (options.retryAfterSeconds !== undefined) {
    headers['Retry-After'] = String(options.retryAfterSeconds)
    error.retryAfterSeconds = options.retryAfterSeconds
  }

  sendJson(response, status, { ok: false, error }, headers)
}

function pickImage(images: SpotifyImage[] | null | undefined, preferredWidth?: number): string | null {
  if (!images || images.length === 0) return null

  const valid = images.filter(
    (image): image is SpotifyImage & { url: string } =>
      typeof image.url === 'string' && image.url.length > 0,
  )
  if (valid.length === 0) return null
  if (preferredWidth === undefined) return valid[0].url

  const sorted = [...valid].sort(
    (a, b) =>
      Math.abs((a.width ?? preferredWidth) - preferredWidth) -
      Math.abs((b.width ?? preferredWidth) - preferredWidth),
  )
  return sorted[0].url
}

function normalizeTrack(raw: SpotifyTrackRaw | null): NormalizedTrack | null {
  if (!raw || raw.is_local || raw.type === 'episode') return null

  const id = typeof raw.id === 'string' ? raw.id : ''
  const title = typeof raw.name === 'string' ? raw.name.trim() : ''
  if (!PLAYLIST_ID_PATTERN.test(id) || !title) return null

  const artists = (raw.artists ?? [])
    .map((artist) => (typeof artist?.name === 'string' ? artist.name.trim() : ''))
    .filter(Boolean)

  const durationMs =
    typeof raw.duration_ms === 'number' && raw.duration_ms >= 0 ? raw.duration_ms : null

  const spotifyUrl =
    typeof raw.external_urls?.spotify === 'string' && raw.external_urls.spotify.length > 0
      ? raw.external_urls.spotify
      : `https://open.spotify.com/track/${id}`

  return {
    id,
    title,
    artists,
    albumArt: pickImage(raw.album?.images, 160),
    durationMs,
    spotifyUrl,
  }
}

function normalizePlaylist(raw: SpotifyPlaylistRaw, fallbackId: string): NormalizedPlaylist {
  const id = typeof raw.id === 'string' && PLAYLIST_ID_PATTERN.test(raw.id) ? raw.id : fallbackId
  const name =
    typeof raw.name === 'string' && raw.name.trim().length > 0 ? raw.name.trim() : 'Untitled playlist'
  const ownerName =
    typeof raw.owner?.display_name === 'string' && raw.owner.display_name.trim().length > 0
      ? raw.owner.display_name.trim()
      : null
  const description =
    typeof raw.description === 'string' && raw.description.trim().length > 0
      ? raw.description.trim()
      : null
  const artworkUrl = pickImage(raw.images, 640)

  // Playlist contents live under `items` since February 2026; `tracks` is the
  // older alias. Spotify may omit the container for playlists the token
  // cannot read the contents of (for example editorial playlists).
  const itemsContainer = raw.items ?? raw.tracks ?? null
  const rawItems = Array.isArray(itemsContainer?.items) ? itemsContainer.items : []
  const tracks: NormalizedTrack[] = []
  for (const item of rawItems) {
    const track = normalizeTrack(item?.item ?? item?.track ?? null)
    if (track) tracks.push(track)
  }

  let trackCount: number | null = null
  if (itemsContainer && typeof itemsContainer.total === 'number' && itemsContainer.total >= 0) {
    trackCount = itemsContainer.total
  } else if (itemsContainer) {
    trackCount = tracks.length
  }

  const hasMoreTracks = trackCount !== null && trackCount > rawItems.length

  const durationsKnown =
    trackCount !== null &&
    tracks.length === trackCount &&
    tracks.every((track) => track.durationMs !== null)
  const totalDurationMs = durationsKnown
    ? tracks.reduce((sum, track) => sum + (track.durationMs ?? 0), 0)
    : null

  const spotifyUrl =
    typeof raw.external_urls?.spotify === 'string' && raw.external_urls.spotify.length > 0
      ? raw.external_urls.spotify
      : `https://open.spotify.com/playlist/${id}`

  return {
    id,
    name,
    ownerName,
    description,
    artworkUrl,
    trackCount,
    tracks,
    hasMoreTracks,
    totalDurationMs,
    spotifyUrl,
  }
}

async function getAccessToken(clientId: string, clientSecret: string): Promise<string | null> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) return tokenCache.value

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

  let response: Response
  try {
    response = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    })
  } catch {
    return null
  }

  if (!response.ok) return null

  let data: unknown
  try {
    data = await response.json()
  } catch {
    return null
  }

  if (!isRecord(data) || typeof data.access_token !== 'string') return null

  const lifetimeSeconds = typeof data.expires_in === 'number' ? data.expires_in : 3600
  tokenCache = { value: data.access_token, expiresAt: Date.now() + lifetimeSeconds * 1000 }
  return data.access_token
}

export default async function handler(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    fail(response, 405, 'unknown', 'Method not allowed.')
    return
  }

  let playlistId = ''
  try {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost')
    playlistId = (requestUrl.searchParams.get('id') ?? '').trim()
  } catch {
    playlistId = ''
  }

  if (!PLAYLIST_ID_PATTERN.test(playlistId)) {
    fail(response, 400, 'invalid-url', 'The playlist ID in this request is not valid.')
    return
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim()
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim()

  if (!clientId || !clientSecret) {
    fail(
      response,
      503,
      'api-unavailable',
      'Spotify API credentials are not configured on this server. The official Spotify Embed can still play this playlist.',
    )
    return
  }

  const token = await getAccessToken(clientId, clientSecret)
  if (!token) {
    fail(
      response,
      503,
      'api-unavailable',
      'Spotify API is not available right now. The official Spotify Embed can still play this playlist.',
    )
    return
  }

  const market = process.env.SPOTIFY_MARKET?.trim().toUpperCase()
  const playlistEndpoint = new URL(`${SPOTIFY_API_URL}/playlists/${playlistId}`)
  if (market && /^[A-Z]{2}$/.test(market)) {
    playlistEndpoint.searchParams.set('market', market)
  }

  let upstream: Response
  try {
    upstream = await fetch(playlistEndpoint, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
  } catch {
    fail(
      response,
      502,
      'api-unavailable',
      'Spotify API cannot be reached right now. The official Spotify Embed can still play this playlist.',
    )
    return
  }

  if (upstream.status === 404) {
    fail(
      response,
      404,
      'not-found',
      'We could not find this playlist. It may be private, deleted, or the link may be wrong.',
    )
    return
  }

  if (upstream.status === 403) {
    fail(response, 403, 'private', 'Spotify did not allow access to this playlist. It may be private.')
    return
  }

  if (upstream.status === 401) {
    tokenCache = null
    fail(
      response,
      503,
      'api-unavailable',
      'Spotify API session expired. Try again in a moment.',
    )
    return
  }

  if (upstream.status === 429) {
    const retryAfterHeader = Number(upstream.headers.get('retry-after'))
    const retryAfterSeconds =
      Number.isFinite(retryAfterHeader) && retryAfterHeader > 0
        ? Math.round(retryAfterHeader)
        : 30
    fail(
      response,
      429,
      'rate-limit',
      'Spotify is receiving too many requests. Wait a moment and try again.',
      { retryAfterSeconds },
    )
    return
  }

  if (!upstream.ok) {
    fail(response, 502, 'api-unavailable', 'Spotify API is not available right now.')
    return
  }

  let raw: unknown
  try {
    raw = await upstream.json()
  } catch {
    fail(response, 502, 'api-unavailable', 'Spotify returned a response that could not be read.')
    return
  }

  if (!isRecord(raw)) {
    fail(response, 502, 'api-unavailable', 'Spotify returned a response that could not be read.')
    return
  }

  const playlist = normalizePlaylist(raw as SpotifyPlaylistRaw, playlistId)

  sendJson(
    response,
    200,
    { ok: true, playlist },
    { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
  )
}
