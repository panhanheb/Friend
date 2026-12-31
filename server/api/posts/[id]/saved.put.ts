export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getPost(event, me)
  if ((await readFields(event)).saved) await dbRun(event, 'INSERT INTO saved_posts (user_id, post_id, at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING', me, post.id, Date.now())
  else await dbRun(event, 'DELETE FROM saved_posts WHERE user_id = ?1 AND post_id = ?2', me, post.id)
  return getPost(event, me)
})
