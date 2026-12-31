/** Responses are personal, so nothing may be cached, and other sites can't submit changes. */
export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'X-Frame-Options', 'DENY')
  setHeader(event, 'Referrer-Policy', 'same-origin')
  if (!event.path.startsWith('/api/') || ['GET', 'HEAD'].includes(event.method)) return
  const origin = getHeader(event, 'origin')
  const sameSite = origin ? URL.canParse(origin) && new URL(origin).host === getRequestHost(event) : getHeader(event, 'sec-fetch-site') !== 'cross-site'
  if (!sameSite) throw fail(403, 'This request came from another site.')
})
