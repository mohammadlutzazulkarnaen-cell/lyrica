import type {
  LicensedLyricsMetadata,
  LyricsResult,
  LyricsSearchQuery,
  LyricsTrackQuery,
} from '@/types/lyrics'

export const LYRICS_UNAVAILABLE_MESSAGE = 'Lyrics are not currently available for this track.'

/**
 * Lyrics provider boundary. A licensed provider can implement this interface
 * later. Until rights and usage terms are clear, only original demo lines are
 * available, and synced lyrics stay false unless real timing is supplied.
 */
export interface LyricsProvider {
  readonly id: string
  readonly name: string
  searchLyrics(query: LyricsSearchQuery): Promise<LyricsResult[]>
  getLyrics(track: LyricsTrackQuery): Promise<LyricsResult | null>
  getLicensedLyricsMetadata(): Promise<LicensedLyricsMetadata>
}
