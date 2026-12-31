<script setup lang="ts">
useHead({ title: 'Log in' })
const api = useApi()
const route = useRoute()
const { me, loadMe } = usePally()
const form = reactive({ kind: 'email' as ContactKind, contact: '', password: '' })
const problem = ref('')
const busy = ref(false)
const heading = useTemplateRef('heading')
usePageFocus(heading)

async function submit() {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try {
    await api('auth/login', { method: 'POST', body: form })
    await loadMe()
    await navigateTo(me.value?.name ? safeNext(route.query.next) : '/setup')
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Log in</h1>
    <p v-if="route.query.next" class="lede">Log in to open that page.</p>
    <form @submit.prevent="submit">
      <ContactField v-model:kind="form.kind" v-model:contact="form.contact" legend="Log in with" />
      <label class="field">Password<input v-model="form.password" name="password" type="password" autocomplete="current-password" maxlength="200" required></label>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <button class="btn primary wide" type="submit" :disabled="busy">Log in</button>
      <p class="muted form-foot"><NuxtLink to="/forgot">Forgot password?</NuxtLink> · <NuxtLink to="/register">Create account</NuxtLink></p>
    </form>
  </div>
</template>
