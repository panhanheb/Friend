export default defineEventHandler(async (event) => {
  const fields = await readFields(event)
  const contact = contactField(fields)
  const passwordHash = await hashPassword(passwordField(fields.password))
  // Same answer either way, so nobody can test which contacts have accounts.
  const taken = await contactOwner(event, contact)
  return createCode(event, 'register', !taken, contact, { passwordHash })
})
