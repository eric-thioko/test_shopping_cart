import { strings } from '../../strings'
import type { Toast } from './ToastContext'
import styles from './Toaster.module.css'

interface ToasterProps {
  toasts: readonly Toast[]
  onDismiss: (id: number) => void
}

const ICONS: Record<Toast['tone'], string> = { info: 'ℹ️', success: '✅', error: '⚠️' }

/** Presentational toast stack. The region always exists so screen readers pick up new messages. */
export function Toaster({ toasts, onDismiss }: ToasterProps) {
  return (
    <div className={styles.region} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast} data-tone={toast.tone}>
          <span aria-hidden="true">{ICONS[toast.tone]}</span>
          <p className={styles.message}>{toast.message}</p>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => onDismiss(toast.id)}
            aria-label={strings.dismissNotification}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
