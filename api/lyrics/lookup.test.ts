import type { IncomingMessage, ServerResponse } from 'node:http'
import { describe, expect, it } from 'vitest'
import handler from './lookup'

interface LookupBody {
  ok?: boolean
  available?: boolean
  providerId?: string | null
  requiresLicense?: boolean
  message?: string
}

function callHandler(
  method: string,
  url: string | undefined,
): Promise<{ status: number; headers: Record<string, string>; body: LookupBody }> {
  return new Promise((resolve) => {
    let statusCode = 200
    const headers: Record<string, string> = {}
    const req = { method, url }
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
        resolve({ status: statusCode, headers, body: JSON.parse(body) as LookupBody })
      },
    }
    handler(req as unknown as IncomingMessage, res as unknown as ServerResponse)
  })
}

const TRACK_ID = '4uLU6hMCjMI75M1A2tKUQC'

describe('GET /api/lyrics/lookup', () => {
  it('reports that licensed lyrics are unavailable', async () => {
    const result = await callHandler(
      'GET',
      `/api/lyrics/lookup?trackId=${TRACK_ID}&title=Song%20A&artist=Artist%20A`,
    )
    expect(result.status).toBe(200)
    expect(result.headers['cache-control']).toBe('no-store')
    expect(result.body).toEqual({
      ok: true,
      available: false,
      providerId: null,
      requiresLicense: true,
      message: 'Lyrics are not currently available for this track.',
    })
  })

  it('rejects a missing or invalid track ID', async () => {
    let result = await callHandler('GET', '/api/lyrics/lookup')
    expect(result.status).toBe(400)
    expect(result.body.ok).toBe(false)

    result = await callHandler('GET', '/api/lyrics/lookup?trackId=bad-id')
    expect(result.status).toBe(400)
    expect(result.body.ok).toBe(false)

    result = await callHandler('GET', undefined)
    expect(result.status).toBe(400)
  })

  it('rejects non-GET methods', async () => {
    const result = await callHandler('POST', `/api/lyrics/lookup?trackId=${TRACK_ID}`)
    expect(result.status).toBe(405)
    expect(result.headers['allow']).toBe('GET')
  })
})
