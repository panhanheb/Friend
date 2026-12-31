export default defineEventHandler(async (event) => {
  const me = await requireMember(event)
  const [people, posts] = await Promise.all([
    dbAll(event, `${PERSON} WHERE ${FINDABLE} AND sp.person_id IS NOT NULL ORDER BY sp.at DESC`, me.id),
    listPosts(event, me.id, 'EXISTS (SELECT 1 FROM saved_posts s WHERE s.post_id = p.id AND s.user_id = ?1) ORDER BY p.at DESC LIMIT 100'),
  ])
  return { people: people.map(toPerson), posts }
})
