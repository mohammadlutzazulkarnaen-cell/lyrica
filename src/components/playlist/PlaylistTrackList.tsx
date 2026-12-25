import { ArrowUpRight, Disc3, Play } from 'lucide-react'
import type { SpotifyTrack } from '@/types/spotify'
import { formatDuration } from '@/utils/format'

type PlaylistTrackListProps = {
  tracks: SpotifyTrack[]
  trackCount: number | null
  selectedTrackId: string | null
  onSelectTrack: (trackId: string) => void
}

export function PlaylistTrackList({
  tracks,
  trackCount,
  selectedTrackId,
  onSelectTrack,
}: PlaylistTrackListProps) {
  if (tracks.length === 0) {
    return (
      <p className="mt-6 rounded-xl border border-line bg-ink-soft/60 px-5 py-6 font-sans text-[14px] leading-relaxed text-stone">
        {trackCount === null
          ? 'Spotify did not share the track list for this playlist with LYRICA. You can still play the full playlist in the Spotify player.'
          : 'Spotify did not share any playable tracks for this playlist. You can still play the full playlist in the Spotify player.'}
      </p>
    )
  }

  return (
    <ol className="mt-5 divide-y divide-line/70 border-y border-line/70">
      {tracks.map((track, index) => {
        const isSelected = track.id === selectedTrackId
        const artists = track.artists.length > 0 ? track.artists.join(', ') : 'Artist not listed'
        const duration = track.durationMs !== null ? formatDuration(track.durationMs) : null

        return (
          <li
            key={`${track.id}-${index}`}
            className={`group flex items-center gap-3 px-2 py-3.5 transition-colors duration-300 sm:gap-5 sm:px-3 ${
              isSelected ? 'bg-raised/50' : 'hover:bg-raised/25'
            }`}
          >
            <span
              aria-hidden="true"
              className="w-6 shrink-0 text-center font-mono text-[11px] tabular-nums text-ash sm:w-8"
            >
              {String(index + 1).padStart(2, '0')}
            </span>

            <div className="size-11 shrink-0 overflow-hidden rounded border border-line/80 bg-surface sm:size-12">
              {track.albumArt ? (
                <img
                  src={track.albumArt}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-ash">
                  <Disc3 aria-hidden="true" className="size-5 stroke-[1.25]" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`truncate font-sans text-[14px] font-medium ${
                  isSelected ? 'text-gold' : 'text-paper'
                }`}
              >
                {track.title}
              </p>
              <p className="mt-0.5 truncate font-sans text-[12px] text-stone">
                {artists}
                {duration && (
                  <span className="font-mono text-[11px] text-ash sm:hidden"> · {duration}</span>
                )}
              </p>
            </div>

            {duration && (
              <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-ash sm:block">
                {duration}
              </span>
            )}

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectTrack(track.id)}
                aria-pressed={isSelected}
                aria-label={`Play ${track.title} in the Spotify player`}
                className={`inline-flex size-9 items-center justify-center rounded-full border transition-colors duration-300 ${
                  isSelected
                    ? 'border-gold/60 bg-gold/10 text-gold'
                    : 'border-line text-stone hover:border-gold/50 hover:text-paper'
                }`}
              >
                <Play aria-hidden="true" className="size-3.5 translate-x-px fill-current" />
              </button>

              {track.spotifyUrl && (
                <a
                  href={track.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${track.title} in Spotify`}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-transparent text-ash transition-colors duration-300 hover:border-line hover:text-paper"
                >
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
