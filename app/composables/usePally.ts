import type { City, Person } from '~/utils/people'
import type { Interest } from '~/utils/icons'

export type LinkKind = 'friend' | 'sent' | 'incoming'
export interface Message { from: 'me' | 'them', text: string, at: number }
export interface Chat { unread: number, messages: Message[] }
export interface PallyState {
  me: { name: string, city: City, interests: Interest[] }
  saved: string[]
  links: Record<string, LinkKind | undefined>
  chats: Record<string, Chat | undefined>
}

const STORE = 'pally-demo-v1'
const LINK_KINDS: unknown[] = ['friend', 'sent', 'incoming']

function sampleState(): PallyState {
  const ago = (minutes: number) => Date.now() - minutes * 60_000
  return {
    me: { name: 'Alex', city: 'Phnom Penh', interests: ['Coffee', 'Photography', 'Hiking'] },
    saved: [],
    links: { dara: 'friend', sophea: 'friend', kosal: 'friend', malin: 'incoming', piseth: 'incoming', channary: 'sent' },
    chats: {
      dara: {
        unread: 1,
        messages: [
          { from: 'me', text: 'Which trail would you recommend for a first hike?', at: ago(190) },
          { from: 'them', text: 'Start with Phnom Kulen. It’s shady, and there’s a waterfall at the end.', at: ago(174) },
          { from: 'them', text: 'I’m going again on Sunday if you want company!', at: ago(42) },
        ],
      },
      sophea: {
        unread: 0,
        messages: [
          { from: 'them', text: 'Movie night is at my place this week. Any requests?', at: ago(1620) },
          { from: 'me', text: 'Something funny, please. I’ll bring the snacks.', at: ago(1590) },
        ],
      },
    },
  }
}

/** Rebuild stored data field by field, so an old or damaged entry can't break the app. */
function cleanState(raw: any): PallyState | null {
  if (!raw || typeof raw !== 'object' || !raw.me) return null
  const state: PallyState = { me: sampleState().me, saved: [], links: {}, chats: {} }
  if (typeof raw.me.name === 'string' && raw.me.name.trim()) state.me.name = raw.me.name.trim().slice(0, 40)
  if (CITIES.includes(raw.me.city)) state.me.city = raw.me.city
  if (Array.isArray(raw.me.interests)) state.me.interests = INTERESTS.filter(i => raw.me.interests.includes(i))
  if (Array.isArray(raw.saved)) state.saved = [...new Set<string>(raw.saved)].filter(findPerson)
  for (const { id } of PEOPLE) {
    const link = raw.links?.[id]
    if (LINK_KINDS.includes(link)) state.links[id] = link
    const chat = raw.chats?.[id]
    if (!Array.isArray(chat?.messages)) continue
    const messages: Message[] = chat.messages
      .filter((m: any) => typeof m?.text === 'string' && Number.isFinite(m.at))
      .map((m: any) => ({ from: m.from === 'me' ? 'me' : 'them', text: m.text, at: m.at }))
    if (messages.length) state.chats[id] = { unread: Math.max(0, Math.floor(Number(chat.unread)) || 0), messages }
  }
  return state
}

/** The demo's data. It lives in this browser's local storage and is never sent anywhere. */
export function usePally() {
  const state = useState<PallyState>('pally', sampleState)
  /** False on the server and until local storage has been read. */
  const ready = useState('pally-ready', () => false)
  const drafts = useState<Record<string, string>>('pally-drafts', () => ({}))
  const { toast } = useUi()

  function load() {
    let stored: PallyState | null = null
    try { stored = cleanState(JSON.parse(localStorage.getItem(STORE) ?? 'null')) }
    catch { /* blocked or damaged storage: use the sample data */ }
    state.value = stored ?? sampleState()
    ready.value = true
  }
  /** Save, then confirm with a message. Says so if the browser refuses to store anything. */
  function save(message?: string) {
    try {
      localStorage.setItem(STORE, JSON.stringify(state.value))
      if (message) toast(message)
    }
    catch { toast('Your browser is blocking storage, so changes will be lost on reload.') }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === STORE || event.key === null) load()
  }

  const linked = (kind: LinkKind) => PEOPLE.filter(p => state.value.links[p.id] === kind)
  const sharedInterests = (p: Person) => p.interests.filter(i => state.value.me.interests.includes(i))
  const isSaved = (id: string) => state.value.saved.includes(id)
  const incoming = computed(() => linked('incoming'))
  const unreadPeople = computed(() => PEOPLE.filter(p => state.value.chats[p.id]?.unread))
  const unreadTotal = computed(() => unreadPeople.value.reduce((sum, p) => sum + state.value.chats[p.id]!.unread, 0))

  function setLink(p: Person, kind: LinkKind | null, message: string) {
    if (kind) state.value.links[p.id] = kind
    else delete state.value.links[p.id]
    save(message)
  }

  return {
    state, ready, drafts, load, onStorage,
    linked, sharedInterests, isSaved, incoming, unreadPeople, unreadTotal,
    addFriend: (p: Person) => setLink(p, 'sent', `Request sent to ${p.name}`),
    cancelRequest: (p: Person) => setLink(p, null, `Request to ${p.name} cancelled`),
    acceptRequest: (p: Person) => setLink(p, 'friend', `You and ${p.name} are now friends`),
    declineRequest: (p: Person) => setLink(p, null, `Request from ${p.name} declined`),
    removeFriend: (p: Person) => setLink(p, null, `${p.name} removed from friends`),
    toggleSaved(p: Person) {
      const on = isSaved(p.id)
      state.value.saved = on ? state.value.saved.filter(id => id !== p.id) : [p.id, ...state.value.saved]
      save(on ? `${p.name} removed from Saved` : `${p.name} saved`)
    },
    markRead(id: string) {
      const chat = state.value.chats[id]
      if (!chat?.unread) return
      chat.unread = 0
      save()
    },
    sendMessage(id: string, text: string) {
      const chat = state.value.chats[id] ?? { unread: 0, messages: [] }
      state.value.chats[id] = { ...chat, messages: [...chat.messages, { from: 'me', text, at: Date.now() }] }
      delete drafts.value[id]
      save()
    },
    updateMe(me: PallyState['me']) {
      state.value.me = me
      save('Profile saved')
    },
    reset() {
      state.value = sampleState()
      drafts.value = {}
      save('Demo reset')
    },
  }
}
