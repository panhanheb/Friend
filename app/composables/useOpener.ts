import type { Person } from '~/utils/people'

/** Put a suggested question in the draft and open the conversation, ready to edit. */
export function useOpener() {
  const { drafts } = usePally()
  const { closeModal, focusDraft } = useUi()
  return async (p: Person, text: string) => {
    drafts.value[p.id] = text
    focusDraft.value = true
    closeModal()
    await navigateTo(`/messages/${p.id}`)
  }
}
