import { createContext } from 'react'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  /** Destructive actions get a danger-styled button and initial focus on Cancel. */
  destructive?: boolean
  /**
   * Optional async work to run when the user confirms. The dialog stays open with a busy,
   * disabled Confirm button until it settles, which prevents double submits.
   * If it throws, `confirm()` rejects with that error.
   */
  action?: () => Promise<void>
}

/** Resolves `true` when confirmed (and `action` succeeded), `false` when cancelled. */
export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<ConfirmFn | null>(null)
