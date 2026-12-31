export default defineEventHandler(async (event): Promise<Message> => {
  const me = (await requireMember(event)).id
  const person = await getPerson(event, me, idField(getRouterParam(event, 'id')))
  if (person.link !== 'friend') throw fail(403, `You can message ${person.name} once you’re friends.`)
  const fields = await readFields(event)
  const id = idField(fields.id)
  const text = textField(fields.text, 'Message', 1000, true)
  await pace(event, me, 'message')
  await dbRun(event, 'INSERT INTO messages (id, sender, recipient, text, at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT DO NOTHING', id, me, person.id, text, Date.now())
  const saved = await dbOne<{ text: string, at: number }>(event, 'SELECT text, at FROM messages WHERE id = ?1 AND sender = ?2 AND recipient = ?3', id, me, person.id)
  if (!saved) throw fail(409, 'That message couldn’t be sent.')
  return { id, mine: true, ...saved }
})
