/** All user-facing copy (zh-TW) lives here so the UI can be translated in one place. */
export const strings = {
  shopName: '精品商店',

  // Catalogue
  loading: '商品載入中…',
  loadError: '商品載入失敗，請稍後再試。',
  retry: '重試',
  addToCart: '加入購物車',
  addToCartLabel: (name: string) => `將 ${name} 加入購物車`,

  // Search
  searchLabel: '搜尋商品',
  searchPlaceholder: '輸入商品名稱，例如「無線」',
  resultCount: (count: number) => `顯示 ${count} 項商品`,
  noResults: (query: string) => `找不到符合「${query}」的商品`,
  clearSearch: '清除搜尋',

  // Cart
  cart: '購物車',
  cartButtonLabel: (count: number) => (count === 0 ? '購物車，目前是空的' : `購物車，${count} 件商品`),
  closeCart: '關閉購物車',
  emptyCart: '購物車是空的',
  continueShopping: '繼續購物',
  remove: '移除',
  removeLabel: (name: string) => `從購物車移除 ${name}`,
  quantityLabel: (name: string) => `${name} 的數量`,
  decreaseLabel: (name: string) => `減少 ${name} 的數量`,
  increaseLabel: (name: string) => `增加 ${name} 的數量`,
  totalItems: (count: number) => `共 ${count} 件商品`,
  total: '總計',

  // Checkout
  checkout: '結帳',
  checkoutTitle: '確認結帳',
  checkoutMessage: (count: number, total: string) => `共 ${count} 件商品，總計 ${total}。確定要送出訂單嗎？`,
  checkoutConfirm: '確認結帳',
  checkoutSuccess: '結帳成功！感謝您的購買。',
  checkoutError: '結帳失敗，請稍後再試。您的購物車內容已保留。',

  // Remove confirmation
  removeTitle: (name: string) => `移除「${name}」？`,
  removeMessage: '此商品將從購物車中移除。',

  // Shared
  confirm: '確認',
  cancel: '取消',
  processing: '處理中…',
  addedToCart: (name: string) => `已加入購物車：${name}`,
  dismissNotification: '關閉通知',
} as const
