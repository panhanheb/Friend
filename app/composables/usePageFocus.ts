/**
 * Move focus to the page heading after in-app navigation, so keyboard and screen reader
 * users start at the new page. The first page load keeps the browser's default focus.
 * Pass `items` to also recover focus when the focused row is removed from a list.
 */
export function usePageFocus(heading: Readonly<Ref<HTMLElement | null>>, items?: () => number) {
  const entered = useState('page-entered', () => false)
  const { focusDraft } = useUi()
  const focus = () => heading.value?.focus({ preventScroll: true })

  onMounted(() => {
    if (entered.value && !focusDraft.value) focus()
    entered.value = true
  })
  if (items) {
    watch(items, async () => {
      await nextTick()
      if (document.activeElement === document.body) focus()
    }, { flush: 'post' })
  }
}
