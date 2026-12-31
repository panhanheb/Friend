<script setup lang="ts">
/** Enter a one-time code, ask for another, or go back and fix the contact. */
const props = defineProps<{ kind: ContactKind, contact: string, sent: CodeSent, submit: (code: string) => Promise<unknown>, action?: string }>()
const emit = defineEmits<{ change: [], sent: [CodeSent] }>()
const api = useApi()
const code = ref('')
const problem = ref('')
const busy = ref(false)
const wait = ref(CODE_COOLDOWN)
const input = useTemplateRef('input')
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { input.value?.focus(); timer = setInterval(() => { if (wait.value) wait.value-- }, 1000) })
onBeforeUnmount(() => clearInterval(timer))

async function run(work: () => Promise<unknown>) {
  if (busy.value) return
  busy.value = true
  problem.value = ''
  try { await work() }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
const resend = () => run(async () => {
  emit('sent', await api<CodeSent>('auth/resend', { method: 'POST', body: { id: props.sent.id } }))
  code.value = ''
  wait.value = CODE_COOLDOWN
  input.value?.focus()
})
</script>

<template>
  <form @submit.prevent="run(() => submit(code))">
    <p class="lede">Enter the 6-digit code for <strong>{{ contact }}</strong>. It works for 10 minutes.</p>
    <p v-if="sent.demoCode" class="demo-note">Test mode: no message was sent. Your code is <strong id="demo-code">{{ sent.demoCode }}</strong>.</p>
    <slot />
    <label class="field">Code
      <input ref="input" v-model="code" name="code" class="code" inputmode="numeric" autocomplete="one-time-code" pattern="\s*(\d\s*){6}" maxlength="12" title="6 digits" required>
    </label>
    <slot name="after" />
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <button class="btn primary wide" type="submit" :disabled="busy">{{ action ?? 'Verify' }}</button>
    <div class="form-links">
      <button class="btn text" type="button" :disabled="busy || wait > 0" @click="resend">Resend code<template v-if="wait"> in {{ wait }}s</template></button>
      <button class="btn text" type="button" @click="emit('change')">Change {{ kind === 'email' ? 'email' : 'number' }}</button>
    </div>
  </form>
</template>
