import type { ReactNode } from 'react'
import { Link, matchPath, useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon/Icon'
import { NoticeDot } from '@/components/ui/NoticeDot/NoticeDot'
import type { IconName } from '@/components/ui/Icon/Icon.variants'
import styles from './TabBar.module.css'

export type NavItem = {
  to: string
  label: string
  icon: IconName
  count?: number
  // Something waits behind this item, like an update in the settings
  notice?: string
  // Areas reached through this item, like the bins through Mehr
  activeOn?: readonly string[]
}

type TabBarProps = {
  items: readonly NavItem[]
  action: ReactNode
}

export function TabBar({ items, action }: TabBarProps) {
  const { pathname } = useLocation()
  const middle = Math.ceil(items.length / 2)
  const left = items.slice(0, middle)
  const right = items.slice(middle)
  const link = (item: NavItem) => {
    const active = [item.to, ...(item.activeOn ?? [])].some(
      // Without end, the overview at / would be active on every page
      (path) => matchPath({ path, end: path === '/' }, pathname) !== null,
    )
    return (
      <Link
        key={item.to}
        to={item.to}
        className={styles.item}
        aria-current={active ? 'page' : undefined}
      >
        <span className={styles.icon}>
          <Icon name={item.icon} />
          {item.notice && <NoticeDot label={item.notice} size="s" placement="corner" />}
        </span>
        <span className={styles.label}>{item.label}</span>
      </Link>
    )
  }

  return (
    <nav className={styles.bar} aria-label="Hauptnavigation">
      {left.map(link)}
      <div className={styles.action}>{action}</div>
      {right.map(link)}
      {/* Keeps the plus in the middle with an odd number of items */}
      {right.length < left.length && <span aria-hidden="true" />}
    </nav>
  )
}
