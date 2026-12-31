/** Publish a draft. Sending the same draft again updates that post, so a retry never makes a second one. */
export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const id = idField(getRouterParam(event, 'id'))
  checkUploadSize(event, 8)
  const parts = await readMultipartFormData(event) ?? []
  const image = parts.find(part => part.name === 'image')?.data
  const field = (name: string) => new TextDecoder().decode(parts.find(part => part.name === name)?.data)
  const side = (name: string) => Math.min(Math.max(Math.round(Number(field(name))) || 1, 1), 10_000)
  const contentType = imageType(image, 8)
  const caption = textField(field('caption'), 'Caption', 1000)
  const alt = textField(field('alt'), 'Image description', 500)
  const audience = choice(field('audience'), AUDIENCES, 'audience')
  const existing = await dbOne<{ author: string }>(event, 'SELECT author FROM posts WHERE id = ?1', id)
  if (existing && existing.author !== me) throw fail(409, 'That post couldn’t be published.')

  await useEnv(event).PHOTOS.put(photoKey(me, id), new Uint8Array(image!), { httpMetadata: { contentType } })
  await dbRun(event, `INSERT INTO posts (id, author, image_type, width, height, caption, alt, audience, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT (id) DO UPDATE SET image_type = ?3, width = ?4, height = ?5, caption = ?6, alt = ?7, audience = ?8 WHERE author = ?2`,
  id, me, contentType, side('width'), side('height'), caption, alt, audience, Date.now())
  return getPost(event, me, id)
})
