import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PASSWORD, jpeg, member, visitor } from './helpers.mjs'

const secret = 'secret-pass-1'
const register = (person, kind, contact, password = secret) => person.post('auth/register', { kind, contact, password })
const login = (person, kind, contact, password = secret) => person.post('auth/login', { kind, contact, password })

test('AC-01 Sign up by email opens an account without a code', async () => {
  const v = visitor()
  assert.equal((await register(v, 'email', 'Ac01@Example.com')).status, 200)
  assert.deepEqual((await v.me()).contacts, [{ kind: 'email', value: 'ac01@example.com' }])
})
test('AC-02 Sign up by phone opens an account without a code', async () => {
  const v = visitor()
  assert.equal((await register(v, 'phone', '+85512000002')).status, 200)
  assert.deepEqual((await v.me()).contacts, [{ kind: 'phone', value: '+85512000002' }])
})
test('AC-03 A contact that is already used is refused', async () => {
  const v = visitor()
  const { status, data } = await register(v, 'email', 'LINA@pally.test')
  assert.equal(status, 409)
  assert.match(data.message, /already has an account/)
  assert.equal(await v.me(), null)
})
test('AC-04 Bad emails, phone numbers, and short passwords are refused', async () => {
  const v = visitor()
  assert.equal((await register(v, 'email', 'not-an-email')).status, 400)
  assert.equal((await register(v, 'phone', '012345')).status, 400)
  assert.equal((await register(v, 'email', 'ac04@example.com', '1234567')).status, 400)
  assert.equal(await v.me(), null)
})
test('AC-05 A display name is needed before meeting people', async () => {
  const v = visitor()
  await register(v, 'email', 'ac05@example.com')
  assert.equal((await v.get('people')).status, 403)
  assert.equal((await v.patch('me', { name: '   ' })).status, 400)
  assert.equal((await v.patch('me', { name: 'New Member' })).status, 200)
  assert.equal((await v.get('people')).status, 200)
})
test('AC-06 Log out, then log in again', async () => {
  const v = await member('lina')
  await v.post('auth/logout')
  assert.equal(await v.me(), null)
  assert.equal((await v.get('friends')).status, 401)
  await login(v, 'email', 'lina@pally.test', PASSWORD)
  assert.equal((await v.me()).id, 'lina')
})
test('AC-07 A wrong password and an unknown email get the same answer', async () => {
  const wrong = await login(visitor(), 'email', 'lina@pally.test', 'wrong-pass')
  const unknown = await login(visitor(), 'email', 'nobody@example.com', 'wrong-pass')
  assert.equal(wrong.status, 401)
  assert.deepEqual([unknown.status, unknown.data.message], [wrong.status, wrong.data.message])
})
test('AC-08 Adding a phone needs the password, and either contact then logs in', async () => {
  const v = visitor()
  await register(v, 'email', 'ac08@example.com')
  const { id } = await v.me()
  const add = password => v.post('me/contact', { kind: 'phone', contact: '+85512000008', password })
  assert.equal((await add('wrong-pass')).status, 400)
  assert.equal((await add(secret)).status, 200)
  for (const [kind, contact] of [['email', 'ac08@example.com'], ['phone', '+85512000008']]) {
    const again = visitor()
    assert.equal((await login(again, kind, contact)).status, 200)
    assert.equal((await again.me()).id, id)
  }
})
test('AC-09 A changed email replaces the old one, and a used one changes nothing', async () => {
  const v = visitor()
  await register(v, 'email', 'ac09-old@example.com')
  const change = contact => v.post('me/contact', { kind: 'email', contact, password: secret })
  assert.equal((await change('lina@pally.test')).status, 409)
  assert.equal((await login(visitor(), 'email', 'ac09-old@example.com')).status, 200)
  assert.equal((await change('ac09-new@example.com')).status, 200)
  assert.equal((await login(visitor(), 'email', 'ac09-old@example.com')).status, 401)
  assert.equal((await login(visitor(), 'email', 'ac09-new@example.com')).status, 200)
})
test('AC-10 Forgot password works once and logs out every device', async () => {
  const device = await member('dara')
  const v = visitor()
  const { data } = await v.post('auth/forgot', { kind: 'email', contact: 'dara@pally.test' })
  const reset = password => v.post('auth/reset', { id: data.id, code: data.demoCode, password })
  assert.equal((await reset('brand-new-1')).status, 200)
  assert.equal((await reset('brand-new-2')).status, 410)
  assert.equal(await device.me(), null)
  assert.equal((await login(v, 'email', 'dara@pally.test', PASSWORD)).status, 401)
  assert.equal((await login(v, 'email', 'dara@pally.test', 'brand-new-1')).status, 200)
})
test('AC-11 A reset code locks after five wrong tries', async () => {
  const v = visitor()
  const { data } = await v.post('auth/forgot', { kind: 'email', contact: 'channary@pally.test' })
  const reset = code => v.post('auth/reset', { id: data.id, code, password: 'brand-new-1' })
  const wrong = data.demoCode === '000000' ? '111111' : '000000'
  for (let i = 0; i < 5; i++) assert.equal((await reset(wrong)).status, 400)
  assert.equal((await reset(data.demoCode)).status, 429)
})
test('AC-12 Forgot password doesn’t reveal who has an account', async () => {
  const { status, data } = await visitor().post('auth/forgot', { kind: 'email', contact: 'nobody@example.com' })
  assert.equal(status, 200)
  assert.equal(data.demoCode, undefined)
})
test('AC-13 Changes sent from another website are refused', async () => {
  const v = await member('lina')
  assert.equal((await v.call('POST', 'auth/logout', undefined, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await v.me()).id, 'lina')
})
test('AC-16 Easy passwords are refused', async () => {
  const v = visitor()
  for (const password of ['123456789', '11111111', 'Password123!', 'qwertyuiop', '98765432', 'ac16.member']) assert.equal((await register(v, 'email', 'ac16.member@example.com', password)).status, 400, password)
  assert.equal(await v.me(), null)
})
test('AC-17 Changing the password logs out other devices, but not this one', async () => {
  const [here, other] = [visitor(), visitor()]
  await register(here, 'email', 'ac17@example.com')
  await login(other, 'email', 'ac17@example.com')
  const change = (password, newPassword) => here.post('me/password', { password, newPassword })
  assert.equal((await change('wrong-pass', 'brand-new-1')).status, 400)
  assert.equal((await change(secret, '123456789')).status, 400)
  assert.ok(await other.me())
  assert.equal((await change(secret, 'brand-new-1')).status, 200)
  assert.ok(await here.me())
  assert.equal(await other.me(), null)
  assert.equal((await login(visitor(), 'email', 'ac17@example.com')).status, 401)
  assert.equal((await login(visitor(), 'email', 'ac17@example.com', 'brand-new-1')).status, 200)
})
test('AC-18 Log out other devices', async () => {
  const [here, other] = [await member('sophea'), await member('sophea')]
  assert.equal((await here.post('auth/logout-others')).status, 200)
  assert.ok(await here.me())
  assert.equal(await other.me(), null)
})
test('AC-19 A reset removes contacts that nobody confirmed', async () => {
  const [intruder, owner] = [visitor(), visitor()]
  await register(intruder, 'email', 'ac19@example.com')
  await intruder.post('me/contact', { kind: 'phone', contact: '+85512000019', password: secret })
  const early = (await intruder.post('auth/forgot', { kind: 'phone', contact: '+85512000019' })).data
  const { data } = await owner.post('auth/forgot', { kind: 'email', contact: 'ac19@example.com' })
  assert.equal((await owner.post('auth/reset', { id: data.id, code: data.demoCode, password: 'owner-pass-1' })).status, 200)
  assert.equal(await intruder.me(), null)
  assert.equal((await intruder.post('auth/reset', { id: early.id, code: early.demoCode, password: 'intruder-1' })).status, 410, 'a code sent earlier stops working')
  assert.equal((await login(intruder, 'phone', '+85512000019')).status, 401)
  assert.equal((await login(owner, 'email', 'ac19@example.com', 'owner-pass-1')).status, 200)
  assert.deepEqual((await owner.me()).contacts, [{ kind: 'email', value: 'ac19@example.com' }])
})
test('AC-20 Wrong passwords sent all at once are still limited', async () => {
  const answers = await Promise.all(Array.from({ length: 30 }, () => login(visitor(), 'email', 'ac20@example.com', 'wrong-pass')))
  assert.equal(answers.filter(a => a.status === 401).length, 10)
  assert.equal(answers.filter(a => a.status === 429).length, 20)
})
test('AC-21 One IPv6 connection can’t avoid the limit by changing address', async () => {
  const statuses = []
  for (let i = 1; i <= 11; i++) statuses.push((await visitor().call('POST', 'auth/login', { kind: 'email', contact: 'ac21@example.com', password: 'wrong-pass' }, { 'cf-connecting-ip': `2001:db8:0:7::${i}` })).status)
  assert.deepEqual([statuses[9], statuses[10]], [401, 429])
})
test('AC-22 Pages only allow Pally’s own scripts', async () => {
  const response = await fetch(`${process.env.PALLY_URL}/welcome`)
  const nonce = response.headers.get('content-security-policy')?.match(/script-src 'self' 'nonce-(\w{32})'/)?.[1]
  assert.ok(nonce)
  const scripts = (await response.text()).match(/<script[^>]*>/g)
  assert.ok(scripts.length > 0 && scripts.every(tag => tag.includes(`nonce="${nonce}"`)))
})
test('PR-01 Profile changes are saved and visible to others', async () => {
  const [lina, dara] = [await member('lina'), await member('piseth')]
  await lina.patch('me', { bio: 'Updated bio', city: 'Kampot', interests: ['Yoga', 'Not a real interest'] })
  const { data } = await dara.get('people/lina')
  assert.deepEqual([data.bio, data.city, data.interests], ['Updated bio', 'Kampot', ['Yoga']])
  assert.equal((await lina.patch('me', { city: 'Nowhere' })).status, 400)
})
test('PR-02 A new profile photo replaces the old one', async () => {
  const v = await member('lina')
  const upload = async bytes => (await v.put('me/photo', bytes)).data.me.photo.replace('/api/', '')
  const first = await upload(jpeg(1))
  const second = await upload(jpeg(2))
  assert.equal((await v.send('GET', first)).status, 404)
  assert.deepEqual(new Uint8Array(await (await v.send('GET', second)).arrayBuffer()), jpeg(2))
  assert.equal((await visitor().send('GET', second)).status, 401)
})
test('PR-03 Email addresses and password data stay private', async () => {
  const other = await member('piseth')
  assert.doesNotMatch(JSON.stringify((await other.get('people/lina')).data), /pally\.test|hash/)
  assert.doesNotMatch(JSON.stringify(await other.me()), /hash/)
})
// These two use up a limit, so they stay last.
test('AC-14 Too many wrong passwords lock login for that person', async () => {
  let last
  for (let i = 0; i < 11; i++) last = await login(visitor(), 'email', 'bopha@pally.test', 'wrong-pass')
  assert.equal(last.status, 429)
})
test('AC-15 Sign-up stops after 20 tries an hour from one connection', async () => {
  const statuses = []
  for (let i = 0; i < 21; i++) statuses.push((await register(visitor(), 'email', 'lina@pally.test')).status)
  assert.equal(statuses.at(-1), 429)
})
