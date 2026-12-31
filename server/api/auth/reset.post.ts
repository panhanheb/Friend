export default defineEventHandler(async (event) => {
  const fields = await readFields(event)
  const passwordHash = await hashPassword(passwordField(fields.password))
  const row = await takeCode(event, fields, ['reset'])
  // Changing the password signs every device out.
  await dbBatch(event,
    sql(event, 'UPDATE users SET password_hash = ?2 WHERE id = ?1', row.user_id, passwordHash),
    sql(event, 'DELETE FROM sessions WHERE user_id = ?1', row.user_id))
  return { ok: true }
})
