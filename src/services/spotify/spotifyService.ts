import type {
  SpotifyPlaylist,
  SpotifyPlaylistFetchResult,
  SpotifyServiceErrorReason,
} from '@/types/spotify'
import { isSpotifyPlaylistId } from '@/utils/spotifyUrl'

/**
 * Spotify integration boundary. UI components never talk to Spotify directly:
 * metadata comes from our serverless function (/api/spotify/playlist), and
 * playback uses the official Spotify Embed URLs built here.
 */

const SPOTIFY_WEB_BASE = 'https://open.spotify.com'
const PLAYLIST_ENDPOINT = '/api/spotify/playlist'
const EMBED_QUERY = 'utm_source=generator&theme=0'

const ERROR_MESSAGES: Record<SpotifyServiceErrorReason, string> = {
  'invalid-url': 'This playlist link is not valid. Copy the link from Spotify and try again.',
  'not-found': 'We could not find this playlist. It may be private, deleted, or the link may be wrong.',
  private: 'This playlist is private. Make it public in Spotify, then try again.',
  'api-unavailable':
    'Playlist details are not available right now. The official Spotify player can still play this playlist.',
  'rate-limit': 'Spotify is receiving too many requests. Wait a moment and try again.',
  network: 'Could not reach the server. Check your internet connection and try again.',
  unknown: 'Something went wrong while loading the playlist. Try again.',
}

const KNOWN_ERROR_REASONS: SpotifyServiceErrorReason[] = [
  'invalid-url',
  'not-found',
  'private',
  'api-unavailable',
  'rate-limit',
  'network',
  'unknown',
]

export function getSpotifyErrorMessage(reason: SpotifyServiceErrorReason): string {
  return ERROR_MESSAGES[reason]
}

export function getSpotifyPlaylistUrl(playlistId: string): string {
  return `${SPOTIFY_WEB_BASE}/playlist/${encodeURIComponent(playlistId)}`
}

export function getSpotifyPlaylistEmbedUrl(playlistId: string): string {
  return `${SPOTIFY_WEB_BASE}/embed/playlist/${encodeURIComponent(playlistId)}?${EMBED_QUERY}`
}

export function getSpotifyTrackEmbedUrl(trackId: string): string {
  return `${SPOTIFY_WEB_BASE}/embed/track/${encodeURIComponent(trackId)}?${EMBED_QUERY}`
}

function failure(
  reason: SpotifyServiceErrorReason,
  message?: string,
  retryAfterSeconds?: number,
): SpotifyPlaylistFetchResult {
  const resolvedMessage = message ?? ERROR_MESSAGES[reason]
  if (retryAfterSeconds === undefined) {
    return { ok: false, reason, message: resolvedMessage }
  }
  return { ok: false, reason, message: resolvedMessage, retryAfterSeconds }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseErrorReason(value: unknown): SpotifyServiceErrorReason | null {
  if (typeof value === 'string' && (KNOWN_ERROR_REASONS as string[]).includes(value)) {
    return value as SpotifyServiceErrorReason
  }
  return null
}

function mapStatusToReason(status: number): SpotifyServiceErrorReason {
  if (status === 400) return 'invalid-url'
  if (status === 403) return 'private'
  if (status === 404) return 'not-found'
  if (status === 429) return 'rate-limit'
  if (status >= 500 || status === 200) return 'api-unavailable'
  return 'unknown'
}

function failureFromBody(body: unknown): SpotifyPlaylistFetchResult | null {
  if (!isRecord(body) || body.ok !== false || !isRecord(body.error)) return null

  const reason = parseErrorReason(body.error.reason) ?? 'unknown'
  const message = typeof body.error.message === 'string' ? body.error.message : undefined
  const retryAfterSeconds =
    typeof body.error.retryAfterSeconds === 'number' ? body.error.retryAfterSeconds : undefined

  return failure(reason, message, retryAfterSeconds)
}

function isPlaylistPayload(value: unknown): value is SpotifyPlaylist {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (value.trackCount === null || typeof value.trackCount === 'number') &&
    Array.isArray(value.tracks) &&
    typeof value.spotifyUrl === 'string' &&
    typeof value.hasMoreTracks === 'boolean' &&
    (value.ownerName === null || typeof value.ownerName === 'string') &&
    (value.description === null || typeof value.description === 'string') &&
    (value.artworkUrl === null || typeof value.artworkUrl === 'string') &&
    (value.totalDurationMs === null || typeof value.totalDurationMs === 'number')
  )
}

/**
 * Loads public playlist metadata through our serverless function.
 * API credentials stay on the server; this function only sends a playlist ID.
 */
export async function fetchSpotifyPlaylist(
  playlistId: string,
  options: { signal?: AbortSignal } = {},
): Promise<SpotifyPlaylistFetchResult> {
  if (!isSpotifyPlaylistId(playlistId)) {
    return failure('invalid-url')
  }

  let response: Response
  try {
    response = await fetch(`${PLAYLIST_ENDPOINT}?id=${encodeURIComponent(playlistId)}`, {
      signal: options.signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    return failure('network')
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return failure(mapStatusToReason(response.status))
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    return failure(mapStatusToReason(response.status))
  }

  const serverFailure = failureFromBody(body)
  if (serverFailure) return serverFailure

  if (response.ok && isRecord(body) && body.ok === true && isPlaylistPayload(body.playlist)) {
    return { ok: true, playlist: body.playlist }
  }

  return failure(mapStatusToReason(response.status))
}
