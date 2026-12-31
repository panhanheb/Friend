export default defineEventHandler(async (event) => {
  const me = await requireMember(event)
  return dbAll<Mini>(event, 'SELECT u.id, u.name, u.photo FROM blocks b JOIN users u ON u.id = b.blocked WHERE b.blocker = ?1 ORDER BY b.at DESC', me.id)
})
