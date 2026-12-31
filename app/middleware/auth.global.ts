const PUBLIC = ['/welcome', '/login', '/register', '/forgot']

/** Signed out: only the welcome pages. New account: finish the profile first. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.matched.length) return // the 404 page needs no account
  const { me, loadMe } = usePally()
  if (me.value === undefined) await loadMe()
  const open = PUBLIC.includes(to.path)
  if (!me.value) return open ? undefined : navigateTo(to.path === '/' ? '/welcome' : { path: '/login', query: { next: to.fullPath } })
  if (!me.value.name) return to.path === '/setup' ? undefined : navigateTo('/setup')
  if (open || to.path === '/setup') return navigateTo(safeNext(to.query.next))
})
