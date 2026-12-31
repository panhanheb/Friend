<script setup lang="ts">
const { modal, closeModal } = useUi()
const dialog = useTemplateRef('dialog')

// The native dialog traps focus, handles Escape, and returns focus to the opener.
watch(modal, (next, previous) => {
  const el = dialog.value
  if (!el) return
  if (!next) el.close()
  else if (!el.open) el.showModal()
  if (next && next.type !== previous?.type) {
    el.scrollTop = 0
    if (previous) el.querySelector<HTMLElement>('[autofocus], button')?.focus()
  }
}, { flush: 'post' })
</script>

<template>
  <dialog id="dialog" ref="dialog" aria-labelledby="dialog-title" @close="closeModal" @click.self="closeModal">
    <template v-if="modal">
      <button v-if="modal.type !== 'remove' && modal.type !== 'reset'" class="icon-btn dlg-close" type="button" aria-label="Close" @click="closeModal">
        <AppIcon name="close" />
      </button>
      <DialogProfile v-if="modal.type === 'profile'" :person="modal.person" />
      <DialogNotifications v-else-if="modal.type === 'notifications'" />
      <DialogMe v-else-if="modal.type === 'me'" />
      <DialogConfirm v-else :modal="modal" />
    </template>
  </dialog>
</template>
