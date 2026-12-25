import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * GET /api/lyrics/lookup?trackId=...&title=...&artist=...
 *
 * Production boundary for licensed lyrics. No licensed lyrics provider is
 * connected in this build, so every lookup reports that lyrics are
 * unavailable. Original demo lyrics live in src/services/lyrics and are never
 * presented as the lyrics of a Spotify track.
 *
 * To connect a provider:
 * 1. Add its API key as a server environment variable (never a VITE_ prefix).
 * 2. Call the provider here, after checking its terms and usage rights.
 * 3. Return { ok: true, available: true, providerId, lyrics } where lyrics
 *    matches LyricsResult in src/types/lyrics.ts. Keep synced: false unless
 *    the provider supplies verified timing that matches the audio.
 */

const TRACK_ID_PATTERN = /^[A-Za-z0-9]{22}$/
// Keep in sync with LYRICS_UNAVAILABLE_MESSAGE in src/services/lyrics/lyricsProvider.ts.
const LYRICS_UNAVAILABLE_MESSAGE = 'Lyrics are not currently available for this track.'

function sendJson(
  response: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value)
  response.end(JSON.stringify(body))
}

export default function handler(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    sendJson(response, 405, { ok: false, message: 'Method not allowed.' }, { 'Cache-Control': 'no-store' })
    return
  }

  let trackId = ''
  try {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost')
    trackId = (requestUrl.searchParams.get('trackId') ?? '').trim()
  } catch {
    trackId = ''
  }

  if (!TRACK_ID_PATTERN.test(trackId)) {
    sendJson(response, 400, { ok: false, message: 'A valid trackId is required.' }, { 'Cache-Control': 'no-store' })
    return
  }

  sendJson(
    response,
    200,
    {
      ok: true,
      available: false,
      providerId: null,
      requiresLicense: true,
      message: LYRICS_UNAVAILABLE_MESSAGE,
    },
    { 'Cache-Control': 'no-store' },
  )
}
