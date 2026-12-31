<script setup lang="ts">
useHead({ title: 'Create account' })
const api = useApi()
const { loadMe } = usePally()
const form = reactive({ kind: 'email' as ContactKind, contact: '', password: '' })
const problem = ref('')
const busy = ref(false)
const heading = useTemplateRef('heading')
usePageFocus(heading)

async function start() {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try {
    await api('auth/register', { method: 'POST', body: form })
    await loadMe()
    await navigateTo('/setup')
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Create account</h1>
    <form @submit.prevent="start">
      <p class="lede">You only need one contact. You can add the other later.</p>
      <ContactField v-model:kind="form.kind" v-model:contact="form.contact" />
      <label class="field">Password<input v-model="form.password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><small>At least 8 characters.</small></label>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <button class="btn primary wide" type="submit" :disabled="busy">Create account</button>
      <p class="muted form-foot">Already a member? <NuxtLink to="/login">Log in</NuxtLink></p>
    </form>
  </div>
</template>
