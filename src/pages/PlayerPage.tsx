import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AmbientBackground } from '@/components/common/AmbientBackground'
import { Logo } from '@/components/common/Logo'
import { LyricsStage } from '@/components/lyrics/LyricsStage'
import { PlayerBackground } from '@/components/player/PlayerBackground'
import { PlayerControls } from '@/components/player/PlayerControls'
import { PlayerHeader } from '@/components/player/PlayerHeader'
import { useFullscreen } from '@/hooks/useFullscreen'
import { useLyrics } from '@/hooks/useLyrics'
import { usePlayerShortcuts } from '@/hooks/usePlayerShortcuts'
import { useSpotifyPlaylist } from '@/hooks/useSpotifyPlaylist'
import { demoLyricsProvider } from '@/services/lyrics/demoLyricsProvider'
import { getSpotifyPlaylistUrl } from '@/services/spotify/spotifyService'
import type { LyricsTrackQuery } from '@/types/lyrics'
import type { PlayerMode } from '@/types/player'
import type { SpotifyTrack } from '@/types/spotify'
import { readStoredPlayerMode, storePlayerMode } from '@/utils/playerMode'
import { isSpotifyPlaylistId } from '@/utils/spotifyUrl'

const NO_TRACKS: SpotifyTrack[] = []

function InvalidPlayerRoute() {
  return (
    <>
      <AmbientBackground />
      <main className="relative flex min-h-svh flex-col items-center justify-center px-6 text-center">
        <Logo />
        <h1 className="mt-10 font-serif text-4xl font-normal text-paper">
          This playlist link is not valid.
        </h1>
        <p className="mt-4 max-w-sm font-sans text-[14px] leading-relaxed text-stone">
          Open a playlist from the home page, then choose Enter Immersive Mode.
        </p>
        <Link
          to="/"
          className="liquid-glass-gold mt-8 inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-paper transition-transform duration-300 active:scale-[0.985]"
        >
          Back to home
        </Link>
      </main>
    </>
  )
}

function PlayerView({ playlistId }: { playlistId: string }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { state: playlistState } = useSpotifyPlaylist(playlistId)

  const playlist = playlistState.status === 'ready' ? playlistState.playlist : null
  const tracks = playlist ? playlist.tracks : NO_TRACKS

  const requestedTrackParam = searchParams.get('track')
  const requestedTrackId =
    requestedTrackParam && isSpotifyPlaylistId(requestedTrackParam) ? requestedTrackParam : null

  const [activeTrackId, setActiveTrackId] = useState<string | null>(requestedTrackId)

  const selectedTrack = useMemo(() => {
    if (tracks.length === 0) return null
    if (activeTrackId) {
      const match = tracks.find((track) => track.id === activeTrackId)
      if (match) return match
    }
    return tracks[0]
  }, [tracks, activeTrackId])

  const selectedIndex = selectedTrack
    ? tracks.findIndex((track) => track.id === selectedTrack.id)
    : -1
  const canNavigateTracks = tracks.length > 1 && selectedIndex >= 0

  const selectTrackAt = useCallback(
    (index: number) => {
      if (tracks.length === 0) return
      const nextTrack = tracks[(index + tracks.length) % tracks.length]
      setActiveTrackId(nextTrack.id)
      setSearchParams({ track: nextTrack.id }, { replace: true })
    },
    [tracks, setSearchParams],
  )

  const handlePreviousTrack = canNavigateTracks ? () => selectTrackAt(selectedIndex - 1) : undefined
  const handleNextTrack = canNavigateTracks ? () => selectTrackAt(selectedIndex + 1) : undefined

  const [mode, setMode] = useState<PlayerMode>(() => readStoredPlayerMode())

  useEffect(() => {
    storePlayerMode(mode)
  }, [mode])

  const {
    isFullscreen,
    supported: fullscreenSupported,
    toggle: toggleFullscreen,
    exit: exitFullscreen,
  } = useFullscreen()

  const handleEscape = useCallback(() => {
    if (document.fullscreenElement) {
      void exitFullscreen()
      return
    }
    navigate(`/playlist/${playlistId}`)
  }, [exitFullscreen, navigate, playlistId])

  usePlayerShortcuts({
    onEscape: handleEscape,
    onToggleFullscreen: fullscreenSupported ? toggleFullscreen : undefined,
    onPreviousTrack: handlePreviousTrack,
    onNextTrack: handleNextTrack,
  })

  const lyricsTrack = useMemo<LyricsTrackQuery | null>(() => {
    if (!selectedTrack) return null
    return {
      spotifyTrackId: selectedTrack.id,
      title: selectedTrack.title,
      artists: selectedTrack.artists,
      durationMs: selectedTrack.durationMs,
    }
  }, [selectedTrack])

  const lyricsState = useLyrics(lyricsTrack)

  const demoSeed = selectedTrack?.id ?? requestedTrackId ?? playlistId
  const demoPreview = useMemo(() => demoLyricsProvider.getPreviewLyrics(demoSeed), [demoSeed])
  const [openDemoSeed, setOpenDemoSeed] = useState<string | null>(null)
  const showDemo = openDemoSeed === demoSeed

  const handleShowDemo = useCallback(() => setOpenDemoSeed(demoSeed), [demoSeed])
  const handleHideDemo = useCallback(() => setOpenDemoSeed(null), [])

  let title: string
  let subtitle: string

  if (selectedTrack) {
    title = selectedTrack.title
    subtitle =
      selectedTrack.artists.length > 0 ? selectedTrack.artists.join(', ') : 'Artist not listed'
  } else if (playlist) {
    title = playlist.name
    subtitle = playlist.ownerName ? `Playlist · ${playlist.ownerName}` : 'Playlist'
  } else if (requestedTrackId) {
    title = 'Your selection'
    subtitle = 'Spotify Embed'
  } else {
    title = playlistState.status === 'loading' ? 'Opening the room…' : 'Your playlist'
    subtitle = playlistState.status === 'loading' ? '' : 'Spotify Embed'
  }

  const artworkUrl = selectedTrack?.albumArt ?? playlist?.artworkUrl ?? null

  const embedKind: 'playlist' | 'track' = selectedTrack || requestedTrackId ? 'track' : 'playlist'
  const embedId = selectedTrack?.id ?? requestedTrackId ?? playlistId
  const openInSpotifyUrl =
    selectedTrack?.spotifyUrl ?? playlist?.spotifyUrl ?? getSpotifyPlaylistUrl(playlistId)

  const hints: string[] = []
  if (fullscreenSupported) hints.push('F Fullscreen')
  hints.push('Esc Back')
  if (canNavigateTracks) hints.push('← → Change track')

  return (
    <div className="relative flex h-svh min-h-svh flex-col overflow-hidden bg-ink">
      <PlayerBackground mode={mode} artworkUrl={artworkUrl} />

      <PlayerHeader
        playlistId={playlistId}
        title={title}
        subtitle={subtitle}
        isFullscreen={isFullscreen}
        fullscreenSupported={fullscreenSupported}
        onToggleFullscreen={toggleFullscreen}
      />

      <main className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-5 py-6 sm:px-8 md:px-12">
        <div className="mx-auto w-full max-w-4xl">
          <LyricsStage
            state={lyricsState}
            demoPreview={demoPreview}
            showDemo={showDemo}
            hasTrack={Boolean(lyricsTrack)}
            onShowDemo={handleShowDemo}
            onHideDemo={handleHideDemo}
          />
        </div>
      </main>

      <PlayerControls
        embedKind={embedKind}
        embedId={embedId}
        embedTitle={`Spotify player for ${title}`}
        mode={mode}
        onModeChange={setMode}
        trackPosition={canNavigateTracks ? { index: selectedIndex, total: tracks.length } : null}
        onPreviousTrack={handlePreviousTrack}
        onNextTrack={handleNextTrack}
        openInSpotifyUrl={openInSpotifyUrl}
        hints={hints}
      />
    </div>
  )
}

export default function PlayerPage() {
  const { playlistId } = useParams<{ playlistId: string }>()

  if (!playlistId || !isSpotifyPlaylistId(playlistId)) {
    return <InvalidPlayerRoute />
  }

  return <PlayerView key={playlistId} playlistId={playlistId} />
}
