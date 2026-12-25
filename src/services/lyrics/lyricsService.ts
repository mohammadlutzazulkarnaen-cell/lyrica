import { LYRICS_UNAVAILABLE_MESSAGE } from './lyricsProvider'
import type { LyricsLookupResult, LyricsResult, LyricsTrackQuery } from '@/types/lyrics'

/**
 * Lyrics integration boundary for the browser. It only calls our own
 * serverless function (/api/lyrics/lookup); it never calls a third-party
 * lyrics service. Demo preview lines stay in demoLyricsProvider.ts.
 */

const LYRICS_ENDPOINT = '/api/lyrics/lookup'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLyricsResult(value: unknown): value is LyricsResult {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.providerId === 'string' &&
    typeof value.title === 'string' &&
    Array.isArray(value.stanzas) &&
    value.stanzas.every(
      (stanza) => Array.isArray(stanza) && stanza.every((line) => typeof line === 'string'),
    ) &&
    typeof value.synced === 'boolean' &&
    (value.kind === 'demo' || value.kind === 'licensed') &&
    typeof value.attribution === 'string'
  )
}

function unavailable(message: string = LYRICS_UNAVAILABLE_MESSAGE): LyricsLookupResult {
  return { status: 'unavailable', message }
}

export async function lookupLicensedLyrics(
  track: LyricsTrackQuery,
  options: { signal?: AbortSignal } = {},
): Promise<LyricsLookupResult> {
  const params = new URLSearchParams({
    trackId: track.spotifyTrackId,
    title: track.title,
    artist: track.artists.join(', '),
  })

  let response: Response
  try {
    response = await fetch(`${LYRICS_ENDPOINT}?${params.toString()}`, {
      signal: options.signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    return unavailable()
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!response.ok || !contentType.includes('application/json')) {
    return unavailable()
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    return unavailable()
  }

  if (!isRecord(body) || body.ok !== true) {
    return unavailable()
  }

  if (body.available === true && isLyricsResult(body.lyrics)) {
    return { status: 'available', lyrics: body.lyrics }
  }

  const message =
    typeof body.message === 'string' && body.message.trim().length > 0
      ? body.message
      : LYRICS_UNAVAILABLE_MESSAGE

  return unavailable(message)
}
