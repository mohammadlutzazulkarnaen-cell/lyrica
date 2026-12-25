import { ArrowUpRight, Disc3, Maximize2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SpotifyPlaylist } from '@/types/spotify'
import { formatLongDuration } from '@/utils/format'

type PlaylistHeroProps = {
  playlist: SpotifyPlaylist
  immersiveTo: string
}

export function PlaylistHero({ playlist, immersiveTo }: PlaylistHeroProps) {
  const { name, ownerName, description, artworkUrl, trackCount, totalDurationMs, spotifyUrl } =
    playlist

  const metaParts: string[] = []
  if (trackCount !== null) {
    metaParts.push(`${trackCount} ${trackCount === 1 ? 'track' : 'tracks'}`)
  }
  if (totalDurationMs) metaParts.push(formatLongDuration(totalDurationMs))

  return (
    <section
      aria-labelledby="playlist-title"
      className="grid items-end gap-8 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-12"
    >
      <div className="relative aspect-square w-full max-w-[280px] overflow-hidden rounded-lg border border-line bg-surface shadow-[0_36px_90px_-36px_rgba(0,0,0,0.9)] md:max-w-none">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt={`${name} cover`}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        ) : (
          <div aria-hidden="true" className="flex size-full items-center justify-center text-ash">
            <Disc3 className="size-16 stroke-[1]" />
          </div>
        )}
      </div>

      <div className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">Playlist</p>

        <h1
          id="playlist-title"
          className="mt-4 break-words font-serif text-[clamp(2.625rem,5vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.01em] text-paper"
        >
          {name}
        </h1>

        {ownerName && (
          <p className="mt-4 font-sans text-[13px] text-stone">
            by <span className="font-medium text-paper/90">{ownerName}</span>
          </p>
        )}

        {metaParts.length > 0 && (
          <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ash">
            {metaParts.map((part, index) => (
              <span key={part} className="inline-flex items-center gap-2.5">
                {index > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-ash/70" />}
                {part}
              </span>
            ))}
          </p>
        )}

        {description && (
          <p className="mt-5 line-clamp-3 max-w-xl whitespace-pre-line font-sans text-[14px] leading-relaxed text-stone">
            {description}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to={immersiveTo}
            className="group inline-flex items-center gap-2.5 rounded-full bg-gold px-6 py-3.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink transition-[background-color,transform] duration-300 hover:bg-[#e2d5b8] active:scale-[0.985]"
          >
            <Maximize2 aria-hidden="true" className="size-4" />
            Enter Immersive Mode
          </Link>

          {spotifyUrl && (
            <a
              href={spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full border border-line px-5 py-3.5 font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-stone transition-colors duration-300 hover:border-gold/50 hover:text-paper"
            >
              Open in Spotify
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
