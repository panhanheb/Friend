export default defineEventHandler(async (event) => {
  const user = await currentUser(event)
  return { me: user ? await describeMe(event, user) : null }
})
