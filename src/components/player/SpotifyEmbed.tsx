import {
  getSpotifyPlaylistEmbedUrl,
  getSpotifyTrackEmbedUrl,
} from '@/services/spotify/spotifyService'

type SpotifyEmbedProps = {
  kind: 'playlist' | 'track'
  id: string
  title: string
  height: number
  className?: string
}

/**
 * Official Spotify Embed. Playback and its controls live inside the iframe;
 * LYRICA cannot drive play, pause, seeking or track changes from outside it.
 */
export function SpotifyEmbed({ kind, id, title, height, className = '' }: SpotifyEmbedProps) {
  const src =
    kind === 'playlist' ? getSpotifyPlaylistEmbedUrl(id) : getSpotifyTrackEmbedUrl(id)

  return (
    <iframe
      key={`${kind}-${id}`}
      src={src}
      title={title}
      width="100%"
      height={height}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      className={`block w-full rounded-xl border-0 ${className}`}
    />
  )
}
