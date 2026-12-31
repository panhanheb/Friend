export default defineEventHandler(async (event) => {
  const fields = await readFields(event)
  const passwordHash = await hashPassword(passwordField(fields.password))
  const row = await takeCode(event, fields)
  // The code proves who owns this contact. Contacts nobody has confirmed are removed, because someone else
  // may have opened the account with this address and added their own. Every device is signed out.
  await dbBatch(event,
    sql(event, 'UPDATE users SET password_hash = ?2 WHERE id = ?1', row.user_id, passwordHash),
    sql(event, 'UPDATE contacts SET verified_at = ?4 WHERE user_id = ?1 AND kind = ?2 AND value = ?3', row.user_id, row.kind, row.value, Date.now()),
    sql(event, 'DELETE FROM contacts WHERE user_id = ?1 AND verified_at = 0', row.user_id),
    sql(event, 'DELETE FROM codes WHERE user_id = ?1', row.user_id),
    sql(event, 'DELETE FROM sessions WHERE user_id = ?1', row.user_id))
  return { ok: true }
})
