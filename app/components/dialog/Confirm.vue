<script setup lang="ts">
import type { Modal } from '~/composables/useUi'

const props = defineProps<{ modal: Extract<Modal, { type: 'remove' | 'reset' }> }>()
const { removeFriend, reset } = usePally()
const { resetFilters } = useDiscover()
const { closeModal } = useUi()

const copy = computed(() => props.modal.type === 'remove'
  ? { title: `Remove ${props.modal.person.name}?`, text: 'They’ll leave your friends list. Your conversation stays in Messages.', action: 'Remove friend' }
  : { title: 'Reset the demo?', text: 'This clears your profile, requests, saved people, and messages, then restores the sample data.', action: 'Reset demo' })

async function confirm() {
  const { modal } = props
  closeModal()
  if (modal.type === 'remove') return removeFriend(modal.person)
  resetFilters()
  reset()
  await navigateTo('/')
}
</script>

<template>
  <div class="dlg">
    <h2 id="dialog-title">{{ copy.title }}</h2>
    <p>{{ copy.text }}</p>
    <div class="dlg-actions">
      <button class="btn quiet" type="button" autofocus @click="closeModal">Cancel</button>
      <button class="btn danger" type="button" @click="confirm">{{ copy.action }}</button>
    </div>
  </div>
</template>
