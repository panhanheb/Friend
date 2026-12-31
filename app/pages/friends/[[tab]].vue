<script setup lang="ts">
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
const heading = useTemplateRef('heading')
const route = useRoute()
const api = useApi()
const { remember, known, act } = usePally()
const tab = computed(() => tabs.find(t => t.to.endsWith(`/${route.params.tab}`)) ?? tabs[0]!)
const count = ref(0)
usePageFocus(heading, () => count.value)
const { data: ids, error, refresh } = await useAsyncData('friends', async () => remember(await api<Person[]>('friends')))
const linked = (kind: LinkKind) => known(ids.value).filter(p => p.link === kind)
const people = computed(() => linked(tab.value.kind))
watch(tab, () => refresh())
watchEffect(() => { count.value = people.value.length })
</script>

<template>
  <div class="wrap page">
    <h1 ref="heading" tabindex="-1">Friends</h1>
    <nav class="tabs" aria-label="Friends sections">
      <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to" :aria-current="t === tab ? 'page' : undefined">
        {{ t.label }}<span v-if="ids" class="n">{{ linked(t.kind).length }}</span>
      </NuxtLink>
    </nav>
    <LoadProblem v-if="error" :error="error" @retry="refresh()" />
    <ul v-else-if="people.length" class="rows">
      <li v-for="p in people" :key="p.id" class="row" :data-id="p.id">
        <PersonPhoto :person="p" class="avatar" />
        <div class="row-main">
          <div class="name-row"><NuxtLink class="name-btn" :to="`/people/${p.id}`">{{ p.name }}</NuxtLink><OnlineDot :person="p" /></div>
          <p>{{ [p.city, p.interests.join(', ')].filter(Boolean).join(' · ') }}</p>
        </div>
        <div class="row-actions">
          <NuxtLink v-if="tab.kind === 'friend'" class="btn quiet" :to="`/messages/${p.id}`" :aria-label="`Message ${p.name}`"><AppIcon name="chat" />Message</NuxtLink>
          <FriendButton :person="p" />
          <button v-if="tab.kind === 'incoming'" class="btn quiet" type="button" :aria-label="`Decline ${p.name}`" @click="act(p, 'decline')">Decline</button>
        </div>
      </li>
    </ul>
    <EmptyState v-else-if="ids" :title="tab.blank[0]" :text="tab.blank[1]" />
  </div>
</template>
