type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: any, query?: Record<string, any> }

/** Call the Pally server as the signed-in member. Goes to Log in if the session has ended. */
export function useApi() {
  const request = useRequestFetch() as unknown as (url: string, options?: Options) => Promise<unknown>
  const me = useState<Me | null | undefined>('me')
  const router = useRouter()
  return async <T>(url: string, options?: Options): Promise<T> => {
    try { return await request(`/api/${url}`, options) as T }
    catch (error) {
      if (import.meta.client && me.value && (error as { statusCode?: number }).statusCode === 401) {
        me.value = null
        await router.push({ path: '/login', query: { next: router.currentRoute.value.fullPath } })
      }
      throw error
    }
  }
}
