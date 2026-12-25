import { ArrowUpRight, Maximize2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SpotifyEmbed } from '@/components/player/SpotifyEmbed'
import { getSpotifyPlaylistUrl } from '@/services/spotify/spotifyService'

type PlaylistEmbedFallbackProps = {
  playlistId: string
  notice: string
  immersiveTo: string
}

/**
 * Shown when the playlist link is valid but server-side metadata is not
 * available. The official Embed still shows and plays the playlist, so the
 * page stays useful without inventing any metadata.
 */
export function PlaylistEmbedFallback({
  playlistId,
  notice,
  immersiveTo,
}: PlaylistEmbedFallbackProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">Playlist</p>

      <h1 className="mt-5 font-serif text-[clamp(2.625rem,5vw,3.5rem)] font-normal leading-[1.05] text-paper">
        Ready for the <em className="italic">first note.</em>
      </h1>

      <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-relaxed text-stone">
        {notice}
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link
          to={immersiveTo}
          className="inline-flex items-center gap-2.5 rounded-full bg-gold px-6 py-3.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink transition-[background-color,transform] duration-300 hover:bg-[#e2d5b8] active:scale-[0.985]"
        >
          <Maximize2 aria-hidden="true" className="size-4" />
          Enter Immersive Mode
        </Link>

        <a
          href={getSpotifyPlaylistUrl(playlistId)}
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
      </div>

      <div className="mx-auto mt-10 max-w-md overflow-hidden rounded-2xl border border-line bg-ink-soft/80 p-3 backdrop-blur-md">
        <SpotifyEmbed
          kind="playlist"
          id={playlistId}
          title="Spotify player for this playlist"
          height={352}
        />
      </div>

      <p className="mx-auto mt-4 max-w-md font-mono text-[10px] leading-relaxed tracking-[0.04em] text-ash">
        The player above holds the playlist name, artwork and tracks. Playback by Spotify Embed;
        LYRICA cannot control play, pause or seeking from outside the player.
      </p>
    </div>
  )
}
