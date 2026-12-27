import type { ReactNode } from 'react'
import type { PageAlign, PageWidth } from './Page.variants'
import styles from './Page.module.css'

type PageProps = {
  align?: PageAlign
  width?: PageWidth
  children: ReactNode
}

export function Page({ align = 'stretch', width = 'content', children }: PageProps) {
  return (
    <div className={styles.page} data-align={align} data-width={width}>
      {children}
    </div>
  )
}
