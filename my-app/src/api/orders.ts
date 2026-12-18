import type { CartLine } from '../types'
import { delay } from './delay'

export interface OrderReceipt {
  orderId: string
  total: number
}

const SIMULATED_LATENCY_MS = 2000

/** Mock checkout endpoint. Rejects on an empty order so callers must handle failure. */
export async function submitOrder(lines: readonly CartLine[]): Promise<OrderReceipt> {
  await delay(SIMULATED_LATENCY_MS)
  if (lines.length === 0) throw new Error('Cannot submit an empty order')

  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  return { orderId: crypto.randomUUID(), total }
}
