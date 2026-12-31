import type { H3Event } from 'h3'

const COOKIE = 'pally_session'
const SESSION_MS = 30 * 86_400_000
const DAY_MS = 86_400_000
const CODE_MS = 10 * 60_000
const MAX_TRIES = 5
const encoder = new TextEncoder()
const hex = (bytes: ArrayBuffer | Uint8Array) => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
const unhex = (text: string) => Uint8Array.from(text.match(/../g) ?? [], pair => Number.parseInt(pair, 16))
const sha256 = async (text: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)))
export const randomId = (bytes = 12) => hex(crypto.getRandomValues(new Uint8Array(bytes)))

// 100,000 is the most PBKDF2 rounds that Cloudflare Workers allows.
async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100_000 }, key, 256))
}
export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `${hex(salt)}:${hex(await pbkdf2(password, salt))}`
}
export async function checkPassword(password: string, stored: string | undefined) {
  // Do the same work for unknown accounts, so timing doesn't reveal who is registered.
  const [salt, expected] = (stored ?? `${'00'.repeat(16)}:${'00'.repeat(32)}`).split(':') as [string, string]
  const actual = await pbkdf2(password, unhex(salt))
  const wanted = unhex(expected)
  let difference = 0
  for (let i = 0; i < actual.length; i++) difference |= actual[i]! ^ wanted[i]!
  return difference === 0 && stored !== undefined
}
/** A new password. `contact` is refused as a password too. */
export function passwordField(value: unknown, contact = '') {
  if (typeof value !== 'string' || value.length < 8) throw fail(400, 'Use at least 8 characters for your password.')
  if (value.length > 200) throw fail(400, 'Use a password of up to 200 characters.')
  if (isCommonPassword(value, contact)) throw fail(400, 'That password is too easy to guess. Try three or four random words.')
  return value
}
/** Check the signed-in member's own password before a sensitive change. */
export async function confirmPassword(event: H3Event, user: UserRow, value: unknown) {
  await limit(event, `confirm:${user.id}`, 10, 15)
  if (!await checkPassword(typeof value === 'string' ? value.slice(0, 200) : '', user.password_hash)) throw fail(400, 'That password isn’t right.')
}
export function contactField(fields: Record<string, unknown>): { kind: ContactKind, value: string } {
  const kind = choice(fields.kind, ['email', 'phone'] as const, 'contact method')
  const raw = typeof fields.contact === 'string' ? fields.contact.trim() : ''
  if (kind === 'email') {
    const value = raw.toLowerCase()
    if (value.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(value)) throw fail(400, 'Enter a valid email address.')
    return { kind, value }
  }
  if (!/^\+[1-9]\d{6,14}$/.test(raw)) throw fail(400, 'Enter a valid phone number.')
  return { kind, value: raw }
}

/** Refuse the request once `key` has been used `max` times within `minutes`. */
export async function limit(event: H3Event, key: string, max: number, minutes: number, message = 'Too many tries. Wait a few minutes, then try again.') {
  const now = Date.now()
  // Count and record in one statement, so requests sent at the same moment can't all slip through.
  const added = await dbRun(event, 'INSERT INTO attempts (key, at) SELECT ?1, ?2 WHERE (SELECT count(*) FROM attempts WHERE key = ?1 AND at > ?3) < ?4', key, now, now - minutes * 60_000, max)
  if (!added) throw fail(429, message)
  // Clearing out old rows reads the whole table, so only do it now and then.
  if (Math.random() < .02) await dbRun(event, 'DELETE FROM attempts WHERE at < ?1', now - DAY_MS)
}
/** The visitor's address. One home connection owns a whole IPv6 /64, so all of it counts as one visitor. */
export function clientIp(event: H3Event) {
  const ip = getHeader(event, 'cf-connecting-ip') ?? 'local'
  if (!ip.includes(':') || ip.includes('.')) return ip
  const [head = '', tail] = ip.toLowerCase().split('::')
  const start = head.split(':').filter(Boolean)
  const end = tail?.split(':').filter(Boolean) ?? []
  const groups = [...start, ...Array<string>(Math.max(8 - start.length - end.length, 0)).fill('0'), ...end]
  return groups.slice(0, 4).map(group => group.replace(/^0+(?=.)/, '')).join(':')
}

export async function startSession(event: H3Event, userId: string) {
  const token = randomId(32)
  const now = Date.now()
  await dbBatch(event,
    sql(event, 'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)', await sha256(token), userId, now + SESSION_MS),
    sql(event, 'DELETE FROM sessions WHERE expires_at < ?1', now))
  setCookie(event, COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: SESSION_MS / 1000,
    secure: getRequestProtocol(event) === 'https',
  })
}
/** Sign out every device, then sign this one in again. Codes already sent stop working too. */
export async function restartSessions(event: H3Event, userId: string) {
  await dbBatch(event,
    sql(event, 'DELETE FROM sessions WHERE user_id = ?1', userId),
    sql(event, 'DELETE FROM codes WHERE user_id = ?1', userId))
  await startSession(event, userId)
}
export async function endSession(event: H3Event) {
  const token = getCookie(event, COOKIE)
  if (token) await dbRun(event, 'DELETE FROM sessions WHERE token_hash = ?1', await sha256(token))
  deleteCookie(event, COOKIE, { path: '/' })
}

export interface UserRow {
  id: string, name: string, bio: string, city: string, interests: string, photo: string | null
  password_hash: string, request_policy: RequestPolicy, default_audience: Audience, seen_at: number
}
export async function currentUser(event: H3Event) {
  const token = getCookie(event, COOKIE)
  if (!token) return null
  const now = Date.now()
  const user = await dbOne<UserRow>(event, 'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?1 AND s.expires_at > ?2', await sha256(token), now)
  if (user && now - user.seen_at > 60_000) await dbRun(event, 'UPDATE users SET seen_at = ?2 WHERE id = ?1', user.id, now)
  return user
}
export async function requireUser(event: H3Event) {
  const user = await currentUser(event)
  if (!user) throw fail(401, 'Log in to continue.')
  return user
}
/** Everything social needs a finished profile. */
export async function requireMember(event: H3Event) {
  const user = await requireUser(event)
  if (!user.name) throw fail(403, 'Finish your profile first.')
  return user
}
export async function describeMe(event: H3Event, user: UserRow): Promise<Me> {
  return {
    id: user.id, name: user.name, bio: user.bio, city: user.city as Me['city'], interests: JSON.parse(user.interests), photo: user.photo,
    requestPolicy: user.request_policy, defaultAudience: user.default_audience,
    contacts: await dbAll<Me['contacts'][number]>(event, 'SELECT kind, value FROM contacts WHERE user_id = ?1 ORDER BY kind', user.id),
  }
}
export const contactOwner = (event: H3Event, contact: { kind: string, value: string }) =>
  dbOne<{ user_id: string }>(event, 'SELECT user_id FROM contacts WHERE kind = ?1 AND value = ?2', contact.kind, contact.value)

export const contactTaken = (kind: ContactKind) => fail(409, kind === 'email' ? 'That email already has an account.' : 'That phone number already has an account.')
/** Nobody has proved they own this contact, so `verified_at` is 0. */
export const addContact = (event: H3Event, userId: string, contact: { kind: ContactKind, value: string }) =>
  sql(event, 'INSERT INTO contacts (kind, value, user_id, verified_at) VALUES (?1, ?2, ?3, 0)', contact.kind, contact.value, userId)

/* One-time codes, used only to reset a forgotten password */

interface CodeRow { id: string, purpose: 'reset' | 'none', kind: ContactKind, value: string, user_id: string | null, sent_at: number }

async function deliver(event: H3Event, id: string, row: Pick<CodeRow, 'purpose' | 'kind' | 'value'>): Promise<CodeSent> {
  await limit(event, `send:${row.value}`, 5, 60)
  await limit(event, `send-ip:${clientIp(event)}`, 30, 60)
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, '0')
  const now = Date.now()
  await dbRun(event, 'UPDATE codes SET code_hash = ?2, sent_at = ?3, expires_at = ?4, tries = 0 WHERE id = ?1', id, await sha256(`${id}:${code}`), now, now + CODE_MS)
  if (useEnv(event).DEMO_CODES === 'on') return { id, demoCode: row.purpose === 'none' ? undefined : code }
  if (row.purpose !== 'none') await sendText(event, row, 'Your Pally code', `${code} is your Pally code. It works for 10 minutes. If you didn’t ask for it, ignore this message.`)
  return { id }
}
/** Create and send a code. With no owner it answers the same way, but the code never works. */
export async function createCode(event: H3Event, contact: { kind: ContactKind, value: string }, ownerId?: string) {
  requireDelivery(event, contact.kind)
  const id = randomId()
  const purpose = ownerId ? 'reset' : 'none'
  await dbBatch(event,
    sql(event, 'DELETE FROM codes WHERE expires_at < ?1', Date.now() - 86_400_000),
    sql(event, 'INSERT INTO codes (id, purpose, wanted, kind, value, user_id, code_hash, sent_at, expires_at) VALUES (?1, ?2, \'reset\', ?3, ?4, ?5, \'\', 0, 0)',
      id, purpose, contact.kind, contact.value, ownerId ?? null))
  return deliver(event, id, { ...contact, purpose })
}
export async function resendCode(event: H3Event, id: string) {
  const row = await dbOne<CodeRow>(event, 'SELECT * FROM codes WHERE id = ?1', id)
  if (!row) throw fail(410, 'This code request has ended. Start again.')
  if (Date.now() - row.sent_at < CODE_COOLDOWN * 1000) throw fail(429, `Wait ${CODE_COOLDOWN} seconds before asking for another code.`)
  return deliver(event, id, row)
}
/** Check a code and use it up. */
export async function takeCode(event: H3Event, fields: Record<string, unknown>) {
  const id = idField(fields.id)
  const code = typeof fields.code === 'string' ? fields.code.replace(/\s/g, '') : ''
  const row = await dbOne<CodeRow & { code_hash: string, expires_at: number, tries: number }>(event, 'UPDATE codes SET tries = tries + 1 WHERE id = ?1 RETURNING *', id)
  if (!row || row.expires_at < Date.now()) throw fail(410, 'That code has expired. Choose Resend code.')
  if (row.tries > MAX_TRIES) throw fail(429, 'Too many wrong codes. Choose Resend code.')
  if (row.purpose !== 'reset' || row.code_hash !== await sha256(`${id}:${code}`)) throw fail(400, 'That code isn’t right. Check it and try again.')
  if (!await dbRun(event, 'DELETE FROM codes WHERE id = ?1', id)) throw fail(410, 'That code has already been used.')
  return row
}
