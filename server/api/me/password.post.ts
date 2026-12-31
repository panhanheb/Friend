/** Change the password. Every other device is logged out. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const fields = await readFields(event)
  await confirmPassword(event, user, fields.password)
  const hash = await hashPassword(passwordField(fields.newPassword))
  await dbRun(event, 'UPDATE users SET password_hash = ?2 WHERE id = ?1', user.id, hash)
  await restartSessions(event, user.id)
  return { ok: true }
})
