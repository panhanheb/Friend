export default defineEventHandler(async (event): Promise<PostComment[]> => {
  const me = (await requireMember(event)).id
  const post = await getPost(event, me)
  const rows = await dbAll<Record<string, any>>(event, `SELECT c.*, u.name, u.photo FROM comments c JOIN users u ON u.id = c.author
    WHERE c.post_id = ?2 AND ${notBlocked('c.author')} ORDER BY c.at LIMIT 500`, me, post.id)
  return rows.map(r => ({ id: r.id, author: { id: r.author, name: r.name, photo: r.photo }, parent: r.parent_id, text: r.text, at: r.at, edited: r.edited_at !== null, deleted: Boolean(r.deleted) }))
})
