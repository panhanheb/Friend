/** Where to go after logging in. Only pages on this site are allowed. */
export function safeNext(next: unknown) {
  return typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/'
}
