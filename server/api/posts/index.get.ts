/** The home feed (you and your friends), or one member's posts with ?author=. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const query = getQuery(event)
  const before = Number(query.before) || Number.MAX_SAFE_INTEGER
  const order = 'ORDER BY p.at DESC LIMIT 10'
  return query.author
    ? listPosts(event, me, `p.at < ?2 AND p.author = ?3 ${order}`, before, idField(query.author))
    : listPosts(event, me, `p.at < ?2 AND (p.author = ?1 OR EXISTS (SELECT 1 FROM friendships h WHERE h.status = 'friends' AND h.a = min(?1, p.author) AND h.b = max(?1, p.author))) ${order}`, before)
})
