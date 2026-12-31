export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const post = await getOwnPost(event, me)
  return (await dbOne<{ views: number, reached: number }>(event, 'SELECT coalesce(sum(times), 0) views, count(*) reached FROM views WHERE post_id = ?1', post.id))!
})
