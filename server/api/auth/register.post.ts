/** Open an account straight away. The contact isn't checked, so it is saved as unverified. */
export default defineEventHandler(async (event) => {
  const fields = await readFields(event)
  const contact = contactField(fields)
  const password = passwordField(fields.password, contact.value)
  await limit(event, `register-ip:${clientIp(event)}`, 20, 60)
  if (await contactOwner(event, contact)) throw contactTaken(contact.kind)
  const id = randomId()
  await dbBatch(event,
    sql(event, 'INSERT INTO users (id, password_hash, created_at) VALUES (?1, ?2, ?3)', id, await hashPassword(password), Date.now()),
    addContact(event, id, contact)).catch(() => { throw contactTaken(contact.kind) })
  await startSession(event, id)
  return { ok: true }
})
