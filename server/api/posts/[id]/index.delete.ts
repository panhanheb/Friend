export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getOwnPost(event, me)
  // Comments, reactions, saves, views, and notifications go with it.
  await dbRun(event, 'DELETE FROM posts WHERE id = ?1', post.id)
  await useEnv(event).PHOTOS.delete(photoKey(me, post.id))
  return { ok: true }
})
