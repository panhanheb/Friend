import type { H3Event } from 'h3'

/** A comment on a post the member can still see. */
export async function getComment(event: H3Event, me: string) {
  const row = await dbOne<{ id: string, author: string, post_id: string }>(event, `SELECT c.id, c.author, c.post_id FROM comments c JOIN posts p ON p.id = c.post_id
    WHERE c.id = ?2 AND c.deleted = 0 AND ${VISIBLE} AND ${notBlocked('c.author')}`, me, idField(getRouterParam(event, 'id')))
  if (!row) throw fail(404, 'This comment is unavailable.')
  return row
}
export async function getOwnComment(event: H3Event, me: string) {
  const comment = await getComment(event, me)
  if (comment.author !== me) throw fail(403, 'You can only change your own comments.')
  return comment
}
