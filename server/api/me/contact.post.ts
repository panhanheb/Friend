/** Add or change a contact. The current one keeps working until the new one is verified. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const fields = await readFields(event)
  const contact = contactField(fields)
  await limit(event, `confirm:${user.id}`, 10, 15)
  if (!await checkPassword(typeof fields.password === 'string' ? fields.password.slice(0, 200) : '', user.password_hash)) throw fail(400, 'That password isn’t right.')
  const taken = await contactOwner(event, contact)
  if (taken?.user_id === user.id) throw fail(400, 'You’re already using that contact.')
  return createCode(event, 'link', !taken, contact, { userId: user.id })
})
