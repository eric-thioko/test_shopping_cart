import { useEffect, useRef, type MouseEvent } from 'react'

/**
 * Drives a native <dialog> as a modal from React state.
 * The browser provides the focus trap, Esc handling, inert background and top-layer stacking.
 *
 * - `open` controls showModal() / close().
 * - `onClose` fires whenever the dialog closes (Esc, close(), backdrop click), so state stays in sync.
 * - `onBackdropClick` closes only when the click lands on the backdrop itself, never on content.
 */
export function useModalDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const handleClose = () => onCloseRef.current()
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [])

  function onBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    // The dialog element has no padding: a click whose target is the dialog itself hit the backdrop.
    if (event.target === event.currentTarget) event.currentTarget.close()
  }

  return { ref, onBackdropClick }
}
