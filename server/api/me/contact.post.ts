/** Add or change a contact, after checking the member's password. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const fields = await readFields(event)
  const contact = contactField(fields)
  await confirmPassword(event, user, fields.password)
  const taken = await contactOwner(event, contact)
  if (taken?.user_id === user.id) throw fail(400, 'You’re already using that contact.')
  if (taken) throw contactTaken(contact.kind)
  // The batch is one transaction: the old contact stays if the new one can't be added.
  await dbBatch(event,
    sql(event, 'DELETE FROM contacts WHERE user_id = ?1 AND kind = ?2', user.id, contact.kind),
    // A code sent to the old contact must not open the account any more.
    sql(event, 'DELETE FROM codes WHERE user_id = ?1', user.id),
    addContact(event, user.id, contact)).catch(() => { throw contactTaken(contact.kind) })
  return { ok: true }
})
