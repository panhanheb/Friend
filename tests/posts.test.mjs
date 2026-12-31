import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { befriend, jpeg, member, publish, visitor } from './helpers.mjs'

// Sophea is the author, Veasna her friend, and Sreyneang a member she doesn't know.
const [author, friend, stranger] = await Promise.all(['sophea', 'veasna', 'sreyneang'].map(member))
const canSee = async (person, id) => (await person.get(`posts/${id}`)).status === 200

before(async () => {
  await befriend(author, 'sophea', friend, 'veasna')
  for (const audience of ['friends', 'all', 'me']) assert.equal((await publish(author, `post-${audience}`, audience)).status, 200)
})

test('PO-01 Each audience sees only what it should', async () => {
  const seen = async id => [await canSee(author, id), await canSee(friend, id), await canSee(stranger, id)]
  assert.deepEqual(await seen('post-friends'), [true, true, false])
  assert.deepEqual(await seen('post-all'), [true, true, true])
  assert.deepEqual(await seen('post-me'), [true, false, false])
})
test('PO-02 The picture follows the same rules', async () => {
  const picture = person => person.send('GET', 'media/posts/post-friends')
  const response = await picture(friend)
  assert.equal(response.headers.get('content-type'), 'image/jpeg')
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), jpeg(1))
  assert.equal((await picture(stranger)).status, 404)
  assert.equal((await picture(visitor())).status, 401)
})
test('PO-03 A stranger can’t comment, react, or save a hidden post', async () => {
  assert.equal((await stranger.post('posts/post-friends/comments', { id: 'po03', text: 'Hi' })).status, 404)
  assert.equal((await stranger.put('posts/post-friends/reaction', { kind: 'like' })).status, 404)
  assert.equal((await stranger.put('posts/post-friends/saved', { saved: true })).status, 404)
})
test('PO-04 Retrying an upload makes one post', async () => {
  for (let i = 0; i < 2; i++) assert.equal((await publish(author, 'post-retry', 'me', { caption: 'Retry' })).status, 200)
  assert.equal((await author.get('posts?author=sophea')).data.filter(p => p.caption === 'Retry').length, 1)
})
test('PO-05 Files that aren’t pictures and unknown audiences are refused', async () => {
  assert.equal((await publish(author, 'post-bad', 'all', { image: '<svg onload=alert(1)>' })).status, 415)
  assert.equal((await publish(author, 'post-bad', 'everyone')).status, 400)
  assert.equal((await author.get('posts/post-bad')).status, 404)
})
test('PO-06 Only the author can edit, delete, or see insights', async () => {
  assert.equal((await friend.patch('posts/post-all', { caption: 'Mine now' })).status, 403)
  assert.equal((await friend.remove('posts/post-all')).status, 403)
  assert.equal((await friend.get('posts/post-all/insights')).status, 403)
  assert.equal((await publish(friend, 'post-all', 'all')).status, 409)
})
test('PO-07 One reaction per member', async () => {
  const react = async kind => (await friend.put('posts/post-all/reaction', { kind })).data.reactions
  assert.deepEqual(await react('like'), { like: 1, love: 0, haha: 0, wow: 0 })
  assert.deepEqual(await react('love'), { like: 0, love: 1, haha: 0, wow: 0 })
  assert.deepEqual(await react(null), { like: 0, love: 0, haha: 0, wow: 0 })
})
test('PO-08 Comment, reply, edit, and delete', async () => {
  const path = 'posts/post-all/comments'
  assert.equal((await friend.post(path, { id: 'po08-a', text: '   ' })).status, 400)
  for (let i = 0; i < 2; i++) await friend.post(path, { id: 'po08-a', text: 'Nice' })
  await author.post(path, { id: 'po08-b', text: 'Thanks', replyTo: 'po08-a' })
  assert.deepEqual((await author.get(path)).data.map(c => [c.text, c.parent]), [['Nice', null], ['Thanks', 'po08-a']])
  assert.ok((await friend.get('notifications')).data.some(n => n.kind === 'reply'))
  assert.equal((await author.patch('comments/po08-a', { text: 'Changed' })).status, 403)
  assert.equal((await friend.patch('comments/po08-a', { text: 'Very nice' })).status, 200)
  await friend.remove('comments/po08-a')
  const [first, reply] = (await author.get(path)).data
  assert.deepEqual([first.deleted, first.text, reply.text], [true, '', 'Thanks'])
})
test('PO-09 Reach counts people, and never the author', async () => {
  const view = person => person.post('posts/post-all/view')
  for (const person of [author, friend, friend, friend, stranger]) await view(person)
  assert.deepEqual((await author.get('posts/post-all/insights')).data, { views: 4, reached: 2 })
})
test('PO-10 Changing to Only me removes access everywhere', async () => {
  await publish(author, 'post-change', 'friends')
  await friend.put('posts/post-change/saved', { saved: true })
  const saved = async () => (await friend.get('saved')).data.posts.some(p => p.id === 'post-change')
  const feed = async () => (await friend.get('posts')).data.some(p => p.id === 'post-change')
  assert.deepEqual([await saved(), await feed()], [true, true])
  await author.patch('posts/post-change', { audience: 'me' })
  assert.deepEqual([await saved(), await feed(), await canSee(friend, 'post-change')], [false, false, false])
  assert.equal((await friend.send('GET', 'media/posts/post-change')).status, 404)
})
test('PO-11 Deleting a post removes its picture', async () => {
  await publish(author, 'post-delete', 'all')
  assert.equal((await author.remove('posts/post-delete')).status, 200)
  assert.equal((await author.get('posts/post-delete')).status, 404)
  assert.equal((await author.send('GET', 'media/posts/post-delete')).status, 404)
})
test('PO-12 Ending the friendship hides friends-only posts', async () => {
  await author.post('people/veasna/remove')
  assert.deepEqual([await canSee(friend, 'post-friends'), await canSee(friend, 'post-all')], [false, true])
})
test('PO-13 Posts are limited to 20 an hour', async () => {
  const statuses = []
  for (let i = 0; i < 21; i++) statuses.push((await publish(stranger, `po13-${i}`, 'me')).status)
  assert.deepEqual([statuses[19], statuses[20]], [200, 429])
})
