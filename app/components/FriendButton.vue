<script setup lang="ts">
const props = defineProps<{ person: Person }>()
const { act } = usePally()
const { openModal } = useUi()
const busy = ref(false)

interface View { text: string, label: string, icon: ControlIcon, primary?: boolean, action: PersonAction }
// One button whose content changes, so it keeps focus when the friendship status does.
const view = computed<View | null>(() => {
  const p = props.person
  switch (p.link) {
    case 'friend': return { text: 'Friends', label: `Friends with ${p.name}. Remove friend`, icon: 'check', action: 'remove' }
    case 'sent': return { text: 'Requested', label: `Requested. Cancel request to ${p.name}`, icon: 'clock', action: 'cancel' }
    case 'incoming': return { text: 'Accept', label: `Accept request from ${p.name}`, icon: 'check', primary: true, action: 'accept' }
    default: return p.canRequest ? { text: 'Add friend', label: `Add friend: ${p.name}`, icon: 'plus', primary: true, action: 'request' } : null
  }
})
async function run(action: PersonAction) {
  if (action === 'remove') {
    return openModal({
      type: 'confirm', title: `Remove ${props.person.name}?`, action: 'Remove friend', run: () => act(props.person, 'remove'),
      text: 'You’ll stop seeing each other’s friends-only posts and can’t send new messages. They won’t be told.',
    })
  }
  if (busy.value) return
  busy.value = true
  await act(props.person, action)
  busy.value = false
}
</script>

<template>
  <button v-if="view" class="btn friend-btn" :class="view.primary ? 'primary' : 'quiet'" type="button" :aria-label="view.label" :aria-busy="busy" @click="run(view.action)">
    <AppIcon :name="view.icon" />{{ view.text }}
  </button>
  <p v-else class="closed-note">Not accepting requests</p>
</template>
