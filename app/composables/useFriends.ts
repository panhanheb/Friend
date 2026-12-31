/** Everyone you're connected to, including requests in both directions. */
export async function useFriends() {
  const api = useApi()
  const { remember, known } = usePally()
  const { data: ids, error, refresh } = await useAsyncData('friends', async () => remember(await api<Person[]>('friends')))
  const linked = (kind: LinkKind) => known(ids.value).filter(p => p.link === kind)
  return { ids, error, refresh, linked }
}
