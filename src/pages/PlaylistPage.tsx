import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AmbientBackground } from '@/components/common/AmbientBackground'
import { Logo } from '@/components/common/Logo'
import { PageTransition } from '@/components/common/PageTransition'
import { SiteFooter } from '@/components/landing/SiteFooter'
import { PlaylistEmbedFallback } from '@/components/playlist/PlaylistEmbedFallback'
import { PlaylistErrorState } from '@/components/playlist/PlaylistErrorState'
import { PlaylistHero } from '@/components/playlist/PlaylistHero'
import { PlaylistPlayerPanel } from '@/components/playlist/PlaylistPlayerPanel'
import { PlaylistSkeleton } from '@/components/playlist/PlaylistSkeleton'
import { PlaylistTrackList } from '@/components/playlist/PlaylistTrackList'
import { useSpotifyPlaylist } from '@/hooks/useSpotifyPlaylist'
import { isSpotifyPlaylistId } from '@/utils/spotifyUrl'

const PLAYER_PANEL_ID = 'spotify-player'

function PlaylistView({ playlistId }: { playlistId: string | undefined }) {
  const { state, retry } = useSpotifyPlaylist(playlistId)
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null)

  const playlist = state.status === 'ready' ? state.playlist : null
  const selectedTrack =
    playlist && selectedTrackId
      ? (playlist.tracks.find((track) => track.id === selectedTrackId) ?? null)
      : null
  const isValidId = Boolean(playlistId && isSpotifyPlaylistId(playlistId))

  const handleSelectTrack = useCallback((trackId: string) => {
    setSelectedTrackId(trackId)
    if (!window.matchMedia('(max-width: 1023px)').matches) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => {
      document
        .getElementById(PLAYER_PANEL_ID)
        ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
    })
  }, [])

  const handleClearTrack = useCallback(() => setSelectedTrackId(null), [])

  const immersiveTo =
    isValidId && playlistId
      ? `/player/${playlistId}${selectedTrack ? `?track=${encodeURIComponent(selectedTrack.id)}` : ''}`
      : '/'

  return (
    <>
      <AmbientBackground />

      <div className="relative flex min-h-svh flex-col">
        <header className="relative z-20 border-b border-line/60">
          <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-10 lg:px-14">
            <Logo />

            <nav aria-label="Playlist">
              <Link
                to="/"
                className="group relative inline-flex items-center py-2 font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-stone transition-colors duration-300 hover:text-paper"
              >
                Change playlist
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-0 h-px w-0 bg-gold transition-[width] duration-500 ease-out group-hover:w-full"
                />
              </Link>
            </nav>
          </div>
        </header>

        <PageTransition className="relative z-10 mx-auto w-full max-w-[1400px] flex-1 px-6 pb-20 pt-10 md:px-10 md:pt-14 lg:px-14">
          {state.status === 'loading' && <PlaylistSkeleton />}

          {state.status === 'error' &&
            (state.reason === 'api-unavailable' && isValidId && playlistId ? (
              <PlaylistEmbedFallback
                playlistId={playlistId}
                notice={state.message}
                immersiveTo={`/player/${playlistId}`}
              />
            ) : (
              <PlaylistErrorState
                reason={state.reason}
                message={state.message}
                onRetry={state.reason === 'invalid-url' ? undefined : retry}
              />
            ))}

          {state.status === 'ready' && playlist && isValidId && playlistId && (
            <>
              <PlaylistHero playlist={playlist} immersiveTo={immersiveTo} />

              <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 xl:gap-16">
                <section aria-labelledby="tracks-heading" className="min-w-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2
                      id="tracks-heading"
                      className="font-serif text-[clamp(2.625rem,3.4vw,3rem)] font-normal leading-none text-paper"
                    >
                      Tracks
                    </h2>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
                      {playlist.trackCount !== null
                        ? `${playlist.trackCount} ${playlist.trackCount === 1 ? 'track' : 'tracks'}`
                        : 'Track list not shared'}
                    </p>
                  </div>

                  <PlaylistTrackList
                    tracks={playlist.tracks}
                    trackCount={playlist.trackCount}
                    selectedTrackId={selectedTrackId}
                    onSelectTrack={handleSelectTrack}
                  />

                  {playlist.trackCount !== null &&
                    playlist.tracks.length < playlist.trackCount && (
                      <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-ash">
                        Showing {playlist.tracks.length} of {playlist.trackCount} tracks from Spotify.
                        {playlist.hasMoreTracks
                          ? ' Open the playlist in Spotify for the full list.'
                          : ''}
                      </p>
                    )}
                </section>

                <PlaylistPlayerPanel
                  panelId={PLAYER_PANEL_ID}
                  playlistId={playlistId}
                  playlistName={playlist.name}
                  hasTrackList={playlist.tracks.length > 0}
                  selectedTrack={selectedTrack}
                  onClearTrack={handleClearTrack}
                />
              </div>
            </>
          )}
        </PageTransition>

        <SiteFooter />
      </div>
    </>
  )
}

export default function PlaylistPage() {
  const { playlistId } = useParams<{ playlistId: string }>()

  // Remount when the playlist changes so selection and load state stay in sync.
  return <PlaylistView key={playlistId ?? 'missing'} playlistId={playlistId} />
}
