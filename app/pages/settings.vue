<script setup lang="ts">
useHead({ title: 'Settings' })
const heading = useTemplateRef('heading')
usePageFocus(heading)
const api = useApi()
const { me, loadMe, forget } = usePally()
const { toast } = useUi()
const { data: blocked, refresh } = await useAsyncData('blocked', () => api<Mini[]>('me/blocked'))
const contact = (kind: ContactKind) => me.value?.contacts.find(c => c.kind === kind)?.value
const KINDS: { kind: ContactKind, label: string }[] = [{ kind: 'email', label: 'Email' }, { kind: 'phone', label: 'Phone' }]

const changing = ref<ContactKind | null>(null)
const form = reactive({ contact: '', password: '' })
const sent = ref<CodeSent | null>(null)
const problem = ref('')
const busy = ref(false)
function change(kind: ContactKind | null) {
  changing.value = kind
  sent.value = null
  problem.value = ''
  Object.assign(form, { contact: '', password: '' })
}
async function start() {
  busy.value = true
  problem.value = ''
  try { sent.value = await api<CodeSent>('me/contact', { method: 'POST', body: { kind: changing.value, ...form } }) }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
async function verify(code: string) {
  await api('auth/verify', { method: 'POST', body: { id: sent.value!.id, code } })
  await loadMe()
  toast(changing.value === 'email' ? 'Email updated' : 'Phone number updated')
  change(null)
}
async function setting(body: Partial<Pick<Me, 'requestPolicy' | 'defaultAudience'>>) {
  try { me.value = (await api<{ me: Me }>('me', { method: 'PATCH', body })).me; toast('Setting saved') }
  catch (error) { toast(errorText(error)) }
}
const policy = computed({ get: () => me.value?.requestPolicy ?? 'everyone', set: requestPolicy => setting({ requestPolicy }) })
const audience = computed({ get: () => me.value?.defaultAudience ?? 'friends', set: defaultAudience => setting({ defaultAudience }) })
async function unblock(p: Mini) {
  try { await api(`people/${p.id}/unblock`, { method: 'POST' }); await refresh(); toast(`${p.name} unblocked`) }
  catch (error) { toast(errorText(error)) }
}
async function logOut() {
  try { await api('auth/logout', { method: 'POST' }) }
  catch (error) { return toast(errorText(error)) }
  me.value = null
  await navigateTo('/welcome')
  forget()
}
</script>

<template>
  <div class="wrap page narrow">
    <h1 ref="heading" tabindex="-1">Settings</h1>
    <section class="panel">
      <h2>Account</h2>
      <p class="muted">Either one opens this account. Other members can’t see them.</p>
      <div v-for="k in KINDS" :key="k.kind" class="setting" :data-kind="k.kind">
        <div class="row-main"><strong>{{ k.label }}</strong><p>{{ contact(k.kind) ?? 'Not added' }}</p></div>
        <button class="btn quiet" type="button" :aria-label="`${contact(k.kind) ? 'Change' : 'Add'} ${k.label.toLowerCase()}`" @click="change(changing === k.kind ? null : k.kind)">{{ changing === k.kind ? 'Cancel' : contact(k.kind) ? 'Change' : 'Add' }}</button>
      </div>
      <div v-if="changing" :key="changing" class="sub">
        <CodeForm v-if="sent" :kind="changing" :contact="form.contact" :sent="sent" :submit="verify" @sent="sent = $event" @change="sent = null" />
        <form v-else @submit.prevent="start">
          <ContactField :kind="changing" v-model:contact="form.contact" fixed />
          <label class="field">Your password<input v-model="form.password" name="password" type="password" autocomplete="current-password" maxlength="200" required><small>To confirm it’s you.</small></label>
          <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
          <button class="btn primary wide" type="submit" :disabled="busy">Send code</button>
        </form>
      </div>
    </section>
    <section class="panel">
      <h2>Privacy</h2>
      <label class="field">Who can send you friend requests?
        <select v-model="policy" name="policy"><option v-for="p in REQUEST_POLICIES" :key="p" :value="p">{{ POLICY_INFO[p] }}</option></select>
      </label>
      <AudienceField v-model="audience" label="Audience for new posts" />
      <h3>Blocked members</h3>
      <ul v-if="blocked?.length">
        <li v-for="p in blocked" :key="p.id" class="setting"><PersonPhoto :person="p" class="avatar" /><strong class="row-main">{{ p.name }}</strong><button class="btn quiet" type="button" :aria-label="`Unblock ${p.name}`" @click="unblock(p)">Unblock</button></li>
      </ul>
      <p v-else class="muted">You haven’t blocked anyone.</p>
    </section>
    <button id="logout" class="btn quiet wide" type="button" @click="logOut">Log out</button>
  </div>
</template>
