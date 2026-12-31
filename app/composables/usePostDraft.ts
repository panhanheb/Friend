export interface PostDraft { id: string, blob: Blob | null, url: string, width: number, height: number, caption: string, alt: string, audience: Audience | '', progress: number | null, error: string }
const blank = (): PostDraft => ({ id: '', blob: null, url: '', width: 0, height: 0, caption: '', alt: '', audience: '', progress: null, error: '' })

/** The post being written. It survives a failed upload and moving to other pages. */
export function usePostDraft() {
  const draft = useState<PostDraft>('post-draft', blank)

  async function choose(file: File) {
    draft.value.error = ''
    try {
      const picture = await shrinkPicture(file)
      if (draft.value.url) URL.revokeObjectURL(draft.value.url)
      // Keep the id when replacing the picture: a retry then updates the same post.
      Object.assign(draft.value, { ...picture, blob: markRaw(picture.blob), url: URL.createObjectURL(picture.blob), id: draft.value.id || crypto.randomUUID() })
    }
    catch (error) { draft.value.error = (error as Error).message }
  }
  function clear() {
    if (draft.value.url) URL.revokeObjectURL(draft.value.url)
    draft.value = blank()
  }
  /** Uses XMLHttpRequest because fetch can't report upload progress. */
  function publish(audience: Audience): Promise<Post | null> {
    const d = draft.value
    if (!d.blob || d.progress !== null) return Promise.resolve(null)
    const form = new FormData()
    form.append('image', d.blob, 'picture.jpg')
    for (const [name, value] of Object.entries({ caption: d.caption, alt: d.alt, audience, width: d.width, height: d.height })) form.append(name, String(value))
    d.progress = 0
    d.error = ''
    return new Promise((resolve) => {
      const request = new XMLHttpRequest()
      const stop = (error: string) => { d.progress = null; d.error = error; resolve(null) }
      request.open('PUT', `/api/posts/${d.id}`)
      request.responseType = 'json'
      request.timeout = 120_000
      request.upload.onprogress = (event) => { if (event.lengthComputable) d.progress = event.loaded / event.total }
      request.onerror = request.ontimeout = () => stop('The upload didn’t finish. Your draft is safe, so check your connection and try again.')
      request.onload = () => {
        if (request.status === 200) { clear(); resolve(request.response as Post) }
        else if (request.status === 401) stop('You’ve been logged out. Log in again in another tab, then select Retry.')
        else stop(errorText({ statusCode: request.status, data: request.response }))
      }
      request.send(form)
    })
  }
  return { draft, choose, clear, publish }
}
