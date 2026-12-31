<script setup lang="ts">
import type { ControlIcon } from '~/utils/icons'
import type { Person } from '~/utils/people'

const props = defineProps<{ person: Person, removable?: boolean }>()
const { state, addFriend, cancelRequest, acceptRequest } = usePally()
const { openModal } = useUi()

interface View { text: string, label: string, icon: ControlIcon, primary?: boolean, run: () => void }
// One button whose content changes, so it keeps focus when the friendship status does.
const view = computed<View>(() => {
  const p = props.person
  switch (state.value.links[p.id]) {
    case 'friend': return props.removable
      ? { text: 'Remove friend', label: `Remove friend: ${p.name}`, icon: 'users', run: () => openModal({ type: 'remove', person: p }) }
      : { text: 'Friends', label: `Friends with ${p.name}, view profile`, icon: 'check', run: () => openModal({ type: 'profile', person: p }) }
    case 'sent': return { text: 'Requested', label: `Requested. Cancel request to ${p.name}`, icon: 'clock', run: () => cancelRequest(p) }
    case 'incoming': return { text: 'Accept', label: `Accept request from ${p.name}`, icon: 'check', primary: true, run: () => acceptRequest(p) }
    default: return { text: 'Add friend', label: `Add friend: ${p.name}`, icon: 'plus', primary: true, run: () => addFriend(p) }
  }
})
</script>

<template>
  <button class="btn friend-btn" :class="view.primary ? 'primary' : 'quiet'" type="button" :aria-label="view.label" @click="view.run()">
    <AppIcon :name="view.icon" />{{ view.text }}
  </button>
</template>
