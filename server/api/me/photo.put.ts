export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  checkUploadSize(event, 3)
  const data = await readRawBody(event, false)
  const contentType = imageType(data, 3)
  const key = `avatars/${randomId()}`
  await useEnv(event).PHOTOS.put(key, new Uint8Array(data!), { httpMetadata: { contentType } })
  await dbRun(event, 'UPDATE users SET photo = ?2 WHERE id = ?1', user.id, `/api/media/${key}`)
  if (user.photo?.startsWith('/api/media/avatars/')) await useEnv(event).PHOTOS.delete(user.photo.slice('/api/media/'.length))
  return { me: await describeMe(event, (await currentUser(event))!) }
})
