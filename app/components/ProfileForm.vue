<script setup lang="ts">
const props = defineProps<{ action: string }>()
const emit = defineEmits<{ saved: [] }>()
const api = useApi()
const { me } = usePally()
// Edit a copy, so Cancel leaves the saved profile alone.
const form = reactive({ name: me.value?.name ?? '', bio: me.value?.bio ?? '', city: me.value?.city ?? '', interests: [...me.value?.interests ?? []] })
const file = shallowRef<File | null>(null)
const cropper = useTemplateRef('cropper')
const picker = useTemplateRef('picker')
const problem = ref('')
const busy = ref(false)

function pick(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files?.[0]) { file.value = input.files[0]; problem.value = '' }
  input.value = ''
}
async function submit() {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try {
    // Photo first: if it fails, the current one stays and nothing else changes.
    if (file.value && cropper.value) {
      const { me: updated } = await api<{ me: Me }>('me/photo', { method: 'PUT', body: await cropper.value.save() })
      if (me.value) me.value.photo = updated.photo
      file.value = null
    }
    const { me: updated } = await api<{ me: Me }>('me', { method: 'PATCH', body: form })
    me.value = updated
    emit('saved')
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
</script>

<template>
  <form @submit.prevent="submit">
    <AvatarCropper v-if="file" ref="cropper" :file="file" @problem="problem = $event; file = null" />
    <div class="photo-row">
      <PersonPhoto v-if="!file && me" :person="{ ...me, name: form.name || me.name }" class="avatar big" />
      <button class="btn quiet" type="button" @click="picker?.click()"><AppIcon name="image" />{{ file ? 'Choose another' : me?.photo ? 'Change photo' : 'Add a photo' }}</button>
      <button v-if="file" class="btn text" type="button" @click="file = null">Undo</button>
      <input ref="picker" hidden type="file" name="photo" accept="image/*" @change="pick">
    </div>
    <label class="field">Display name<input v-model="form.name" name="name" maxlength="40" pattern=".*\S.*" title="Enter a name" required autocomplete="nickname"></label>
    <label class="field">Bio <span class="optional">Optional</span><textarea v-model="form.bio" name="bio" rows="3" maxlength="300" /></label>
    <label class="field">City <span class="optional">Optional</span>
      <select v-model="form.city" name="city"><option value="">Not set</option><option v-for="c in CITIES" :key="c">{{ c }}</option></select>
    </label>
    <fieldset>
      <legend>Interests <span class="optional">Optional</span></legend>
      <div class="chips">
        <label v-for="i in INTERESTS" :key="i" class="chip"><input v-model="form.interests" type="checkbox" :value="i"><InterestIcon :name="i" />{{ i }}</label>
      </div>
    </fieldset>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <div class="dlg-actions">
      <slot />
      <button class="btn primary" type="submit" :disabled="busy">{{ busy ? 'Saving…' : props.action }}</button>
    </div>
  </form>
</template>
