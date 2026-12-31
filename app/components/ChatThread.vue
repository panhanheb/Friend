<script setup lang="ts">
const props = defineProps<{ id: string }>()
const emit = defineEmits<{ changed: [] }>()
type Failed = Message & { state: 'sending' | 'failed', problem?: string }
const api = useApi()
const { people, drafts, remember, refresh: refreshCounts } = usePally()
const { focusDraft } = useUi()
const log = useTemplateRef('log')
const input = useTemplateRef('input')
/** Messages that haven't reached the server yet, kept if you leave the page. */
const unsent = useState<Record<string, Failed[]>>('chat-failed', () => ({}))

const { data, error, refresh } = await useAsyncData(`chat-${props.id}`, async () => {
  const chat = await api<{ person: Person, messages: Message[] }>(`chats/${props.id}`)
  remember([chat.person])
  return chat.messages
})
const person = computed(() => people.value[props.id])
const messages = computed<(Message & Partial<Failed>)[]>(() => {
  const sent = data.value ?? []
  return [...sent, ...(unsent.value[props.id] ?? []).filter(m => !sent.some(s => s.id === m.id))]
})
const openers = computed(() => person.value?.link === 'friend' ? openersFor(person.value).filter(o => !messages.value.some(m => m.mine && m.text === o)) : [])
const draft = computed({
  get: () => drafts.value[props.id] ?? '',
  set: (text) => { drafts.value[props.id] = text },
})

async function deliver(message: Failed) {
  message.state = 'sending'
  try {
    await api(`chats/${props.id}`, { method: 'POST', body: { id: message.id, text: message.text } })
    await refresh()
    unsent.value[props.id] = (unsent.value[props.id] ?? []).filter(m => m.id !== message.id)
    emit('changed')
  }
  catch (e) { message.state = 'failed'; message.problem = errorText(e) }
}
function retry(id: string) {
  const message = unsent.value[props.id]?.find(m => m.id === id)
  if (message) deliver(message)
}
function send() {
  const text = draft.value.trim()
  if (!text) return
  const list = unsent.value[props.id] ??= []
  list.push({ id: crypto.randomUUID(), mine: true, text, at: Date.now(), state: 'sending' })
  draft.value = ''
  deliver(list.at(-1)!)
  input.value?.focus()
}
function onEnter(event: KeyboardEvent) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  send()
}
function resize() {
  const el = input.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight + 2}px`
}
const scrollToEnd = () => { if (log.value) log.value.scrollTop = log.value.scrollHeight }
function takeFocus() {
  if (!focusDraft.value || !input.value) return
  focusDraft.value = false
  input.value.focus()
  input.value.setSelectionRange(draft.value.length, draft.value.length)
}
/** On phones the chat fills the part of the screen that the on-screen keyboard leaves free. */
function fitScreen() {
  const view = window.visualViewport
  if (!view || view.scale > 1.01) return
  const root = document.documentElement.style
  root.setProperty('--chat-height', `${view.height}px`)
  root.setProperty('--chat-top', `${view.offsetTop}px`)
}
const onKeyboard = () => { fitScreen(); scrollToEnd() }
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  fitScreen()
  window.visualViewport?.addEventListener('resize', onKeyboard)
  window.visualViewport?.addEventListener('scroll', fitScreen)
  resize(); scrollToEnd(); takeFocus()
  refreshCounts(); emit('changed') // opening the conversation marked it read
  timer = setInterval(() => { if (!document.hidden) refresh() }, 4000)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  window.visualViewport?.removeEventListener('resize', onKeyboard)
  window.visualViewport?.removeEventListener('scroll', fitScreen)
})
watch(draft, resize, { flush: 'post' })
watch(focusDraft, takeFocus, { flush: 'post' })
watch(() => messages.value.length, scrollToEnd, { flush: 'post' })
</script>

<template>
  <div v-if="!person" class="chat"><p class="chat-blank">{{ error ? errorText(error) : 'Loading…' }}</p></div>
  <div v-else class="chat">
    <div class="chat-head">
      <NuxtLink class="icon-btn back" to="/messages" aria-label="All conversations"><AppIcon name="back" /></NuxtLink>
      <PersonPhoto :person="person" class="avatar" />
      <div class="row-main"><h2 class="name-row"><NuxtLink class="name-btn" :to="`/people/${person.id}`">{{ person.name }}</NuxtLink><OnlineDot :person="person" /></h2><p>{{ person.city }}</p></div>
    </div>
    <p v-if="error" class="demo-note" role="status">New messages aren’t loading. We’ll keep trying.</p>
    <div ref="log" class="log" tabindex="0" role="log" :aria-label="`Conversation with ${person.name}`">
      <div v-for="m in messages" :key="m.id" class="bubble" :class="{ mine: m.mine, failed: m.state === 'failed' }">
        <p><span class="sr">{{ m.mine ? 'You' : person.name }}: </span>{{ m.text }}</p>
        <span v-if="m.state === 'failed'" class="failed-note" role="alert">Not sent. {{ m.problem }} <button class="btn text small" type="button" @click="retry(m.id)">Retry</button></span>
        <span v-else-if="m.state" class="failed-note">Sending…</span>
        <TimeStamp v-else :at="m.at" />
      </div>
      <div v-if="!messages.length" class="log-empty">
        <PersonPhoto :person="person" class="avatar" />
        <p>Break the ice with {{ person.name }}.</p>
      </div>
    </div>
    <template v-if="person.link === 'friend'">
      <OpenerList v-if="openers.length" :person="person" :openers="openers" />
      <form class="composer" @submit.prevent="send">
        <label class="sr" for="draft">Message {{ person.name }}</label>
        <textarea id="draft" ref="input" v-model="draft" rows="1" maxlength="1000" placeholder="Write a message" enterkeyhint="send" @keydown.enter="onEnter" />
        <button class="btn primary" type="submit" :disabled="!draft.trim()"><AppIcon name="send" /><span>Send</span></button>
      </form>
    </template>
    <div v-else class="composer closed"><p>You can message each other once you’re friends.</p><FriendButton :person="person" /></div>
  </div>
</template>
