/**
 * Content security policy: pages may only run Pally's own scripts. Nuxt writes a few scripts into each page,
 * so those carry a one-time value (nonce). Page text written by members never gets it.
 */
export default defineNitroPlugin((nitro) => {
  if (import.meta.dev) return // the dev server's tools need more freedom
  nitro.hooks.hook('render:html', (html, { event }) => {
    const nonce = randomId(16)
    const sign = (part: string) => part.replaceAll('<script', `<script nonce="${nonce}"`)
    html.head = html.head.map(sign)
    html.bodyPrepend = html.bodyPrepend.map(sign)
    html.bodyAppend = html.bodyAppend.map(sign)
    setHeader(event, 'Content-Security-Policy', [
      'default-src \'self\'', `script-src 'self' 'nonce-${nonce}'`, 'style-src \'self\' \'unsafe-inline\'', 'img-src \'self\' blob: data:',
      'object-src \'none\'', 'base-uri \'none\'', 'form-action \'self\'', 'frame-ancestors \'none\'',
    ].join('; '))
  })
})
