import { LYRICS_UNAVAILABLE_MESSAGE } from './lyricsProvider'
import type { LyricsProvider } from './lyricsProvider'
import type {
  LicensedLyricsMetadata,
  LyricsResult,
  LyricsSearchQuery,
  LyricsTrackQuery,
} from '@/types/lyrics'

interface DemoPiece {
  id: string
  title: string
  language: string
  stanzas: string[][]
}

/**
 * Original demo lines written for LYRICA. They are not the lyrics of any
 * Spotify track and carry no timing data. Production lyrics come only from a
 * licensed provider behind api/lyrics/lookup.ts.
 */
const DEMO_PIECES: DemoPiece[] = [
  {
    id: 'demo-paper-boats',
    title: 'Paper Boats',
    language: 'en',
    stanzas: [
      [
        'We folded mornings out of old receipts',
        'and set them down the gutter after rain',
        'they turned the corner past the bakery lights',
        'and none of them came back the same',
      ],
      [
        'The river keeps no record of the names',
        'it only knows the shape of what we gave',
        'so let the paper soften at the seams',
        'and let the current carry what it saves',
      ],
    ],
  },
  {
    id: 'demo-quiet-hours',
    title: 'Quiet Hours',
    language: 'en',
    stanzas: [
      [
        'The house forgets the sound of keys',
        'somewhere between the lamp and dawn',
        'a chair still holds the shape of someone',
        'who left the radio turned on',
      ],
      [
        'Nothing here is asking to be fixed',
        'the kettle hums, the window fogs',
        'we measure time in softened things',
        'in folded sleeves and sleeping dogs',
      ],
    ],
  },
  {
    id: 'demo-north-window',
    title: 'North Window',
    language: 'en',
    stanzas: [
      [
        'Snow writes a letter on the glass',
        'in letters we have not learned yet',
        'the hallway answers with a sigh',
        'the floor is cold beneath our feet',
      ],
      [
        "If morning comes without a map",
        "we'll follow where the light has been",
        'a pale and patient kind of luck',
        'that finds the corners of the room',
      ],
    ],
  },
]

const DEMO_PROVIDER_ID = 'lyrica-demo'
const DEMO_ATTRIBUTION = 'Original demo lyrics written for LYRICA.'

function toResult(piece: DemoPiece): LyricsResult {
  return {
    id: piece.id,
    providerId: DEMO_PROVIDER_ID,
    title: piece.title,
    artist: 'LYRICA Demo',
    stanzas: piece.stanzas.map((stanza) => [...stanza]),
    language: piece.language,
    synced: false,
    kind: 'demo',
    attribution: DEMO_ATTRIBUTION,
  }
}

function hashSeed(seed: string): number {
  let hash = 0
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0
  }
  return hash
}

class DemoLyricsProvider implements LyricsProvider {
  readonly id = DEMO_PROVIDER_ID
  readonly name = 'LYRICA original demo lyrics'

  async searchLyrics(query: LyricsSearchQuery): Promise<LyricsResult[]> {
    const title = query.title?.trim().toLowerCase() ?? ''
    const artist = query.artist?.trim().toLowerCase() ?? ''
    if (!title && !artist) return []

    return DEMO_PIECES.filter((piece) => {
      const matchesTitle = title.length === 0 || piece.title.toLowerCase().includes(title)
      const matchesArtist =
        artist.length === 0 || 'lyrica demo'.includes(artist) || artist.includes('lyrica')
      return matchesTitle && matchesArtist
    }).map(toResult)
  }

  /** Demo lyrics exist only for demo IDs. Real Spotify tracks return null. */
  async getLyrics(track: LyricsTrackQuery): Promise<LyricsResult | null> {
    const piece = DEMO_PIECES.find((candidate) => candidate.id === track.spotifyTrackId)
    return piece ? toResult(piece) : null
  }

  async getLicensedLyricsMetadata(): Promise<LicensedLyricsMetadata> {
    return {
      providerId: null,
      available: false,
      requiresLicense: true,
      message: LYRICS_UNAVAILABLE_MESSAGE,
    }
  }

  /**
   * Development preview only. Returns one original demo piece chosen from the
   * seed. It is always marked as demo text, never as this song's lyrics.
   */
  getPreviewLyrics(seed: string): LyricsResult {
    const piece = DEMO_PIECES[hashSeed(seed) % DEMO_PIECES.length]
    return toResult(piece)
  }
}

export const demoLyricsProvider = new DemoLyricsProvider()
