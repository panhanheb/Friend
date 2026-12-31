import type { H3Event } from 'h3'

const ONLINE_MS = 5 * 60_000
/** SQL: `column` and the signed-in member (?1) haven't blocked each other. */
export const notBlocked = (column: string) =>
  `NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker = ?1 AND b.blocked = ${column}) OR (b.blocker = ${column} AND b.blocked = ?1))`
const isFriend = (column: string) =>
  `EXISTS (SELECT 1 FROM friendships f WHERE f.status = 'friends' AND f.a = min(?1, ${column}) AND f.b = max(?1, ${column}))`
/** SQL: the one rule for who can see post `p`. Feeds, profiles, saved items, photos, and links all use it. */
export const VISIBLE = `(p.author = ?1 OR (${notBlocked('p.author')} AND (p.audience = 'all' OR (p.audience = 'friends' AND ${isFriend('p.author')}))))`

/* People */

interface PersonRow { id: string, name: string, bio: string, city: string, interests: string, photo: string | null, seen_at: number, status: string | null, requester: string | null, saved: number, can: number }
const MUTUAL = `EXISTS (SELECT 1 FROM friendships m JOIN friendships n ON n.status = 'friends' AND (CASE WHEN m.a = ?1 THEN m.b ELSE m.a END) IN (n.a, n.b)
  WHERE m.status = 'friends' AND ?1 IN (m.a, m.b) AND u.id IN (n.a, n.b))`
export const PERSON = `SELECT u.id, u.name, u.bio, u.city, u.interests, u.photo, u.seen_at, f.status, f.requester, sp.person_id IS NOT NULL saved,
  (u.request_policy = 'everyone' OR (u.request_policy = 'mutual' AND ${MUTUAL})) can
  FROM users u LEFT JOIN friendships f ON f.a = min(?1, u.id) AND f.b = max(?1, u.id)
  LEFT JOIN saved_people sp ON sp.user_id = ?1 AND sp.person_id = u.id`
/** Members the signed-in member can find: finished profiles, not themselves, nobody blocked. */
export const FINDABLE = `u.name <> '' AND u.id <> ?1 AND ${notBlocked('u.id')}`

export const toPerson = (row: unknown): Person => {
  const r = row as PersonRow
  return {
    id: r.id, name: r.name, bio: r.bio, city: r.city as City | '', interests: JSON.parse(r.interests), photo: r.photo,
    online: Date.now() - r.seen_at < ONLINE_MS,
    link: r.status === 'friends' ? 'friend' : r.status === 'pending' ? (r.requester === r.id ? 'incoming' : 'sent') : null,
    saved: Boolean(r.saved), canRequest: Boolean(r.can),
  }
}
export async function getPerson(event: H3Event, me: string, id: string) {
  const row = await dbOne(event, `${PERSON} WHERE ${FINDABLE} AND u.id = ?2`, me, id)
  if (!row) throw fail(404, 'This member is unavailable.')
  return toPerson(row)
}

/* Posts */

const SELECT_POST = `SELECT p.*, u.name author_name, u.photo author_photo,
  (SELECT count(*) FROM comments c WHERE c.post_id = p.id AND c.deleted = 0 AND ${notBlocked('c.author')}) comments,
  ${REACTIONS.map(kind => `(SELECT count(*) FROM reactions r WHERE r.post_id = p.id AND r.kind = '${kind}') n_${kind}`).join(', ')},
  (SELECT kind FROM reactions r WHERE r.post_id = p.id AND r.user_id = ?1) mine,
  EXISTS (SELECT 1 FROM saved_posts s WHERE s.post_id = p.id AND s.user_id = ?1) saved
  FROM posts p JOIN users u ON u.id = p.author`
export const toPost = (row: Record<string, any>): Post => ({
  id: row.id, author: { id: row.author, name: row.author_name, photo: row.author_photo }, width: row.width, height: row.height,
  caption: row.caption, alt: row.alt, audience: row.audience, at: row.at, edited: row.edited_at !== null, comments: row.comments,
  reactions: { like: row.n_like, love: row.n_love, haha: row.n_haha, wow: row.n_wow }, mine: row.mine, saved: Boolean(row.saved),
})
/** Posts the member may see that also match `where`. */
export async function listPosts(event: H3Event, me: string, where: string, ...values: (string | number)[]) {
  return (await dbAll<Record<string, any>>(event, `${SELECT_POST} WHERE ${VISIBLE} AND ${where}`, me, ...values)).map(toPost)
}
export async function getPost(event: H3Event, me: string, id = idField(getRouterParam(event, 'id'))) {
  const [post] = await listPosts(event, me, 'p.id = ?2', id)
  if (!post) throw fail(404, 'This post is unavailable.')
  return post
}
export async function getOwnPost(event: H3Event, me: string) {
  const post = await getPost(event, me)
  if (post.author.id !== me) throw fail(403, 'Only the author can do that.')
  return post
}
export const photoKey = (author: string, post: string) => `posts/${author}/${post}`

export async function notify(event: H3Event, user: string, actor: string, kind: Notice['kind'], post: string | null = null, comment: string | null = null) {
  if (user === actor) return
  await dbRun(event, 'INSERT INTO notifications (user_id, actor, kind, post_id, comment_id, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)', user, actor, kind, post, comment, Date.now())
}

/** Trust the file's first bytes, not its name. */
export function imageType(data: Uint8Array | undefined, maxMb: number) {
  if (!data?.length) throw fail(400, 'Choose a picture.')
  if (data.length > maxMb * 1_048_576) throw fail(413, `Use a picture smaller than ${maxMb} MB.`)
  const starts = (...bytes: number[]) => bytes.every((b, i) => data[i] === b)
  if (starts(0xFF, 0xD8, 0xFF)) return 'image/jpeg'
  if (starts(0x89, 0x50, 0x4E, 0x47)) return 'image/png'
  if (starts(0x52, 0x49, 0x46, 0x46) && [0x57, 0x45, 0x42, 0x50].every((b, i) => data[8 + i] === b)) return 'image/webp'
  throw fail(415, 'Use a JPEG, PNG, or WebP picture.')
}
/** Stop oversized uploads before reading them. */
export function checkUploadSize(event: H3Event, maxMb: number) {
  if (Number(getHeader(event, 'content-length') ?? 0) > (maxMb + .1) * 1_048_576) throw fail(413, `Use a picture smaller than ${maxMb} MB.`)
}
