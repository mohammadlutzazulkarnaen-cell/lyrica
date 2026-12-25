export type SpotifyPlaylistErrorReason =
  | 'empty'
  | 'malformed'
  | 'unsupported-link'
  | 'invalid-id'

export type SpotifyPlaylistLookup =
  | { ok: true; playlistId: string; normalizedUrl: string }
  | { ok: false; reason: SpotifyPlaylistErrorReason; message: string }

export type SpotifyServiceErrorReason =
  | 'invalid-url'
  | 'not-found'
  | 'private'
  | 'api-unavailable'
  | 'rate-limit'
  | 'network'
  | 'unknown'

export interface SpotifyTrack {
  id: string
  title: string
  artists: string[]
  albumArt: string | null
  durationMs: number | null
  spotifyUrl: string | null
}

export interface SpotifyPlaylist {
  id: string
  name: string
  ownerName: string | null
  description: string | null
  artworkUrl: string | null
  /** Null when Spotify did not share the playlist contents with this app. */
  trackCount: number | null
  tracks: SpotifyTrack[]
  hasMoreTracks: boolean
  totalDurationMs: number | null
  spotifyUrl: string
}

export type SpotifyPlaylistFetchResult =
  | { ok: true; playlist: SpotifyPlaylist }
  | {
      ok: false
      reason: SpotifyServiceErrorReason
      message: string
      retryAfterSeconds?: number
    }
