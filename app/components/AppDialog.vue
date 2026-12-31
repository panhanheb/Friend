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
  <dialog id="dialog" ref="dialog" :class="modal?.type" aria-labelledby="dialog-title" @close="closeModal" @click.self="closeModal">
    <template v-if="modal">
      <button v-if="modal.type !== 'confirm'" class="icon-btn dlg-close" type="button" aria-label="Close" @click="closeModal">
        <AppIcon name="close" />
      </button>
      <DialogNotifications v-if="modal.type === 'notifications'" />
      <DialogReport v-else-if="modal.type === 'report'" :modal="modal" />
      <DialogEditPost v-else-if="modal.type === 'edit-post'" :modal="modal" />
      <DialogInsights v-else-if="modal.type === 'insights'" :post="modal.post" />
      <div v-else class="dlg">
        <h2 id="dialog-title">{{ modal.title }}</h2>
        <p>{{ modal.text }}</p>
        <div class="dlg-actions">
          <button class="btn quiet" type="button" autofocus @click="closeModal">Cancel</button>
          <button class="btn danger" type="button" @click="modal.run(); closeModal()">{{ modal.action }}</button>
        </div>
      </div>
    </template>
  </dialog>
</template>
