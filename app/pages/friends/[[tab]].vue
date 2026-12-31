<script setup lang="ts">
import type { LinkKind } from '~/composables/usePally'

definePageMeta({
  key: 'friends', // keep the page, and keyboard focus, when switching tabs
  validate: route => !route.params.tab || ['requests', 'sent'].includes(String(route.params.tab)),
})
useHead({ title: 'Friends' })

const tabs: { to: string, label: string, kind: LinkKind, blank: [title: string, text: string] }[] = [
  { to: '/friends', label: 'My friends', kind: 'friend', blank: ['No friends here yet', 'Find someone who shares an interest and send the first request.'] },
  { to: '/friends/requests', label: 'Requests', kind: 'incoming', blank: ['No requests waiting', 'New friend requests will show up here.'] },
  { to: '/friends/sent', label: 'Sent', kind: 'sent', blank: ['No pending requests', 'When you add someone, you can follow or cancel the request here.'] },
]
const route = useRoute()
const { ready, linked, acceptRequest, declineRequest } = usePally()
const { openModal } = useUi()
const tab = computed(() => tabs.find(t => t.to.endsWith(`/${route.params.tab}`)) ?? tabs[0]!)
const people = computed(() => linked(tab.value.kind))

const heading = useTemplateRef('heading')
usePageFocus(heading, () => people.value.length)
</script>

<template>
  <div class="wrap page">
    <h1 ref="heading" tabindex="-1">Friends</h1>
    <nav class="tabs" aria-label="Friends sections">
      <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to" :aria-current="t === tab ? 'page' : undefined">
        {{ t.label }}<span v-if="ready" class="n">{{ linked(t.kind).length }}</span>
      </NuxtLink>
    </nav>
    <template v-if="ready">
      <ul v-if="people.length" class="rows">
        <li v-for="p in people" :key="p.id" class="row" :data-id="p.id">
          <PersonPhoto :person="p" class="avatar" />
          <div class="row-main">
            <div class="name-row"><NameButton :person="p" /><OnlineDot :person="p" /></div>
            <p>{{ p.city }}. Likes {{ p.interests.join(', ').toLowerCase() }}</p>
          </div>
          <div class="row-actions">
            <template v-if="tab.kind === 'friend'">
              <ChatLink :person="p" />
              <button class="btn quiet" type="button" :aria-label="`Remove ${p.name}`" @click="openModal({ type: 'remove', person: p })">Remove</button>
            </template>
            <template v-else-if="tab.kind === 'incoming'">
              <button class="btn primary" type="button" :aria-label="`Accept ${p.name}`" @click="acceptRequest(p)">Accept</button>
              <button class="btn quiet" type="button" :aria-label="`Decline ${p.name}`" @click="declineRequest(p)">Decline</button>
            </template>
            <FriendButton v-else :person="p" />
          </div>
        </li>
      </ul>
      <EmptyState v-else :title="tab.blank[0]" :text="tab.blank[1]" />
    </template>
  </div>
</template>
