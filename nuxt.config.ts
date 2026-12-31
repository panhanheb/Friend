export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  // Build a Cloudflare Worker. Name and settings live in wrangler.jsonc.
  nitro: { preset: 'cloudflare_module', cloudflare: { deployConfig: true, nodeCompat: true } },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [{ name: 'theme-color', content: '#000000' }, { name: 'apple-mobile-web-app-title', content: 'Pally' }],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
        // Lets people add Pally to their phone's home screen.
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'apple-touch-icon', href: '/icon-180.png' },
      ],
    },
  },
})
