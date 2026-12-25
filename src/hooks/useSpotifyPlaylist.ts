import { useCallback, useEffect, useState } from 'react'
import { fetchSpotifyPlaylist, getSpotifyErrorMessage } from '@/services/spotify/spotifyService'
import type {
  SpotifyPlaylist,
  SpotifyPlaylistFetchResult,
  SpotifyServiceErrorReason,
} from '@/types/spotify'
import { isSpotifyPlaylistId } from '@/utils/spotifyUrl'

export type PlaylistLoadState =
  | { status: 'loading' }
  | { status: 'ready'; playlist: SpotifyPlaylist }
  | {
      status: 'error'
      reason: SpotifyServiceErrorReason
      message: string
      retryAfterSeconds?: number
    }

type SettledRequest = {
  key: string
  result: SpotifyPlaylistFetchResult
}

/** Loads playlist metadata for a route parameter and exposes a retry action. */
export function useSpotifyPlaylist(playlistId: string | undefined) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<SettledRequest | null>(null)

  const requestKey = `${playlistId ?? ''}:${attempt}`
  const isValidId = Boolean(playlistId && isSpotifyPlaylistId(playlistId))

  useEffect(() => {
    if (!playlistId || !isSpotifyPlaylistId(playlistId)) return

    const controller = new AbortController()
    const key = `${playlistId}:${attempt}`

    fetchSpotifyPlaylist(playlistId, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setSettled({ key, result })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setSettled({
          key,
          result: {
            ok: false,
            reason: 'network',
            message: getSpotifyErrorMessage('network'),
          },
        })
      })

    return () => controller.abort()
  }, [playlistId, attempt])

  let state: PlaylistLoadState
  if (!isValidId) {
    state = {
      status: 'error',
      reason: 'invalid-url',
      message: getSpotifyErrorMessage('invalid-url'),
    }
  } else if (!settled || settled.key !== requestKey) {
    state = { status: 'loading' }
  } else if (settled.result.ok) {
    state = { status: 'ready', playlist: settled.result.playlist }
  } else {
    state = {
      status: 'error',
      reason: settled.result.reason,
      message: settled.result.message,
      retryAfterSeconds: settled.result.retryAfterSeconds,
    }
  }

  const retry = useCallback(() => setAttempt((count) => count + 1), [])

  return { state, retry }
}
