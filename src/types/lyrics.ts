export interface LyricsTrackQuery {
  spotifyTrackId: string
  title: string
  artists: string[]
  durationMs?: number | null
}

export interface LyricsSearchQuery {
  title?: string
  artist?: string
}

export interface LyricsResult {
  id: string
  providerId: string
  title: string
  artist?: string
  stanzas: string[][]
  language: string
  /** True only when a provider supplies verified timing that matches the audio. */
  synced: boolean
  /** 'demo' means original lines written for LYRICA; 'licensed' means rights cleared. */
  kind: 'demo' | 'licensed'
  attribution: string
}

export interface LicensedLyricsMetadata {
  providerId: string | null
  available: boolean
  requiresLicense: boolean
  message: string
}

export type LyricsLookupResult =
  | { status: 'available'; lyrics: LyricsResult }
  | { status: 'unavailable'; message: string }
