<script setup lang="ts">
const props = defineProps<{ modal: Extract<Modal, { type: 'edit-post' }> }>()
const api = useApi()
const { closeModal, toast } = useUi()
const form = reactive({ caption: props.modal.post.caption, alt: props.modal.post.alt, audience: props.modal.post.audience })
const problem = ref('')
const busy = ref(false)
async function submit() {
  busy.value = true
  try {
    props.modal.done(await api<Post>(`posts/${props.modal.post.id}`, { method: 'PATCH', body: form }))
    closeModal()
    toast('Post updated')
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
</script>

<template>
  <form class="dlg" @submit.prevent="submit">
    <h2 id="dialog-title">Edit post</h2>
    <label class="field">Caption<textarea v-model="form.caption" name="caption" rows="3" maxlength="1000" /></label>
    <label class="field">Image description<input v-model="form.alt" name="alt" maxlength="500"></label>
    <AudienceField v-model="form.audience" />
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <div class="dlg-actions">
      <button class="btn quiet" type="button" @click="closeModal">Cancel</button>
      <button class="btn primary" type="submit" :disabled="busy">Save changes</button>
    </div>
  </form>
</template>
