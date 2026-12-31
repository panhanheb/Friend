export default defineEventHandler(async (event): Promise<Notice[]> => {
  const me = await requireMember(event)
  const rows = await dbAll<Record<string, any>>(event, `SELECT n.*, u.name, u.photo FROM notifications n JOIN users u ON u.id = n.actor
    WHERE n.user_id = ?1 AND ${notBlocked('n.actor')} ORDER BY n.id DESC LIMIT 50`, me.id)
  return rows.map(r => ({ id: r.id, actor: { id: r.actor, name: r.name, photo: r.photo }, kind: r.kind, post: r.post_id, at: r.at, read: Boolean(r.read) }))
})
