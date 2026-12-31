import assert from 'node:assert/strict'

const URL_BASE = process.env.PALLY_URL
if (!URL_BASE) throw new Error('Run the tests with "npm test".')
export const PASSWORD = 'pally-demo'

/** One visitor with their own cookies, like a separate browser. */
export function visitor() {
  let cookie = ''
  const send = async (method, path, body, headers = {}) => {
    const form = body instanceof FormData || body instanceof Uint8Array
    const response = await fetch(`${URL_BASE}/api/${path}`, {
      method,
      headers: { origin: URL_BASE, cookie, ...(body && !form ? { 'content-type': 'application/json' } : {}), ...headers },
      body: body && !form ? JSON.stringify(body) : body,
    })
    for (const line of response.headers.getSetCookie()) cookie = line.split(';')[0]
    return response
  }
  /** Returns the status and the JSON answer. */
  const call = async (...args) => {
    const response = await send(...args)
    return { status: response.status, data: await response.json().catch(() => null) }
  }
  return {
    send, call,
    get: path => call('GET', path),
    post: (path, body) => call('POST', path, body),
    put: (path, body) => call('PUT', path, body),
    patch: (path, body) => call('PATCH', path, body),
    remove: path => call('DELETE', path),
    me: async () => (await call('GET', 'me')).data.me,
  }
}
/** Log in as one of the fictional members from scripts/seed.mjs. */
export async function member(id) {
  const person = visitor()
  const { status } = await person.post('auth/login', { kind: 'email', contact: `${id}@pally.test`, password: PASSWORD })
  assert.equal(status, 200, `${id} can log in`)
  return person
}
export async function befriend(a, aId, b, bId) {
  assert.equal((await a.post(`people/${bId}/request`)).data.link, 'sent')
  assert.equal((await b.post(`people/${aId}/accept`)).data.link, 'friend')
}
/** The server only checks how a picture starts, so a few bytes are enough. */
export const jpeg = (...rest) => new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, ...rest])
export function publish(person, id, audience, { image = jpeg(1), caption = 'A picture' } = {}) {
  const form = new FormData()
  form.append('image', new Blob([image]), 'picture.jpg')
  for (const [name, value] of Object.entries({ caption, alt: '', audience, width: '40', height: '30' })) form.append(name, value)
  return person.put(`posts/${id}`, form)
}
