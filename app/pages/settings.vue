<script setup lang="ts">
useHead({ title: 'Settings' })
const heading = useTemplateRef('heading')
usePageFocus(heading)
const api = useApi()
const { me, loadMe, logOut } = usePally()
const { toast } = useUi()
const { data: blocked, refresh } = await useAsyncData('blocked', () => api<Mini[]>('me/blocked'))
const contact = (kind: ContactKind) => me.value?.contacts.find(c => c.kind === kind)?.value
const KINDS: { kind: ContactKind, label: string }[] = [{ kind: 'email', label: 'Email' }, { kind: 'phone', label: 'Phone' }]

const changing = ref<ContactKind | null>(null)
const form = reactive({ contact: '', password: '' })
const problem = ref('')
const busy = ref(false)
function change(kind: ContactKind | null) {
  changing.value = kind
  problem.value = ''
  Object.assign(form, { contact: '', password: '' })
}
async function start() {
  busy.value = true
  problem.value = ''
  try {
    await api('me/contact', { method: 'POST', body: { kind: changing.value, ...form } })
    await loadMe()
    toast(changing.value === 'email' ? 'Email updated' : 'Phone number updated')
    change(null)
  }
  catch (error) { problem.value = errorText(error) }
  busy.value = false
}
const passwords = reactive({ open: false, password: '', newPassword: '', problem: '' })
function togglePassword(open: boolean) { Object.assign(passwords, { open, password: '', newPassword: '', problem: '' }) }
async function changePassword() {
  if (busy.value) return
  busy.value = true
  passwords.problem = ''
  try {
    await api('me/password', { method: 'POST', body: { password: passwords.password, newPassword: passwords.newPassword } })
    toast('Password changed. Other devices are logged out.')
    togglePassword(false)
  }
  catch (error) { passwords.problem = errorText(error) }
  busy.value = false
}
async function logOutOthers() {
  try { await api('auth/logout-others', { method: 'POST' }); toast('Other devices are logged out') }
  catch (error) { toast(errorText(error)) }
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
        <form @submit.prevent="start">
          <ContactField :kind="changing" v-model:contact="form.contact" fixed />
          <label class="field">Your password<input v-model="form.password" name="password" type="password" autocomplete="current-password" maxlength="200" required><small>To confirm it’s you.</small></label>
          <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
          <button class="btn primary wide" type="submit" :disabled="busy">Save</button>
        </form>
      </div>
    </section>
    <section class="panel" data-section="security">
      <h2>Security</h2>
      <div class="setting">
        <div class="row-main"><strong>Password</strong><p>Changing it logs out your other devices.</p></div>
        <button class="btn quiet" type="button" :aria-label="passwords.open ? 'Cancel password change' : 'Change password'" @click="togglePassword(!passwords.open)">{{ passwords.open ? 'Cancel' : 'Change' }}</button>
      </div>
      <form v-if="passwords.open" class="sub" @submit.prevent="changePassword">
        <label class="field">Current password<input v-model="passwords.password" name="current-password" type="password" autocomplete="current-password" maxlength="200" required></label>
        <label class="field">New password<input v-model="passwords.newPassword" name="new-password" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><small>{{ PASSWORD_HINT }}</small></label>
        <p v-if="passwords.problem" class="problem" role="alert">{{ passwords.problem }}</p>
        <button class="btn primary wide" type="submit" :disabled="busy">Change password</button>
      </form>
      <div class="setting">
        <div class="row-main"><strong>Other devices</strong><p>Lost a phone, or used a shared computer? Log out everywhere but here.</p></div>
        <button class="btn quiet" type="button" aria-label="Log out other devices" @click="logOutOthers">Log out</button>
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
