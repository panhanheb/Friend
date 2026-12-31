/** Finish registration, or finish adding or replacing a contact. */
export default defineEventHandler(async (event) => {
  const row = await takeCode(event, await readFields(event), ['register', 'link'])
  const now = Date.now()
  const insertContact = (userId: string) => sql(event, 'INSERT INTO contacts (kind, value, user_id, verified_at) VALUES (?1, ?2, ?3, ?4)', row.kind, row.value, userId, now)
  const taken = () => fail(409, 'That contact already belongs to an account.')

  if (row.purpose === 'link') {
    const user = await requireUser(event)
    if (user.id !== row.user_id) throw fail(403, 'Log in to the account that asked for this code.')
    // The batch is one transaction: the old contact stays if the new one can't be added.
    await dbBatch(event, sql(event, 'DELETE FROM contacts WHERE user_id = ?1 AND kind = ?2', user.id, row.kind), insertContact(user.id)).catch(() => { throw taken() })
    return { ok: true }
  }
  const id = randomId()
  await dbBatch(event, sql(event, 'INSERT INTO users (id, password_hash, created_at) VALUES (?1, ?2, ?3)', id, row.password_hash, now), insertContact(id)).catch(() => { throw taken() })
  await startSession(event, id)
  return { ok: true }
})
