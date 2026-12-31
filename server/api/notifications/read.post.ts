export default defineEventHandler(async (event) => {
  const me = await requireMember(event)
  await dbRun(event, 'UPDATE notifications SET read = 1 WHERE user_id = ?1 AND read = 0', me.id)
  return { ok: true }
})
