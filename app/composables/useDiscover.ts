import type { City, Person } from '~/utils/people'
import type { Interest } from '~/utils/icons'

export type Sort = 'recommended' | 'shared' | 'online' | 'name'
const blank = () => ({ q: '', city: '' as City | '', interests: [] as Interest[], online: false, sort: 'recommended' as Sort })

/** Search, filters, and sorting. Kept while you move between pages. */
export function useDiscover() {
  const filters = useState('discover-filters', blank)
  const { state, sharedInterests } = usePally()

  const results = computed(() => {
    const { q, city, online, interests, sort } = filters.value
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    const shared = (p: Person) => sharedInterests(p).length
    const score = (p: Person) => shared(p) * 3 + (p.city === state.value.me.city ? 2 : 0) + Number(p.online)
    const rank: Record<Sort, (p: Person) => number> = { recommended: score, shared, online: p => Number(p.online), name: () => 0 }
    return PEOPLE.filter((p) => {
      const text = [p.name, p.city, ...p.interests].join(' ').toLowerCase()
      return words.every(w => text.includes(w))
        && (!city || p.city === city)
        && (!online || p.online)
        && (!interests.length || interests.some(i => p.interests.includes(i)))
    }).sort((a, b) => rank[sort](b) - rank[sort](a) || a.name.localeCompare(b.name, 'en'))
  })
  const active = computed(() => {
    const { q, city, online, interests } = filters.value
    return Boolean(q.trim() || city || online || interests.length)
  })
  return {
    filters, results, active,
    clearFilters: () => { filters.value = { ...blank(), sort: filters.value.sort } },
    resetFilters: () => { filters.value = blank() },
  }
}
