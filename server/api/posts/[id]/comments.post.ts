/** Add a comment, or a reply when `replyTo` names a comment. Replies group under the first comment. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getPost(event, me)
  const fields = await readFields(event)
  const id = idField(fields.id)
  const text = textField(fields.text, 'Comment', 1000, true)
  const target = fields.replyTo
    ? await dbOne<{ id: string, author: string, parent_id: string | null }>(event, `SELECT id, author, parent_id FROM comments c WHERE c.id = ?2 AND c.post_id = ?3 AND c.deleted = 0 AND ${notBlocked('c.author')}`, me, idField(fields.replyTo), post.id)
    : null
  if (fields.replyTo && !target) throw fail(409, 'That comment was deleted.')
  await pace(event, me, 'comment')
  const added = await dbRun(event, 'INSERT INTO comments (id, post_id, author, parent_id, text, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT DO NOTHING', id, post.id, me, target ? target.parent_id ?? target.id : null, text, Date.now())
  if (added) {
    if (target) await notify(event, target.author, me, 'reply', post.id, id)
    if (target?.author !== post.author.id) await notify(event, post.author.id, me, 'comment', post.id, id)
  }
  return { ok: true }
})
