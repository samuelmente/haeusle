import { useId, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { Card } from '@/components/ui/Card/Card'
import { Icon } from '@/components/ui/Icon/Icon'
import { NoticeDot } from '@/components/ui/NoticeDot/NoticeDot'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { type Person, PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import type { NavItem } from '@/components/blocks/TabBar/TabBar'
import styles from './Sidebar.module.css'

export type NavGroup = {
  // Without a title the group stands apart at the end, like the settings
  title?: string
  items: readonly NavItem[]
}

type SidebarProps = {
  groups: readonly NavGroup[]
  footer: ReactNode
  person: Person
  householdSize: number
}

export function Sidebar({ groups, footer, person, householdSize }: SidebarProps) {
  const id = useId()

  return (
    <Card>
      <nav className={styles.sidebar} aria-label="Hauptnavigation">
        <p className={styles.brand}>
          <img className={styles.logo} src="/icon.svg" alt="" />
          Häusle
        </p>
        {groups.map((group, index) => {
          const titleId = `${id}-${index}`
          return (
            <div key={group.title ?? index} className={styles.group}>
              {group.title && (
                <p id={titleId} className={styles.title}>
                  {group.title}
                </p>
              )}
              <ul
                role="list"
                className={styles.items}
                aria-labelledby={group.title ? titleId : undefined}
              >
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === '/'} className={styles.item}>
                      <Icon name={item.icon} />
                      <span className={styles.label}>{item.label}</span>
                      {item.count !== undefined && item.count > 0 && (
                        <span className={styles.count}>
                          <RollingNumber value={item.count} />
                        </span>
                      )}
                      {item.notice && <NoticeDot label={item.notice} size="s" placement="inline" />}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>
      <div className={styles.footer}>
        {footer}
        <Link to="/settings" className={styles.person}>
          {/* The name stands next to it, the avatar would read it twice */}
          <span aria-hidden="true">
            <PersonAvatar person={person} size="large" />
          </span>
          <span className={styles.personText}>
            <span className={styles.name}>{person.name}</span>
            <span className={styles.household}>
              Haushalt mit {householdSize} {householdSize === 1 ? 'Person' : 'Personen'}
            </span>
          </span>
        </Link>
      </div>
    </Card>
  )
}
