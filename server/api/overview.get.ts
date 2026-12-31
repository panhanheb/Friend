export default defineEventHandler(async (event): Promise<Overview> => {
  const me = await requireMember(event)
  return (await dbOne<Overview>(event, `SELECT
    (SELECT count(*) FROM friendships WHERE status = 'pending' AND requester <> ?1 AND ?1 IN (a, b)) requests,
    (SELECT count(*) FROM messages m WHERE m.recipient = ?1 AND m.read_at IS NULL AND ${notBlocked('m.sender')}) unread,
    (SELECT count(*) FROM notifications n WHERE n.user_id = ?1 AND n.read = 0 AND ${notBlocked('n.actor')}) notices`, me.id))!
})
