import type { Product } from '../types'
import { delay } from './delay'

const PRODUCTS: readonly Product[] = [
  { id: 1, name: '無線藍牙耳機', price: 2999, emoji: '🎧' },
  { id: 2, name: '智慧手錶', price: 8999, emoji: '⌚' },
  { id: 3, name: '便攜式充電器', price: 1299, emoji: '🔋' },
  { id: 4, name: '無線滑鼠', price: 899, emoji: '🖱️' },
  { id: 5, name: '機械鍵盤', price: 3999, emoji: '⌨️' },
  { id: 6, name: '網路攝影機', price: 2199, emoji: '📷' },
  { id: 7, name: 'USB隨身碟', price: 599, emoji: '💾' },
  { id: 8, name: '桌面擴音器', price: 1599, emoji: '🔊' },
]

const SIMULATED_LATENCY_MS = 1500

/** Mock catalogue endpoint. Swap the body for `fetch('/api/products', { signal })` when a backend exists. */
export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  await delay(SIMULATED_LATENCY_MS, signal)
  return PRODUCTS.map((product) => ({ ...product }))
}
