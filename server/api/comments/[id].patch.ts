export default defineEventHandler(async (event) => {
  const comment = await getOwnComment(event, (await requireMember(event)).id)
  await dbRun(event, 'UPDATE comments SET text = ?2, edited_at = ?3 WHERE id = ?1', comment.id, textField((await readFields(event)).text, 'Comment', 1000, true), Date.now())
  return { ok: true }
})
