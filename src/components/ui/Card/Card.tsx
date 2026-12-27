import type { ReactNode } from 'react'
import type { CardEdge, CardPadding, CardTone } from './Card.variants'
import styles from './Card.module.css'

type CardProps = {
  padding?: CardPadding
  tone?: CardTone
  edge?: CardEdge
  children: ReactNode
}

export function Card({
  padding = 'regular',
  tone = 'plain',
  edge = 'raised',
  children,
}: CardProps) {
  return (
    <div className={styles.card} data-padding={padding} data-tone={tone} data-edge={edge}>
      {children}
    </div>
  )
}
