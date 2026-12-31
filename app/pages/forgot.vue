<script setup lang="ts">
useHead({ title: 'Reset password' })
const api = useApi()
const { toast } = useUi()
const form = reactive({ kind: 'email' as ContactKind, contact: '' })
const password = ref('')
const sent = ref<CodeSent | null>(null)
const problem = ref('')
const busy = ref(false)
const heading = useTemplateRef('heading')
usePageFocus(heading)

async function start() {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try { sent.value = await api<CodeSent>('auth/forgot', { method: 'POST', body: form }) }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
async function reset(code: string) {
  await api('auth/reset', { method: 'POST', body: { id: sent.value!.id, code, password: password.value } })
  toast('Password changed. Log in with the new one.')
  await navigateTo('/login')
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Reset password</h1>
    <CodeForm v-if="sent" :kind="form.kind" :contact="form.contact" :sent="sent" :submit="reset" action="Change password" @sent="sent = $event" @change="sent = null">
      <p class="muted">You’ll only get a code if this contact belongs to an account.</p>
      <template #after>
        <label class="field">New password<input v-model="password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><small>{{ PASSWORD_HINT }} You’ll be logged out everywhere, and a contact that was never confirmed with a code is removed.</small></label>
      </template>
    </CodeForm>
    <form v-else @submit.prevent="start">
      <p class="lede">We’ll send a code to an email or phone linked to your account.</p>
      <ContactField v-model:kind="form.kind" v-model:contact="form.contact" />
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <button class="btn primary wide" type="submit" :disabled="busy">Send code</button>
      <p class="muted form-foot"><NuxtLink to="/login">Back to Log in</NuxtLink></p>
    </form>
  </div>
</template>
