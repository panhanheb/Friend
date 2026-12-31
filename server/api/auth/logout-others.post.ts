/** Log out every device except this one. */
export default defineEventHandler(async (event) => {
  await restartSessions(event, (await requireUser(event)).id)
  return { ok: true }
})
