import { useEffect, useId, useRef } from 'react'
import { useModalDialog } from '../../hooks/useModalDialog'
import { strings } from '../../strings'
import { Button } from '../Button'
import type { ConfirmOptions } from './ConfirmContext'
import styles from './ConfirmDialog.module.css'

interface ConfirmDialogProps {
  options: ConfirmOptions | null
  isBusy: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ options, isBusy, onConfirm, onCancel }: ConfirmDialogProps) {
  const titleId = useId()
  const messageId = useId()
  const { ref, onBackdropClick } = useModalDialog(options !== null, onCancel)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  // Runs after useModalDialog's showModal(): safe default focus is Cancel for destructive actions.
  useEffect(() => {
    if (!options) return
    ;(options.destructive ? cancelRef : confirmRef).current?.focus()
  }, [options])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={options?.message ? messageId : undefined}
      onClick={isBusy ? undefined : onBackdropClick}
      // While busy, Esc must not close the dialog mid-request.
      onCancel={(event) => isBusy && event.preventDefault()}
    >
      {options && (
        <div className={styles.panel}>
          <h2 id={titleId} className={styles.title}>
            {options.title}
          </h2>
          {options.message && (
            <p id={messageId} className={styles.message}>
              {options.message}
            </p>
          )}
          <div className={styles.actions}>
            <Button variant="secondary" onClick={onCancel} disabled={isBusy} ref={cancelRef}>
              {strings.cancel}
            </Button>
            <Button
              variant={options.destructive ? 'danger' : 'primary'}
              onClick={onConfirm}
              disabled={isBusy}
              aria-busy={isBusy}
              ref={confirmRef}
            >
              {isBusy ? strings.processing : (options.confirmLabel ?? strings.confirm)}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  )
}
