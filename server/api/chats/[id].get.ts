/** Open a conversation: the latest 200 messages. Reading it marks it read. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const person = await getPerson(event, me, idField(getRouterParam(event, 'id')))
  await dbRun(event, 'UPDATE messages SET read_at = ?3 WHERE recipient = ?1 AND sender = ?2 AND read_at IS NULL', me, person.id, Date.now())
  const rows = await dbAll<{ id: string, sender: string, text: string, at: number }>(event, `SELECT id, sender, text, at FROM messages
    WHERE (sender = ?1 AND recipient = ?2) OR (sender = ?2 AND recipient = ?1) ORDER BY at DESC LIMIT 200`, me, person.id)
  return { person, messages: rows.reverse().map((r): Message => ({ id: r.id, mine: r.sender === me, text: r.text, at: r.at })) }
})
