import { useEffect, useState } from 'react'
import { LYRICS_UNAVAILABLE_MESSAGE } from '@/services/lyrics/lyricsProvider'
import { lookupLicensedLyrics } from '@/services/lyrics/lyricsService'
import type { LyricsLookupResult, LyricsResult, LyricsTrackQuery } from '@/types/lyrics'

export type LyricsLoadState =
  | { status: 'loading' }
  | { status: 'available'; lyrics: LyricsResult }
  | { status: 'unavailable'; message: string }

/**
 * Asks our own serverless function for licensed lyrics for one track. When no
 * licensed provider is connected, the state becomes "unavailable" with the
 * standard message. Demo preview lines are handled separately by the player.
 */
export function useLyrics(track: LyricsTrackQuery | null) {
  const [settled, setSettled] = useState<{ key: string; result: LyricsLookupResult } | null>(null)
  const requestKey = track ? `${track.spotifyTrackId}:${track.title}` : 'none'

  useEffect(() => {
    if (!track) return

    const controller = new AbortController()
    const key = `${track.spotifyTrackId}:${track.title}`

    lookupLicensedLyrics(track, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setSettled({ key, result })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setSettled({
          key,
          result: { status: 'unavailable', message: LYRICS_UNAVAILABLE_MESSAGE },
        })
      })

    return () => controller.abort()
  }, [track])

  if (!track) {
    return { status: 'unavailable', message: LYRICS_UNAVAILABLE_MESSAGE } satisfies LyricsLoadState
  }

  if (!settled || settled.key !== requestKey) {
    return { status: 'loading' } satisfies LyricsLoadState
  }

  if (settled.result.status === 'available') {
    return { status: 'available', lyrics: settled.result.lyrics } satisfies LyricsLoadState
  }

  return { status: 'unavailable', message: settled.result.message } satisfies LyricsLoadState
}
