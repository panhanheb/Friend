export type Modal =
  | { type: 'notifications' }
  | { type: 'confirm', title: string, text: string, action: string, run: () => unknown }
  | { type: 'report', kind: 'person' | 'post' | 'comment', target: string, name: string }
  | { type: 'edit-post', post: Post, done: (post: Post) => void }
  | { type: 'insights', post: Post }

let toastTimer: ReturnType<typeof setTimeout> | undefined

/** Dialogs, toast messages, and where keyboard focus goes after navigation. */
export function useUi() {
  const modal = useState<Modal | null>('ui-modal', () => null)
  const toastText = useState('ui-toast', () => '')
  const toastShown = useState('ui-toast-shown', () => false)
  const focusDraft = useState('ui-focus-draft', () => false)

  function toast(text: string) {
    toastText.value = text
    toastShown.value = true
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastShown.value = false }, 3200)
  }
  return {
    modal, toastText, toastShown, focusDraft, toast,
    openModal: (next: Modal) => { modal.value = next },
    closeModal: () => { modal.value = null },
  }
}
