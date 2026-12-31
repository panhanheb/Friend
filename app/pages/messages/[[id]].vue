<script setup lang="ts">
definePageMeta({ key: 'messages' }) // keep the conversation list, and keyboard focus, when switching threads
useHead({ title: 'Messages' })
const heading = useTemplateRef('heading')
usePageFocus(heading)
const route = useRoute()
const api = useApi()
const active = computed(() => String(route.params.id ?? ''))
const { data: chats, error, refresh } = await useAsyncData('chats', () => api<ChatSummary[]>('chats'))

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { timer = setInterval(() => { if (!document.hidden) refresh() }, 10_000) })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div v-if="chats?.length || active" class="inbox" :class="{ open: active }">
    <div class="threads">
      <h1 ref="heading" tabindex="-1">Messages</h1>
      <ul aria-label="Conversations">
        <li v-for="c in chats" :key="c.person.id">
          <NuxtLink class="thread-link" :class="{ unread: c.unread }" :to="`/messages/${c.person.id}`">
            <PersonPhoto :person="c.person" class="avatar" />
            <span class="row-main"><strong>{{ c.person.name }}</strong><span class="preview">{{ (c.last.mine ? 'You: ' : '') + c.last.text }}</span></span>
            <span v-if="c.unread" class="badge">{{ c.unread }}<span class="sr"> unread</span></span>
          </NuxtLink>
        </li>
      </ul>
    </div>
    <ChatThread v-if="active" :id="active" :key="active" @changed="refresh()" />
    <div v-else class="chat"><p class="chat-blank">Choose a conversation to read it here.</p></div>
  </div>
  <div v-else class="wrap page">
    <h1 ref="heading" tabindex="-1">Messages</h1>
    <LoadProblem v-if="error" :error="error" @retry="refresh()" />
    <EmptyState v-else title="No conversations yet" text="Become friends with someone, then start with a question." />
  </div>
</template>
