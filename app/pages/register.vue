<script setup lang="ts">
useHead({ title: 'Create account' })
const api = useApi()
const { loadMe } = usePally()
const form = reactive({ kind: 'email' as ContactKind, contact: '', password: '' })
const sent = ref<CodeSent | null>(null)
const problem = ref('')
const busy = ref(false)
const heading = useTemplateRef('heading')
usePageFocus(heading)

async function start() {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try { sent.value = await api<CodeSent>('auth/register', { method: 'POST', body: form }) }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
async function verify(code: string) {
  await api('auth/verify', { method: 'POST', body: { id: sent.value!.id, code } })
  await loadMe()
  await navigateTo('/setup')
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">{{ sent ? 'Check your messages' : 'Create account' }}</h1>
    <CodeForm v-if="sent" :kind="form.kind" :contact="form.contact" :sent="sent" :submit="verify" @sent="sent = $event" @change="sent = null">
      <template #after><p class="muted">No code? You may already have an account. <NuxtLink to="/login">Log in</NuxtLink></p></template>
    </CodeForm>
    <form v-else @submit.prevent="start">
      <p class="lede">You only need one contact. You can add the other later.</p>
      <ContactField v-model:kind="form.kind" v-model:contact="form.contact" />
      <label class="field">Password<input v-model="form.password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><small>At least 8 characters.</small></label>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <button class="btn primary wide" type="submit" :disabled="busy">Send code</button>
      <p class="muted form-foot">Already a member? <NuxtLink to="/login">Log in</NuxtLink></p>
    </form>
  </div>
</template>
