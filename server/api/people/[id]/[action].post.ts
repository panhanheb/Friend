/** Friend requests, saving, and blocking. Returns the member as they now appear to you. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const action = choice(getRouterParam(event, 'action'), PERSON_ACTIONS, 'action')
  const id = idField(getRouterParam(event, 'id'))
  const now = Date.now()
  if (action === 'unblock') {
    await dbRun(event, 'DELETE FROM blocks WHERE blocker = ?1 AND blocked = ?2', me, id)
    return getPerson(event, me, id).catch(() => null) // they may have blocked you too
  }
  const person = await getPerson(event, me, id)
  const [a, b] = me < id ? [me, id] : [id, me]
  const clearRequest = sql(event, 'DELETE FROM notifications WHERE kind = \'request\' AND ((user_id = ?1 AND actor = ?2) OR (user_id = ?2 AND actor = ?1))', me, id)
  const unlink = (condition: string) => dbBatch(event, sql(event, `DELETE FROM friendships WHERE a = ?1 AND b = ?2 AND ${condition}`, a, b), clearRequest)
  const accept = async () => {
    const changed = await dbRun(event, 'UPDATE friendships SET status = \'friends\', at = ?4 WHERE a = ?1 AND b = ?2 AND status = \'pending\' AND requester = ?3', a, b, id, now)
    if (!changed) throw fail(409, 'That request is no longer waiting.')
    await clearRequest.run()
    await notify(event, id, me, 'accepted')
  }
  switch (action) {
    case 'request':
      if (person.link === 'incoming') { await accept(); break }
      if (person.link) break
      if (!person.canRequest) throw fail(403, `${person.name} isn’t accepting requests right now.`)
      await pace(event, me, 'request')
      if (await dbRun(event, 'INSERT INTO friendships (a, b, requester, status, at) VALUES (?1, ?2, ?3, \'pending\', ?4) ON CONFLICT DO NOTHING', a, b, me, now)) await notify(event, id, me, 'request')
      break
    case 'accept': await accept(); break
    case 'cancel': await unlink('status = \'pending\''); break
    case 'decline': await unlink('status = \'pending\''); break
    case 'remove': await unlink('status = \'friends\''); break
    case 'save': await dbRun(event, 'INSERT INTO saved_people (user_id, person_id, at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING', me, id, now); break
    case 'unsave': await dbRun(event, 'DELETE FROM saved_people WHERE user_id = ?1 AND person_id = ?2', me, id); break
    case 'block':
      await dbBatch(event,
        sql(event, 'INSERT INTO blocks (blocker, blocked, at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING', me, id, now),
        sql(event, 'DELETE FROM friendships WHERE a = ?1 AND b = ?2', a, b), clearRequest)
      return null
  }
  return getPerson(event, me, id)
})
