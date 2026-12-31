<script setup lang="ts">
const props = defineProps<{ post: Post, detail?: boolean }>()
const emit = defineEmits<{ update: [Post], removed: [] }>()
const api = useApi()
const { me } = usePally()
const { openModal, toast } = useUi()
const own = computed(() => props.post.author.id === me.value?.id)
const card = useTemplateRef('card')
const image = useTemplateRef('image')

async function change(path: string, body: object, done?: string) {
  try {
    emit('update', await api<Post>(`posts/${props.post.id}/${path}`, { method: 'PUT', body }))
    if (done) toast(done)
  }
  catch (error) { toast(errorText(error)) }
}
const react = (kind: Reaction | null) => change('reaction', { kind })
const reacted = computed(() => REACTIONS.filter(k => props.post.reactions[k]).sort((a, b) => props.post.reactions[b] - props.post.reactions[a]))
const total = computed(() => REACTIONS.reduce((sum, k) => sum + props.post.reactions[k], 0))
const toComment = () => document.getElementById('comment')?.focus()
const save = () => change('saved', { saved: !props.post.saved }, props.post.saved ? 'Post removed from Saved' : 'Post saved')
// The link follows the post's audience, so say who will be able to open it.
const REACH: Record<Audience, string> = { all: '', friends: ' Only friends can open it.', me: ' Only you can open it.' }
async function share() {
  const url = `${location.origin}/posts/${props.post.id}`
  // Phones have their own share sheet. On a computer, copying the link is quicker.
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: `Post by ${props.post.author.name} on Pally`, url }) }
    catch { /* closed without sharing */ }
    return
  }
  try { await navigator.clipboard.writeText(url); toast(`Link copied.${REACH[props.post.audience]}`) }
  catch { toast('The link couldn’t be copied. Open the post and copy its address.') }
}
const remove = () => openModal({
  type: 'confirm', title: 'Delete this post?', text: 'The picture, comments, and reactions will be gone for good.', action: 'Delete post',
  run: async () => {
    try { await api(`posts/${props.post.id}`, { method: 'DELETE' }); toast('Post deleted'); emit('removed') }
    catch (error) { toast(errorText(error)) }
  },
})

// Count one view once the picture has loaded and half of it is on screen.
let watcher: IntersectionObserver | undefined
onMounted(() => {
  if (own.value || !image.value) return
  const el = image.value
  watcher = new IntersectionObserver(async ([entry]) => {
    if (!entry?.isIntersecting) return
    watcher?.disconnect()
    try { await el.decode(); await api(`posts/${props.post.id}/view`, { method: 'POST' }) }
    catch { /* not shown or not counted: nothing for the reader to do */ }
  }, { threshold: .5 })
  watcher.observe(el)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <article ref="card" class="post" :data-id="post.id" :aria-label="`Post by ${post.author.name}`">
    <header class="post-head">
      <PersonPhoto :person="post.author" class="avatar" />
      <div class="row-main">
        <NuxtLink class="name-btn" :to="own ? '/profile' : `/people/${post.author.id}`">{{ post.author.name }}</NuxtLink>
        <p class="post-meta">
          <NuxtLink :to="`/posts/${post.id}`"><TimeStamp :at="post.at" /><span class="sr">Open post</span></NuxtLink><span v-if="post.edited"> · Edited</span>
          · <span class="audience"><AppIcon :name="AUDIENCE_INFO[post.audience].icon" />{{ AUDIENCE_INFO[post.audience].label }}</span>
        </p>
      </div>
      <MoreMenu label="Post options">
        <button type="button" class="save" :aria-pressed="post.saved" @click="save"><AppIcon name="bookmark" />{{ post.saved ? 'Remove from Saved' : 'Save post' }}</button>
        <template v-if="own">
          <button type="button" @click="openModal({ type: 'insights', post })">View insights</button>
          <button type="button" @click="openModal({ type: 'edit-post', post, done: p => emit('update', p) })">Edit post</button>
          <button type="button" class="warn" @click="remove">Delete post</button>
        </template>
        <button v-else type="button" class="warn" @click="openModal({ type: 'report', kind: 'post', target: post.id, name: 'this post' })">Report post</button>
      </MoreMenu>
    </header>
    <p v-if="post.caption" class="caption">{{ post.caption }}</p>
    <component :is="detail ? 'div' : resolveComponent('NuxtLink')" class="post-photo" :to="detail ? undefined : `/posts/${post.id}`">
      <img ref="image" :src="`/api/media/posts/${post.id}`" :alt="post.alt || `Picture by ${post.author.name}`" :width="post.width" :height="post.height">
    </component>
    <div v-if="total || post.comments" class="post-counts">
      <p v-if="total" class="tally"><span v-for="k in reacted" :key="k" class="emoji" role="img" :aria-label="`${post.reactions[k]} ${REACTION_INFO[k].label}`">{{ REACTION_INFO[k].emoji }}</span>{{ total }}<span class="sr"> reactions</span></p>
      <span class="grow" />
      <NuxtLink v-if="post.comments" :to="`/posts/${post.id}#comments`">{{ post.comments }} {{ post.comments === 1 ? 'comment' : 'comments' }}</NuxtLink>
    </div>
    <footer class="post-actions">
      <ReactionPicker :mine="post.mine" @react="react" />
      <button v-if="detail" class="act" type="button" @click="toComment"><AppIcon name="chat" />Comment</button>
      <NuxtLink v-else class="act" :to="`/posts/${post.id}#comments`"><AppIcon name="chat" />Comment</NuxtLink>
      <button class="act share" type="button" @click="share"><AppIcon name="share" />Share</button>
    </footer>
  </article>
</template>
