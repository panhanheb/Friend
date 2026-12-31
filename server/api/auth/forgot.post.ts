export default defineEventHandler(async (event) => {
  const contact = contactField(await readFields(event))
  const owner = await contactOwner(event, contact)
  return createCode(event, 'reset', Boolean(owner), contact, { userId: owner?.user_id })
})
