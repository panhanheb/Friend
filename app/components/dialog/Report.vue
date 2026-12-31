<script setup lang="ts">
const props = defineProps<{ modal: Extract<Modal, { type: 'report' }> }>()
const api = useApi()
const { closeModal, toast } = useUi()
const reason = ref('')
const problem = ref('')
const busy = ref(false)
async function submit() {
  busy.value = true
  try {
    await api('reports', { method: 'POST', body: { kind: props.modal.kind, target: props.modal.target, reason: reason.value } })
    closeModal()
    toast('Report sent')
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
</script>

<template>
  <form class="dlg" @submit.prevent="submit">
    <h2 id="dialog-title">Report {{ modal.name }}</h2>
    <p>They won’t be told that you reported this.</p>
    <fieldset>
      <legend>What’s wrong?</legend>
      <label v-for="r in REPORT_REASONS" :key="r" class="radio"><input v-model="reason" type="radio" name="reason" :value="r" required>{{ r }}</label>
    </fieldset>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <div class="dlg-actions">
      <button class="btn quiet" type="button" @click="closeModal">Cancel</button>
      <button class="btn primary" type="submit" :disabled="busy">Send report</button>
    </div>
  </form>
</template>
