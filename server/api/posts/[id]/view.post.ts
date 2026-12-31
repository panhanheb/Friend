/** Called when the picture has loaded on someone's screen. The author's own views don't count. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getPost(event, me)
  if (post.author.id !== me) await dbRun(event, 'INSERT INTO views (post_id, user_id) VALUES (?1, ?2) ON CONFLICT DO UPDATE SET times = times + 1', post.id, me)
  return { ok: true }
})
