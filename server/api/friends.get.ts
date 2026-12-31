/** Everyone you're connected to, including pending requests in both directions. */
export default defineEventHandler(async (event) => {
  const me = await requireMember(event)
  return (await dbAll(event, `${PERSON} WHERE ${FINDABLE} AND f.status IS NOT NULL ORDER BY f.at DESC`, me.id)).map(toPerson)
})
