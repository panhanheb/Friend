/** Pictures are private: every request checks that the member may still see them. */
export default defineEventHandler(async (event) => {
  const me = (await requireUser(event)).id
  const [folder, id, extra] = (getRouterParam(event, 'key') ?? '').split('/')
  if (extra) throw fail(404, 'Not found.')
  let key = `avatars/${idField(id)}`
  if (folder === 'posts') {
    const post = await getPost(event, me, idField(id))
    key = photoKey(post.author.id, post.id)
  }
  else if (folder === 'avatars') {
    // Older photos don't have the owner's id in their name.
    const owner = id!.includes('-') ? id!.slice(0, id!.lastIndexOf('-')) : (await dbOne<{ id: string }>(event, 'SELECT id FROM users WHERE photo = ?1', `/api/media/${key}`))?.id
    if (!owner || await dbOne(event, 'SELECT 1 FROM blocks WHERE blocker = ?1 AND blocked = ?2', owner, me)) throw fail(404, 'Not found.')
  }
  else throw fail(404, 'Not found.')

  const { value, metadata } = await useEnv(event).PHOTOS.getWithMetadata<PhotoInfo>(key, 'arrayBuffer')
  if (!value) throw fail(404, 'Not found.')
  setHeader(event, 'Content-Type', metadata?.contentType ?? 'application/octet-stream')
  // Keep a copy, but ask again before reusing it, so lost access takes effect at once.
  setHeader(event, 'Cache-Control', 'private, no-cache')
  const etag = `"${metadata?.version ?? key}"`
  setHeader(event, 'ETag', etag)
  if (getHeader(event, 'if-none-match') === etag) {
    setResponseStatus(event, 304)
    return null
  }
  return new Uint8Array(value)
})
