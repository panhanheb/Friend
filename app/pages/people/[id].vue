<script setup lang="ts">
definePageMeta({ key: route => route.path })
const heading = useTemplateRef('heading')
usePageFocus(heading)
const id = String(useRoute().params.id)
const api = useApi()
const { me, people, remember, act, sharedInterests } = usePally()
const { openModal } = useUi()
if (id === me.value?.id) await navigateTo('/profile', { replace: true })
const { error, refresh } = await useAsyncData(`person-${id}`, async () => remember([await api<Person>(`people/${id}`)]))
const person = computed(() => people.value[id])
useHead({ title: () => person.value?.name ?? 'Member' })
const both = computed(() => person.value ? sharedInterests(person.value).join(' and ').toLowerCase() : '')
const block = (p: Person) => openModal({
  type: 'confirm', title: `Block ${p.name}?`, action: 'Block', text: 'You won’t see each other’s profiles, posts, or messages, and you’ll stop being friends. You can undo this in Settings.',
  run: async () => { if (await act(p, 'block')) await navigateTo('/discover') },
})
</script>

<template>
  <div v-if="person" class="profile-page">
    <section class="profile-panel">
      <MapCover :id="person.id" />
      <div class="profile-body">
        <PersonPhoto :person="person" class="avatar ring" />
        <div class="profile-name">
          <div class="name-row"><h1 ref="heading" tabindex="-1">{{ person.name }}</h1><OnlineDot :person="person" /></div>
          <p v-if="both" class="muted">You both like {{ both }}.</p>
        </div>
        <div class="profile-actions">
          <FriendButton :person="person" />
          <button v-if="person.link === 'incoming'" class="btn quiet" type="button" @click="act(person, 'decline')">Decline</button>
          <NuxtLink v-if="person.link === 'friend'" class="btn primary" :to="`/messages/${person.id}`"><AppIcon name="chat" />Message</NuxtLink>
          <SaveButton :person="person" />
          <MoreMenu :label="`Options for ${person.name}`">
            <button type="button" class="warn" @click="block(person)">Block</button>
            <button type="button" class="warn" @click="openModal({ type: 'report', kind: 'person', target: person.id, name: person.name })">Report</button>
          </MoreMenu>
        </div>
      </div>
    </section>
    <div class="wrap profile-cols">
      <ProfileIntro :person="person">
        <template v-if="person.link === 'friend' && person.interests.length"><h3>Start a conversation</h3><OpenerList :person="person" :openers="openersFor(person)" /></template>
      </ProfileIntro>
      <div>
        <h2 class="section-title">Posts</h2>
        <PostList :key="String(person.link === 'friend')" :author="person.id">
          <p class="panel muted">{{ person.link === 'friend' ? 'No posts yet.' : `No posts you can see. ${person.name} may share more with friends.` }}</p>
        </PostList>
      </div>
    </div>
  </div>
  <div v-else class="wrap page">
    <EmptyState v-if="error?.statusCode === 404" title="This member is unavailable" text="The link may be old, or the account may not exist." />
    <LoadProblem v-else :error="error" @retry="refresh()" />
  </div>
</template>
