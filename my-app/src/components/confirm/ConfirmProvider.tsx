import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from './ConfirmContext'
import { ConfirmDialog } from './ConfirmDialog'

interface Pending {
  resolve: (confirmed: boolean) => void
  reject: (error: unknown) => void
}

/** Hosts a single confirm dialog for the whole app and exposes it as a promise via `useConfirm`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const pending = useRef<Pending | null>(null)

  const confirm = useCallback<ConfirmFn>(
    (next) =>
      new Promise<boolean>((resolve, reject) => {
        pending.current?.resolve(false) // a newer request supersedes an unanswered one
        pending.current = { resolve, reject }
        setOptions(next)
      }),
    [],
  )

  const finish = useCallback((settle: (p: Pending) => void) => {
    const current = pending.current
    pending.current = null
    setOptions(null)
    if (current) settle(current)
  }, [])

  const handleCancel = useCallback(() => {
    if (isBusy) return
    finish((p) => p.resolve(false))
  }, [finish, isBusy])

  const handleConfirm = useCallback(async () => {
    if (isBusy || !options) return
    if (!options.action) {
      finish((p) => p.resolve(true))
      return
    }
    setIsBusy(true)
    try {
      await options.action()
      finish((p) => p.resolve(true))
    } catch (error) {
      finish((p) => p.reject(error))
    } finally {
      setIsBusy(false)
    }
  }, [finish, isBusy, options])

  return (
    <ConfirmContext value={confirm}>
      {children}
      <ConfirmDialog options={options} isBusy={isBusy} onConfirm={handleConfirm} onCancel={handleCancel} />
    </ConfirmContext>
  )
}
