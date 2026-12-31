export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getOwnPost(event, me)
  const f = await readFields(event)
  await dbRun(event, 'UPDATE posts SET caption = ?2, alt = ?3, audience = ?4, edited_at = ?5 WHERE id = ?1', post.id,
    f.caption === undefined ? post.caption : textField(f.caption, 'Caption', 1000),
    f.alt === undefined ? post.alt : textField(f.alt, 'Image description', 500),
    f.audience === undefined ? post.audience : choice(f.audience, AUDIENCES, 'audience'), Date.now())
  return getPost(event, me)
})
