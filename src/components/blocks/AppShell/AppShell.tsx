import type { ReactNode } from 'react'
import { HeaderActions } from '@/components/shared/headerActions'
import { useFocusOnChange } from '@/components/shared/useFocusOnChange'
import { Companion } from '@/components/blocks/Companion/Companion'
import type { CompanionAnimal } from '@/components/blocks/Companion/Companion.variants'
import styles from './AppShell.module.css'

type AppShellProps = {
  tabBar: ReactNode
  sidebar: ReactNode
  actions: ReactNode
  leading?: ReactNode
  title?: string
  notice?: ReactNode
  page: string
  companion: CompanionAnimal
  children: ReactNode
}

// Two divs: a container query cannot style its own container
export function AppShell({
  tabBar,
  sidebar,
  actions,
  leading,
  title,
  notice,
  page,
  companion,
  children,
}: AppShellProps) {
  const main = useFocusOnChange(page)

  return (
    <>
      {/* Outside the container, or he would be positioned against it instead of the screen */}
      <div className={styles.hanger}>
        <div className={styles.swing}>
          <Companion companion={companion} pose="hang" />
        </div>
      </div>
      <div className={styles.shell}>
        <div className={styles.frame}>
          {leading && (
            <header className={styles.header}>
              <div className={styles.leading}>{leading}</div>
              {title && <p className={styles.title}>{title}</p>}
              <div className={styles.actions}>{actions}</div>
            </header>
          )}
          <main ref={main} className={styles.main} tabIndex={-1}>
            {notice && <div className={styles.notice}>{notice}</div>}
            <HeaderActions
              value={leading ? null : <div className={styles.pageActions}>{actions}</div>}
            >
              {children}
            </HeaderActions>
          </main>
          <div className={styles.tabBar}>{tabBar}</div>
          <div className={styles.sidebar}>{sidebar}</div>
        </div>
      </div>
    </>
  )
}
