const NOTHING_NEW: Overview = { requests: 0, unread: 0, notices: 0 }
const DONE: Record<Exclude<PersonAction, 'unblock'>, (name: string) => string> = {
  request: name => `Request sent to ${name}`,
  cancel: name => `Request to ${name} cancelled`,
  accept: name => `You and ${name} are now friends`,
  decline: name => `Request from ${name} declined`,
  remove: name => `${name} removed from friends`,
  save: name => `${name} saved`,
  unsave: name => `${name} removed from Saved`,
  block: name => `${name} blocked`,
}

/** The signed-in member, everyone they've loaded, and the counts shown in the header. */
export function usePally() {
  const api = useApi()
  const { toast } = useUi()
  /** undefined: not asked yet. null: signed out. */
  const me = useState<Me | null | undefined>('me', () => undefined)
  // One shared copy of each person, so every button for them changes together.
  const people = useState<Record<string, Person>>('people', () => ({}))
  const overview = useState<Overview>('overview', () => ({ ...NOTHING_NEW }))
  const drafts = useState<Record<string, string>>('chat-drafts', () => ({}))

  function remember(list: Person[]) {
    for (const p of list) people.value[p.id] = p
    return list.map(p => p.id)
  }
  const known = (ids: string[] | null | undefined) => (ids ?? []).flatMap(id => people.value[id] ?? [])
  async function loadMe() { me.value = (await api<{ me: Me | null }>('me')).me }
  async function refresh() {
    if (!me.value?.name) return
    try { overview.value = await api<Overview>('overview') }
    catch { /* the next check will catch up */ }
  }
  async function act(p: Person, action: PersonAction) {
    try {
      const updated = await api<Person | null>(`people/${p.id}/${action}`, { method: 'POST' })
      if (updated) people.value[p.id] = updated
      else { const { [p.id]: _, ...rest } = people.value; people.value = rest }
      toast(action === 'unblock' ? `${p.name} unblocked` : DONE[action](p.name))
      refresh()
      return true
    }
    catch (error) {
      toast(errorText(error))
      return false
    }
  }
  /** Forget everything personal after logging out. */
  function forget() {
    me.value = null
    people.value = {}
    overview.value = { ...NOTHING_NEW }
    drafts.value = {}
    clearNuxtState(['post-draft', 'chat-failed', 'discover-filters'])
    clearNuxtData()
  }
  async function logOut() {
    try { await api('auth/logout', { method: 'POST' }) }
    catch (error) { return toast(errorText(error)) }
    me.value = null
    await navigateTo('/welcome')
    forget()
  }
  const sharedInterests = (p: Person) => p.interests.filter(i => me.value?.interests.includes(i))
  return { me, people, overview, drafts, remember, known, loadMe, refresh, act, logOut, sharedInterests }
}
