/** Set your one reaction, or send null to remove it. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getPost(event, me)
  const { kind } = await readFields(event)
  await pace(event, me, 'reaction')
  await dbRun(event, 'DELETE FROM notifications WHERE kind = \'reaction\' AND post_id = ?1 AND actor = ?2', post.id, me)
  if (kind === null) {
    await dbRun(event, 'DELETE FROM reactions WHERE post_id = ?1 AND user_id = ?2', post.id, me)
  }
  else {
    await dbRun(event, 'INSERT INTO reactions (post_id, user_id, kind) VALUES (?1, ?2, ?3) ON CONFLICT DO UPDATE SET kind = ?3', post.id, me, choice(kind, REACTIONS, 'reaction'))
    await notify(event, post.author.id, me, 'reaction', post.id)
  }
  return getPost(event, me)
})
