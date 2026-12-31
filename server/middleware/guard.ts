/** A real website address, not your own PC or a phone testing over the local network. */
const isPublic = (host: string) => /\.[a-z][a-z0-9-]*$/i.test(host) && !/\.(local|localhost|test)$/i.test(host)

/** Use https only. Responses are personal, so nothing may be cached, and other sites can't submit changes. */
export default defineEventHandler((event) => {
  // The address Cloudflare received, which a visitor can't fake with a header.
  const url = event.context.cloudflare?.url as URL | undefined
  if (url && isPublic(url.hostname)) {
    if (url.protocol === 'http:') {
      if (!['GET', 'HEAD'].includes(event.method)) throw fail(403, 'Open this site with https.')
      return sendRedirect(event, `https://${url.host}${url.pathname}${url.search}`, 301)
    }
    // Browsers remember to use https for the next year.
    setHeader(event, 'Strict-Transport-Security', 'max-age=31536000')
  }
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'X-Frame-Options', 'DENY')
  setHeader(event, 'Referrer-Policy', 'same-origin')
  if (!event.path.startsWith('/api/') || ['GET', 'HEAD'].includes(event.method)) return
  const origin = getHeader(event, 'origin')
  const sameSite = origin ? URL.canParse(origin) && new URL(origin).host === getRequestHost(event) : getHeader(event, 'sec-fetch-site') !== 'cross-site'
  if (!sameSite) throw fail(403, 'This request came from another site.')
})
