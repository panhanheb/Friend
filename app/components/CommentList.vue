<script setup lang="ts">
const props = defineProps<{ post: string }>()
const emit = defineEmits<{ changed: [] }>()
const api = useApi()
const { me } = usePally()
const { openModal, toast } = useUi()
const { data: comments, error, refresh } = await useAsyncData(`comments-${props.post}`, () => api<PostComment[]>(`posts/${props.post}/comments`))
const threads = computed(() => {
  const list = comments.value ?? []
  const ids = new Set(list.map(c => c.id))
  // A reply whose first comment is hidden from you still shows, on its own.
  return list.filter(c => !c.parent || !ids.has(c.parent)).map(c => ({ root: c, all: [c, ...list.filter(r => r.parent === c.id)] }))
})
const text = ref('')
const replyTo = ref<PostComment | null>(null)
const editing = ref<PostComment | null>(null)
const problem = ref('')
const busy = ref(false)
const input = useTemplateRef('input')
let id = '' // stays the same while retrying, so one comment can't be added twice

async function reload() { await refresh(); emit('changed') }
async function send() {
  if (!text.value.trim() || busy.value) return
  busy.value = true
  problem.value = ''
  id ||= crypto.randomUUID()
  try {
    if (editing.value) await api(`comments/${editing.value.id}`, { method: 'PATCH', body: { text: text.value } })
    else await api(`posts/${props.post}/comments`, { method: 'POST', body: { id, text: text.value, replyTo: replyTo.value?.id } })
    reset()
    await reload()
  }
  catch (e) { problem.value = errorText(e) } // the text stays in the box
  busy.value = false
}
function reset() { text.value = ''; id = ''; replyTo.value = null; editing.value = null }
function reply(c: PostComment) { editing.value = null; replyTo.value = c; input.value?.focus() }
function edit(c: PostComment) { replyTo.value = null; editing.value = c; text.value = c.text; input.value?.focus() }
const remove = (c: PostComment) => openModal({
  type: 'confirm', title: 'Delete this comment?', text: 'Replies from other people will stay.', action: 'Delete comment',
  run: async () => {
    try { await api(`comments/${c.id}`, { method: 'DELETE' }); if (editing.value?.id === c.id) reset(); await reload(); toast('Comment deleted') }
    catch (e) { toast(errorText(e)) }
  },
})
</script>

<template>
  <section id="comments" class="comments" aria-labelledby="comments-title">
    <h2 id="comments-title">Comments</h2>
    <p v-if="error" class="problem">{{ errorText(error) }} <button class="btn text" type="button" @click="refresh()">Try again</button></p>
    <p v-else-if="!threads.length" class="muted">No comments yet. Say something nice.</p>
    <ul v-for="t in threads" v-else :key="t.root.id" class="thread">
      <li v-for="c in t.all" :key="c.id" class="comment" :class="{ reply: c !== t.root }" :data-id="c.id">
        <p v-if="c.deleted" class="muted">Comment deleted</p>
        <template v-else>
          <PersonPhoto :person="c.author" class="avatar" />
          <div class="comment-main">
            <p class="comment-text"><NuxtLink :to="c.author.id === me?.id ? '/profile' : `/people/${c.author.id}`"><strong>{{ c.author.name }}</strong></NuxtLink><br>{{ c.text }}</p>
            <p class="post-meta"><TimeStamp :at="c.at" /><span v-if="c.edited"> · Edited</span> <button class="btn text small" type="button" :aria-label="`Reply to ${c.author.name}`" @click="reply(c)">Reply</button></p>
          </div>
          <MoreMenu label="Comment options">
            <template v-if="c.author.id === me?.id">
              <button type="button" @click="edit(c)">Edit</button>
              <button type="button" class="warn" @click="remove(c)">Delete</button>
            </template>
            <button v-else type="button" class="warn" @click="openModal({ type: 'report', kind: 'comment', target: c.id, name: 'this comment' })">Report</button>
          </MoreMenu>
        </template>
      </li>
    </ul>
    <form class="comment-form" @submit.prevent="send">
      <p v-if="replyTo || editing" class="muted">{{ editing ? 'Editing your comment' : `Replying to ${replyTo!.author.name}` }} <button class="btn text small" type="button" @click="editing ? reset() : replyTo = null">Cancel</button></p>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <div class="comment-row">
        <PersonPhoto v-if="me" :person="me" class="avatar" />
        <label class="sr" for="comment">Write a comment</label>
        <textarea id="comment" ref="input" v-model="text" rows="1" maxlength="1000" placeholder="Write a comment" />
        <button class="btn primary" type="submit" :disabled="busy || !text.trim()">{{ editing ? 'Save' : 'Send' }}</button>
      </div>
    </form>
  </section>
</template>
