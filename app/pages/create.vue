<script setup lang="ts">
useHead({ title: 'Create post' })
const { me } = usePally()
const { toast } = useUi()
const { draft, choose, clear, publish } = usePostDraft()
const heading = useTemplateRef('heading')
const picker = useTemplateRef('picker')
usePageFocus(heading)
const audience = computed<Audience>({ get: () => draft.value.audience || me.value?.defaultAudience || 'friends', set: (a) => { draft.value.audience = a } })
const busy = computed(() => draft.value.progress !== null)

async function pick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) await choose(file)
  input.value = ''
}
async function submit() {
  const post = await publish(audience.value)
  if (!post) return
  toast('Post published')
  await navigateTo(`/posts/${post.id}`)
}
async function discard() {
  clear()
  await navigateTo('/')
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Create post</h1>
    <form @submit.prevent="submit">
      <input ref="picker" hidden type="file" name="picture" accept="image/*" @change="pick">
      <button v-if="!draft.url" class="drop" type="button" @click="picker?.click()"><AppIcon name="image" /><strong>Choose a picture</strong><span>JPEG, PNG, or WebP</span></button>
      <template v-else>
        <img class="preview-photo" :src="draft.url" alt="Preview of your picture" :width="draft.width" :height="draft.height">
        <button class="btn quiet" type="button" :disabled="busy" @click="picker?.click()">Replace photo</button>
      </template>
      <fieldset class="plain" :disabled="busy">
        <label class="field">Caption <span class="optional">Optional</span><textarea v-model="draft.caption" name="caption" rows="3" maxlength="1000" /></label>
        <label class="field">Image description <span class="optional">Optional</span><input v-model="draft.alt" name="alt" maxlength="500"><small>Describes the picture for people who can’t see it.</small></label>
        <AudienceField v-model="audience" />
      </fieldset>
      <p v-if="draft.error" class="problem" role="alert">{{ draft.error }}</p>
      <div v-if="busy" class="progress"><label for="upload">Uploading…</label><progress id="upload" :value="draft.progress ?? 0" max="1" /></div>
      <div class="dlg-actions">
        <button class="btn quiet" type="button" :disabled="busy" @click="discard">Discard</button>
        <button class="btn primary" type="submit" :disabled="busy || !draft.blob">{{ busy ? 'Publishing…' : draft.error && draft.blob ? 'Retry' : 'Publish' }}</button>
      </div>
    </form>
  </div>
</template>
