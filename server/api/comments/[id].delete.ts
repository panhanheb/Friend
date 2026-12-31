export default defineEventHandler(async (event) => {
  const { id } = await getOwnComment(event, (await requireMember(event)).id)
  // Keep an empty placeholder while other people's replies hang from it.
  await dbBatch(event,
    sql(event, 'DELETE FROM notifications WHERE comment_id = ?1', id),
    sql(event, 'UPDATE comments SET deleted = 1, text = \'\' WHERE id = ?1', id),
    sql(event, 'DELETE FROM comments WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM comments r WHERE r.parent_id = comments.id)', id),
    // That may have been the last reply under an older placeholder.
    sql(event, 'DELETE FROM comments WHERE deleted = 1 AND NOT EXISTS (SELECT 1 FROM comments r WHERE r.parent_id = comments.id)'))
  return { ok: true }
})
