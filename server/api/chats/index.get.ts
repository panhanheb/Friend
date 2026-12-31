export default defineEventHandler(async (event): Promise<ChatSummary[]> => {
  const me = (await requireMember(event)).id
  const rows = await dbAll<{ other: string, id: string, sender: string, text: string, at: number, unread: number }>(event, `
    SELECT *, max(at) FROM (SELECT m.*, CASE WHEN sender = ?1 THEN recipient ELSE sender END other,
      (SELECT count(*) FROM messages x WHERE x.recipient = ?1 AND x.sender = m.sender AND x.read_at IS NULL) unread
      FROM messages m WHERE ?1 IN (sender, recipient)) GROUP BY other ORDER BY at DESC LIMIT 100`, me)
  const people = await dbAll(event, `${PERSON} WHERE ${FINDABLE} AND EXISTS (SELECT 1 FROM messages m WHERE (m.sender = ?1 AND m.recipient = u.id) OR (m.recipient = ?1 AND m.sender = u.id))`, me)
  const byId = new Map(people.map(toPerson).map(p => [p.id, p]))
  return rows.flatMap((r) => {
    const person = byId.get(r.other)
    return person ? [{ person, last: { id: r.id, mine: r.sender === me, text: r.text, at: r.at }, unread: r.sender === me ? 0 : r.unread }] : []
  })
})
