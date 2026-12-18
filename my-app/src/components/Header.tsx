import type { ReactNode } from 'react'
import styles from './Header.module.css'

export function Header({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <h1 className={styles.title}>{title}</h1>
        {actions}
      </div>
    </header>
  )
}
