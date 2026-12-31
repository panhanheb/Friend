export default defineEventHandler(async (event) => {
  const fields = await readFields(event)
  const contact = contactField(fields)
  const ip = clientIp(event)
  await limit(event, `login:${contact.value}:${ip}`, 10, 15)
  await limit(event, `login-ip:${ip}`, 60, 15)
  // Also stops guesses spread over many connections.
  await limit(event, `login-all:${contact.value}`, 100, 60)
  const row = await dbOne<{ id: string, password_hash: string }>(event, 'SELECT u.id, u.password_hash FROM contacts c JOIN users u ON u.id = c.user_id WHERE c.kind = ?1 AND c.value = ?2', contact.kind, contact.value)
  const password = typeof fields.password === 'string' ? fields.password.slice(0, 200) : ''
  if (!await checkPassword(password, row?.password_hash) || !row) throw fail(401, 'That login and password don’t match.')
  await dbRun(event, 'DELETE FROM attempts WHERE key IN (?1, ?2)', `login:${contact.value}:${ip}`, `login-all:${contact.value}`)
  await startSession(event, row.id)
  return { ok: true }
})
