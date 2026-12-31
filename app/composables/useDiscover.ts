const PAGE = 24
const blank = () => ({ q: '', city: '' as City | '', interests: [] as Interest[], online: false, sort: 'recommended' as Sort })

/** Shared with the search box in the header. */
export const useDiscoverFilters = () => useState('discover-filters', blank)

/** Search, filters, and sorting. Kept while you move between pages. */
export async function useDiscover() {
  const api = useApi()
  const { remember, known } = usePally()
  const filters = useDiscoverFilters()
  const size = ref(PAGE)
  const typed = ref(filters.value.q) // follows the search box after a short pause
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(() => filters.value.q, (q) => { clearTimeout(timer); timer = setTimeout(() => { typed.value = q }, 250) })
  onScopeDispose(() => clearTimeout(timer))

  const query = computed(() => ({
    q: typed.value, city: filters.value.city, interests: filters.value.interests.join(','),
    online: filters.value.online ? '1' : '', sort: filters.value.sort,
  }))
  watch(query, () => { size.value = PAGE }, { flush: 'sync' })
  const { data, error, refresh } = await useAsyncData('discover', async () => {
    const found = await api<{ total: number, people: Person[] }>('people', { query: { ...query.value, limit: size.value } })
    return { total: found.total, ids: remember(found.people) }
  }, { watch: [query, size] })

  return {
    filters, error, refresh,
    total: computed(() => data.value?.total ?? 0),
    results: computed(() => known(data.value?.ids)),
    active: computed(() => Boolean(filters.value.q.trim() || filters.value.city || filters.value.online || filters.value.interests.length)),
    more: () => { size.value += PAGE },
    clearFilters: () => { filters.value = Object.assign(blank(), { sort: filters.value.sort }); typed.value = '' },
  }
}
