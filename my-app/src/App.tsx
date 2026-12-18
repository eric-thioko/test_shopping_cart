import styles from './App.module.css'
import { Header } from './components/Header'
import { CartButton } from './features/cart/CartButton'
import { CartDrawer } from './features/cart/CartDrawer'
import { Catalog } from './features/catalog/Catalog'
import { strings } from './strings'

export default function App() {
  return (
    <>
      <Header title={strings.shopName} actions={<CartButton />} />
      <main className={styles.main}>
        <Catalog />
      </main>
      <CartDrawer />
    </>
  )
}
