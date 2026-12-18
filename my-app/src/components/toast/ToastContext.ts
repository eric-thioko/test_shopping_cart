import { createContext } from 'react'

export type ToastTone = 'info' | 'success' | 'error'

export interface Toast {
  id: number
  message: string
  tone: ToastTone
}

export interface ToastApi {
  notify: (message: string, options?: { tone?: ToastTone }) => void
}

export const ToastContext = createContext<ToastApi | null>(null)
