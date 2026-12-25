export function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  })
}

export function htmlResponse(status = 200): Response {
  return new Response('<!doctype html><html><body>Vite app</body></html>', {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}
