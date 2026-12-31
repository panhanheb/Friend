import assert from 'node:assert/strict'
import { test } from 'node:test'
import { befriend, jpeg, member, visitor } from './helpers.mjs'

const [rithy, malin, kosal, visal] = await Promise.all(['rithy', 'malin', 'kosal', 'visal'].map(member))
const link = async (person, id) => (await person.get(`people/${id}`)).data.link

test('FR-01 Signed-out visitors can’t see members', async () => {
  for (const path of ['people', 'people/rithy', 'friends', 'chats', 'saved', 'notifications']) assert.equal((await visitor().get(path)).status, 401, path)
})
test('FR-02 Search by name, city, and interest', async () => {
  const names = async query => (await rithy.get(`people?${query}`)).data.people.map(p => p.id).sort()
  assert.deepEqual(await names('q=kosal'), ['kosal'])
  assert.deepEqual(await names('city=Kampot&interests=Hiking'), ['kosal'])
  assert.deepEqual(await names('q=%25'), [], 'symbols are searched as text')
  assert.ok(!(await names('limit=240')).includes('rithy'), 'you don’t find yourself')
})
test('FR-03 Send, then cancel a request', async () => {
  await rithy.post('people/malin/request')
  assert.deepEqual([await link(rithy, 'malin'), await link(malin, 'rithy')], ['sent', 'incoming'])
  await rithy.post('people/malin/cancel')
  assert.deepEqual([await link(rithy, 'malin'), await link(malin, 'rithy')], [null, null])
})
test('FR-04 Decline a request', async () => {
  await rithy.post('people/malin/request')
  await malin.post('people/rithy/decline')
  assert.equal(await link(rithy, 'malin'), null)
})
test('FR-05 You can’t accept your own request', async () => {
  await rithy.post('people/malin/request')
  assert.equal((await rithy.post('people/malin/accept')).status, 409)
  await rithy.post('people/malin/cancel')
})
test('FR-06 Only friends can message each other', async () => {
  assert.equal((await rithy.post('chats/malin', { id: 'fr06', text: 'Hi' })).status, 403)
})
test('FR-07 Accepting makes both people friends', async () => {
  await befriend(rithy, 'rithy', malin, 'malin')
  assert.deepEqual([await link(rithy, 'malin'), await link(malin, 'rithy')], ['friend', 'friend'])
  assert.ok((await rithy.get('notifications')).data.some(n => n.kind === 'accepted' && n.actor.id === 'malin'))
})
test('FR-08 A message arrives as unread, and a retry doesn’t send it twice', async () => {
  for (let i = 0; i < 2; i++) assert.equal((await rithy.post('chats/malin', { id: 'fr08', text: 'Hello' })).status, 200)
  assert.equal((await malin.get('overview')).data.unread, 1)
  const { messages } = (await malin.get('chats/rithy')).data
  assert.deepEqual(messages.map(m => [m.text, m.mine]), [['Hello', false]])
  assert.equal((await malin.get('overview')).data.unread, 0)
  assert.equal((await rithy.post('chats/malin', { id: 'fr08b', text: '   ' })).status, 400)
})
test('FR-09 Saving someone doesn’t make them a friend', async () => {
  const { data } = await rithy.post('people/kosal/save')
  assert.deepEqual([data.saved, data.link], [true, null])
  assert.deepEqual((await rithy.get('saved')).data.people.map(p => p.id), ['kosal'])
})
test('FR-10 Members choose who can send them requests', async () => {
  await visal.patch('me', { requestPolicy: 'nobody' })
  assert.equal((await malin.post('people/visal/request')).status, 403)
  await visal.patch('me', { requestPolicy: 'mutual' })
  assert.equal((await malin.post('people/visal/request')).status, 403)
  await befriend(visal, 'visal', rithy, 'rithy')
  assert.equal((await malin.post('people/visal/request')).status, 200, 'Rithy is a friend of both')
})
test('FR-11 Blocking hides both people and ends the friendship', async () => {
  await rithy.post('people/malin/block')
  assert.equal((await malin.get('people/rithy')).status, 404)
  assert.equal((await rithy.get('people/malin')).status, 404)
  assert.equal((await malin.post('chats/rithy', { id: 'fr11', text: 'Hi' })).status, 404)
  assert.deepEqual((await rithy.get('me/blocked')).data.map(p => p.id), ['malin'])
  await rithy.post('people/malin/unblock')
  assert.equal(await link(rithy, 'malin'), null)
})
test('FR-13 Someone you block can’t open your profile photo', async () => {
  const photo = (await kosal.put('me/photo', jpeg(3))).data.me.photo.replace('/api/', '')
  assert.equal((await malin.send('GET', photo)).status, 200)
  await kosal.post('people/malin/block')
  assert.equal((await malin.send('GET', photo)).status, 404)
  assert.equal((await kosal.send('GET', photo)).status, 200)
  await kosal.post('people/malin/unblock')
  assert.equal((await malin.send('GET', photo)).status, 200)
})
test('FR-14 Messages are limited to 40 a minute', async () => {
  const answers = await Promise.all(Array.from({ length: 45 }, (_, i) => visal.post('chats/rithy', { id: `fr14-${i}`, text: 'Hi' })))
  assert.equal(answers.filter(a => a.status === 200).length, 40)
  assert.equal(answers.filter(a => a.status === 429).length, 5)
})
test('FR-12 Report a member', async () => {
  const report = reason => kosal.post('reports', { kind: 'person', target: 'rithy', reason })
  assert.equal((await report('Spam or scam')).status, 200)
  assert.equal((await report('Because')).status, 400)
})
