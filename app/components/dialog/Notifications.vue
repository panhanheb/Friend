<script setup lang="ts">
const api = useApi()
const { overview } = usePally()
const { closeModal } = useUi()
const notices = ref<Notice[] | null>(null)
const problem = ref('')
const TEXT: Record<Notice['kind'], string> = {
  request: 'Sent you a friend request', accepted: 'Accepted your friend request',
  comment: 'Commented on your post', reply: 'Replied to your comment', reaction: 'Reacted to your post',
}
const target = (n: Notice) => n.kind === 'request' ? '/friends/requests' : n.post ? `/posts/${n.post}` : `/people/${n.actor.id}`

onMounted(async () => {
  try {
    notices.value = await api<Notice[]>('notifications')
    if (overview.value.notices) await api('notifications/read', { method: 'POST' })
    overview.value.notices = 0
  }
  catch (error) { problem.value = errorText(error) }
})
</script>

<template>
  <div class="dlg">
    <h2 id="dialog-title">Notifications</h2>
    <p v-if="problem" role="alert">{{ problem }}</p>
    <p v-else-if="!notices">Loading…</p>
    <ul v-else-if="notices.length" class="notes">
      <li v-for="n in notices" :key="n.id">
        <NuxtLink class="note" :class="{ fresh: !n.read }" :to="target(n)" @click="closeModal">
          <PersonPhoto :person="n.actor" class="avatar" />
          <span><strong>{{ n.actor.name }}</strong><small>{{ TEXT[n.kind] }} · <TimeStamp :at="n.at" /></small></span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else>You’re all caught up.</p>
  </div>
</template>
