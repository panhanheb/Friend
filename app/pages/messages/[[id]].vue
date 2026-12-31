<script setup lang="ts">
import type { Person } from '~/utils/people'

definePageMeta({
  key: 'messages', // keep the conversation list, and keyboard focus, when switching threads
  validate: route => !route.params.id || Boolean(findPerson(route.params.id)),
})
useHead({ title: 'Messages' })

const route = useRoute()
const { state, ready } = usePally()
const active = computed(() => findPerson(route.params.id))
const last = (p: Person) => state.value.chats[p.id]?.messages.at(-1)
// A conversation that hasn't started yet sits at the top.
const threads = computed(() => PEOPLE
  .filter(p => state.value.chats[p.id] || p === active.value)
  .sort((a, b) => (last(b)?.at ?? Number.MAX_VALUE) - (last(a)?.at ?? Number.MAX_VALUE)))

const heading = useTemplateRef('heading')
usePageFocus(heading)
</script>

<template>
  <div class="wrap page messages-page">
    <h1 ref="heading" tabindex="-1">Messages</h1>
    <template v-if="ready">
      <div v-if="threads.length" class="inbox" :class="{ open: active }">
        <ul class="threads" aria-label="Conversations">
          <li v-for="p in threads" :key="p.id">
            <NuxtLink class="thread-link" :class="{ unread: state.chats[p.id]?.unread }" :to="`/messages/${p.id}`">
              <PersonPhoto :person="p" class="avatar" />
              <span class="row-main">
                <strong>{{ p.name }}</strong>
                <span class="preview">{{ last(p) ? (last(p)!.from === 'me' ? 'You: ' : '') + last(p)!.text : 'New conversation' }}</span>
              </span>
              <span v-if="state.chats[p.id]?.unread" class="badge">{{ state.chats[p.id]!.unread }}<span class="sr"> unread</span></span>
            </NuxtLink>
          </li>
        </ul>
        <ChatThread v-if="active" :key="active.id" :person="active" />
        <div v-else class="chat"><p class="chat-blank">Choose a conversation to read it here.</p></div>
      </div>
      <EmptyState v-else title="No conversations yet" text="Open someone’s profile and start with a question." />
    </template>
  </div>
</template>
