import type { H3Event } from 'h3'
import type { D1Database, KVNamespace } from '@cloudflare/workers-types'

export interface Env {
  DB: D1Database
  PHOTOS: KVNamespace
  EMAIL?: { send: (message: { to: string, from: string, subject: string, text: string, html: string }) => Promise<unknown> }
  /** Verified sender for sign-in emails, such as hello@example.com. */
  EMAIL_FROM?: string
  TWILIO_ACCOUNT_SID?: string
  TWILIO_AUTH_TOKEN?: string
  TWILIO_FROM?: string
  /** "on" shows one-time codes on screen instead of sending them. Local testing only. */
  DEMO_CODES?: string
}
type Value = string | number | null

export const useEnv = (event: H3Event) => event.context.cloudflare.env as Env
/** Every query uses numbered parameters: ?1 is always the signed-in member in shared fragments. */
export const sql = (event: H3Event, query: string, ...values: Value[]) => useEnv(event).DB.prepare(query).bind(...values)
export const dbAll = async <T>(event: H3Event, query: string, ...values: Value[]) => (await sql(event, query, ...values).all<T>()).results
export const dbOne = <T>(event: H3Event, query: string, ...values: Value[]) => sql(event, query, ...values).first<T>()
export const dbRun = async (event: H3Event, query: string, ...values: Value[]) => (await sql(event, query, ...values).run()).meta.changes
export const dbBatch = (event: H3Event, ...statements: ReturnType<typeof sql>[]) => useEnv(event).DB.batch(statements)

/** What is kept beside each picture. The version changes on every save, so browsers know when to fetch it again. */
export interface PhotoInfo { contentType: string, version: string }
export const savePhoto = (event: H3Event, key: string, data: Uint8Array, contentType: string) =>
  useEnv(event).PHOTOS.put(key, new Uint8Array(data), { metadata: { contentType, version: randomId() } satisfies PhotoInfo })

export const fail = (statusCode: number, message: string) => createError({ statusCode, message })

/** Read a JSON body as a plain object, whatever was sent. */
export async function readFields(event: H3Event): Promise<Record<string, unknown>> {
  const body: unknown = await readBody(event).catch(() => null)
  return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {}
}
export function textField(value: unknown, label: string, max: number, required = false) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (required && !text) throw fail(400, `${label} can’t be blank.`)
  if (text.length > max) throw fail(400, `${label} can be up to ${max} characters.`)
  return text
}
export function choice<T extends string>(value: unknown, options: readonly T[], label: string): T {
  const found = options.find(option => option === value)
  if (!found) throw fail(400, `Choose a valid ${label}.`)
  return found
}
/** An id made by the browser or the server. */
export function idField(value: unknown) {
  if (typeof value !== 'string' || !/^[\w-]{3,40}$/.test(value)) throw fail(404, 'Not found.')
  return value
}
