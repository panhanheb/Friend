<script setup lang="ts">
import type { Person } from '~/utils/people'

const props = defineProps<{ person: Person }>()
const { state, drafts, markRead, sendMessage } = usePally()
const { focusDraft } = useUi()
const log = useTemplateRef('log')
const input = useTemplateRef('input')

const messages = computed(() => state.value.chats[props.person.id]?.messages ?? [])
const openers = computed(() => props.person.openers.filter(o => !messages.value.some(m => m.from === 'me' && m.text === o)))
const draft = computed({
  get: () => drafts.value[props.person.id] ?? '',
  set: (text) => { drafts.value[props.person.id] = text },
})

function send() {
  const text = draft.value.trim()
  if (!text) return
  sendMessage(props.person.id, text)
  input.value?.focus()
}
function onEnter(event: KeyboardEvent) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  send()
}
function formatTime(at: number) {
  const date = new Date(at)
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return date.toDateString() === new Date().toDateString()
    ? time
    : `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`
}
function resize() {
  const el = input.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight + 2}px`
}
const scrollToEnd = () => { if (log.value) log.value.scrollTop = log.value.scrollHeight }
async function takeFocus() {
  if (!focusDraft.value) return
  focusDraft.value = false
  await nextTick() // let the dialog close first, because it hands focus back to its opener
  input.value?.focus()
  input.value?.setSelectionRange(draft.value.length, draft.value.length)
}

onMounted(() => { resize(); scrollToEnd(); takeFocus() })
watch(draft, resize, { flush: 'post' })
watch(focusDraft, takeFocus, { flush: 'post' })
watch(() => messages.value.length, scrollToEnd, { flush: 'post' })
watch(() => state.value.chats[props.person.id]?.unread, () => markRead(props.person.id), { immediate: true })
</script>

<template>
  <div class="chat">
    <div class="chat-head">
      <NuxtLink class="icon-btn back" to="/messages" aria-label="All conversations"><AppIcon name="back" /></NuxtLink>
      <PersonPhoto :person="person" class="avatar" />
      <div class="row-main"><h2 class="name-row"><NameButton :person="person" /><OnlineDot :person="person" /></h2><p>{{ person.city }}</p></div>
    </div>
    <p class="demo-note">Demo conversation. {{ person.firstName }} is fictional, and nothing you send leaves this browser.</p>
    <div ref="log" class="log" tabindex="0" role="log" :aria-label="`Conversation with ${person.name}`">
      <div v-for="(m, index) in messages" :key="index" class="bubble" :class="{ mine: m.from === 'me' }">
        <p><span class="sr">{{ m.from === 'me' ? 'You' : person.firstName }}: </span>{{ m.text }}</p>
        <time :datetime="new Date(m.at).toISOString()">{{ formatTime(m.at) }}</time>
      </div>
      <div v-if="!messages.length" class="log-empty">
        <PersonPhoto :person="person" />
        <p>Break the ice with {{ person.firstName }}.<br>Pick a question below and make it yours.</p>
      </div>
    </div>
    <OpenerList v-if="openers.length" :person="person" :openers="openers" />
    <form class="composer" @submit.prevent="send">
      <label class="sr" for="draft">Message {{ person.name }}</label>
      <textarea id="draft" ref="input" v-model="draft" rows="1" maxlength="1000" placeholder="Write a message" @keydown.enter="onEnter" />
      <button class="btn primary" type="submit" :disabled="!draft.trim()"><AppIcon name="send" />Send</button>
    </form>
  </div>
</template>
