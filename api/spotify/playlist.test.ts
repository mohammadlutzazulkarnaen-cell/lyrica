import type { IncomingMessage, ServerResponse } from 'node:http'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '../../src/test/http'
import handler from './playlist'

const ID = '37i9dQZF1DXcBWIGoYBM5M'
const TRACK_A = '4uLU6hMCjMI75M1A2tKUQC'
const TRACK_B = '11dFghVXANMlKmJXsNCbNl'

interface PlaylistBody {
  id: string
  name: string
  ownerName: string | null
  description: string | null
  artworkUrl: string | null
  trackCount: number | null
  tracks: Array<{
    id: string
    title: string
    artists: string[]
    albumArt: string | null
    durationMs: number | null
    spotifyUrl: string | null
  }>
  hasMoreTracks: boolean
  totalDurationMs: number | null
  spotifyUrl: string
}

interface ApiBody {
  ok?: boolean
  playlist?: PlaylistBody
  error?: { reason: string; message: string; retryAfterSeconds?: number }
  message?: string
}

interface HandlerResult {
  status: number
  headers: Record<string, string>
  body: ApiBody
}

function callHandler(id: string | null = ID, method = 'GET'): Promise<HandlerResult> {
  return new Promise((resolve, reject) => {
    let statusCode = 200
    const headers: Record<string, string> = {}
    const query = id === null ? '' : `?id=${encodeURIComponent(id)}`
    const req = { method, url: `/api/spotify/playlist${query}` }
    const res = {
      get statusCode() {
        return statusCode
      },
      set statusCode(value: number) {
        statusCode = value
      },
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = String(value)
      },
      end(body: string) {
        resolve({ status: statusCode, headers, body: JSON.parse(body) as ApiBody })
      },
    }
    Promise.resolve(handler(req as unknown as IncomingMessage, res as unknown as ServerResponse)).catch(
      reject,
    )
  })
}

let playlistPayload: unknown = null
let playlistStatus = 200
let playlistHeaders: Record<string, string> = {}
let tokenStatus = 200
let fetchCalls: string[] = []

function installFetch() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const href = String(input)
    fetchCalls.push(href)
    if (href.includes('accounts.spotify.com/api/token')) {
      return jsonResponse(
        tokenStatus === 200
          ? { access_token: 'test-token', expires_in: 3600 }
          : { error: 'invalid_client' },
        tokenStatus,
      )
    }
    if (href.includes('api.spotify.com/v1/playlists/')) {
      return jsonResponse(
        playlistPayload ?? { error: { status: playlistStatus } },
        playlistStatus,
        playlistHeaders,
      )
    }
    throw new Error(`Unexpected fetch: ${href}`)
  })
}

beforeEach(() => {
  process.env.SPOTIFY_CLIENT_ID = 'test-id'
  process.env.SPOTIFY_CLIENT_SECRET = 'test-secret'
  delete process.env.SPOTIFY_MARKET
  playlistPayload = null
  playlistStatus = 200
  playlistHeaders = {}
  tokenStatus = 200
  fetchCalls = []
  installFetch()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('GET /api/spotify/playlist', () => {
  it('returns 503 when the token request fails', async () => {
    tokenStatus = 500
    const result = await callHandler()
    expect(result.status).toBe(503)
    expect(result.body.error?.reason).toBe('api-unavailable')
  })

  it('returns metadata only when Spotify omits the playlist contents', async () => {
    playlistPayload = {
      id: ID,
      name: '  Night Drive  ',
      description: 'Slow roads',
      owner: { display_name: 'Curator' },
      images: [
        { url: 'https://img.example/640', width: 640 },
        { url: 'https://img.example/300', width: 300 },
      ],
      external_urls: { spotify: `https://open.spotify.com/playlist/${ID}` },
    }
    const result = await callHandler()
    expect(result.status).toBe(200)
    expect(result.headers['cache-control']).toContain('s-maxage=300')
    expect(result.body.playlist).toMatchObject({
      id: ID,
      name: 'Night Drive',
      ownerName: 'Curator',
      description: 'Slow roads',
      artworkUrl: 'https://img.example/640',
      trackCount: null,
      tracks: [],
      hasMoreTracks: false,
      totalDurationMs: null,
    })
  })

  it('normalizes the current items shape and filters unusable items', async () => {
    playlistPayload = {
      id: ID,
      name: 'New Shape',
      owner: { display_name: null },
      images: [],
      items: {
        total: 3,
        items: [
          {
            item: {
              id: TRACK_A,
              type: 'track',
              name: 'Song A',
              artists: [{ name: 'Artist A' }, { name: 'Artist B' }],
              album: {
                images: [
                  { url: 'https://img.example/64', width: 64 },
                  { url: 'https://img.example/300', width: 300 },
                ],
              },
              duration_ms: 210000,
            },
          },
          { item: null },
          null,
        ],
      },
    }
    const result = await callHandler()
    expect(result.status).toBe(200)
    const playlist = result.body.playlist
    expect(playlist?.trackCount).toBe(3)
    expect(playlist?.tracks).toHaveLength(1)
    expect(playlist?.tracks[0]).toMatchObject({
      id: TRACK_A,
      title: 'Song A',
      artists: ['Artist A', 'Artist B'],
      albumArt: 'https://img.example/64',
      durationMs: 210000,
      spotifyUrl: `https://open.spotify.com/track/${TRACK_A}`,
    })
    expect(playlist?.totalDurationMs).toBeNull()
    expect(playlist?.hasMoreTracks).toBe(false)
  })

  it('normalizes the older tracks shape and sums duration for a full list', async () => {
    playlistPayload = {
      id: ID,
      name: 'Old Shape',
      owner: { display_name: 'Curator' },
      images: [{ url: 'https://img.example/640', width: 640 }],
      tracks: {
        total: 1,
        items: [
          {
            track: {
              id: TRACK_B,
              type: 'track',
              name: 'Song B',
              artists: [{ name: 'Artist C' }],
              album: { images: [{ url: 'https://img.example/300', width: 300 }] },
              duration_ms: 185000,
            },
          },
        ],
      },
    }
    const result = await callHandler()
    expect(result.body.playlist?.totalDurationMs).toBe(185000)
    expect(result.body.playlist?.tracks[0]?.spotifyUrl).toBe(
      `https://open.spotify.com/track/${TRACK_B}`,
    )
  })

  it('marks a truncated list as partial', async () => {
    playlistPayload = {
      id: ID,
      name: 'Big List',
      items: {
        total: 150,
        items: [
          {
            item: {
              id: TRACK_A,
              type: 'track',
              name: 'Song A',
              artists: [{ name: 'Artist A' }],
              duration_ms: 1000,
            },
          },
        ],
      },
    }
    const result = await callHandler()
    expect(result.body.playlist?.hasMoreTracks).toBe(true)
    expect(result.body.playlist?.trackCount).toBe(150)
    expect(result.body.playlist?.totalDurationMs).toBeNull()
  })

  it('adds SPOTIFY_MARKET to the upstream request when set', async () => {
    process.env.SPOTIFY_MARKET = 'us'
    playlistPayload = { id: ID, name: 'Market Test' }
    const result = await callHandler()
    expect(result.status).toBe(200)
    expect(fetchCalls.some((url) => url.includes('playlists/') && url.includes('market=US'))).toBe(
      true,
    )
  })

  it('maps upstream status codes to typed errors', async () => {
    playlistStatus = 404
    let result = await callHandler()
    expect(result.status).toBe(404)
    expect(result.body.error?.reason).toBe('not-found')

    playlistStatus = 403
    result = await callHandler()
    expect(result.status).toBe(403)
    expect(result.body.error?.reason).toBe('private')

    playlistStatus = 500
    result = await callHandler()
    expect(result.status).toBe(502)
    expect(result.body.error?.reason).toBe('api-unavailable')
  })

  it('passes Retry-After through on rate limits', async () => {
    playlistStatus = 429
    playlistHeaders = { 'retry-after': '12' }
    const result = await callHandler()
    expect(result.status).toBe(429)
    expect(result.headers['retry-after']).toBe('12')
    expect(result.body.error?.retryAfterSeconds).toBe(12)
    expect(result.body.error?.reason).toBe('rate-limit')
  })

  it('clears the token cache after a 401 and answers with 503', async () => {
    playlistStatus = 401
    const result = await callHandler()
    expect(result.status).toBe(503)
    expect(result.body.error?.reason).toBe('api-unavailable')
  })

  it('rejects a bad playlist ID and non-GET methods', async () => {
    let result = await callHandler('bad-id')
    expect(result.status).toBe(400)
    expect(result.body.error?.reason).toBe('invalid-url')

    result = await callHandler(ID, 'POST')
    expect(result.status).toBe(405)
    expect(result.headers['allow']).toBe('GET')
  })

  it('returns 503 when credentials are missing', async () => {
    delete process.env.SPOTIFY_CLIENT_ID
    delete process.env.SPOTIFY_CLIENT_SECRET
    const result = await callHandler()
    expect(result.status).toBe(503)
    expect(result.body.error?.reason).toBe('api-unavailable')
  })
})
