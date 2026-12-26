import { SpotifyEmbed } from '@/components/player/SpotifyEmbed'
import type { SpotifyTrack } from '@/types/spotify'

type PlaylistPlayerPanelProps = {
  panelId: string
  playlistId: string
  playlistName: string
  hasTrackList: boolean
  selectedTrack: SpotifyTrack | null
  onClearTrack: () => void
}

/**
 * Sticky listening panel. It shows the playlist Embed by default and swaps to
 * a single-track Embed when a track is chosen from the list.
 */
export function PlaylistPlayerPanel({
  panelId,
  playlistId,
  playlistName,
  hasTrackList,
  selectedTrack,
  onClearTrack,
}: PlaylistPlayerPanelProps) {
  const embedHeight = selectedTrack ? 152 : 352
  const embedTitle = selectedTrack
    ? `Spotify player for ${selectedTrack.title}`
    : `Spotify player for ${playlistName}`

  return (
    <aside id={panelId} aria-label="Spotify player" className="min-w-0 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-line bg-ink-soft/80 p-4 backdrop-blur-md sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold">In the player</p>

          {selectedTrack && (
            <button
              type="button"
              onClick={onClearTrack}
              className="liquid-glass rounded-full px-4 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-stone transition-colors duration-300 hover:text-paper"
            >
              Full playlist
            </button>
          )}
        </div>

        {selectedTrack ? (
          <>
            <p className="mt-3 truncate font-serif text-2xl leading-tight text-paper">
              {selectedTrack.title}
            </p>
            <p className="mt-1 truncate font-sans text-[12px] text-stone">
              {selectedTrack.artists.length > 0
                ? selectedTrack.artists.join(', ')
                : 'Artist not listed'}
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 font-serif text-2xl italic leading-tight text-paper">
              The full playlist
            </p>
            <p className="mt-1 font-sans text-[12px] text-stone">
              {hasTrackList
                ? 'Choose a track to load it here, or press play to start the playlist.'
                : 'Press play to start the full playlist in Spotify.'}
            </p>
          </>
        )}

        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-ink">
          <SpotifyEmbed
            kind={selectedTrack ? 'track' : 'playlist'}
            id={selectedTrack ? selectedTrack.id : playlistId}
            title={embedTitle}
            height={embedHeight}
          />
        </div>

        <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.04em] text-ash">
          Playback by Spotify Embed. LYRICA cannot control play, pause or seeking from outside the
          player.
        </p>
      </div>
    </aside>
  )
}
