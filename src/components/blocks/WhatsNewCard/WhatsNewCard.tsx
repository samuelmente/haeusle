import { useId } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import type { ChangeGroup } from '@/lib/changelog'
import styles from '@/styles/release.module.css'

type WhatsNewCardProps = {
  title: string
  detail: string
  groups: readonly ChangeGroup[]
  onDone: () => void
}

export function WhatsNewCard({ title, detail, groups, onDone }: WhatsNewCardProps) {
  const titleId = useId()

  return (
    <Card>
      <section className={styles.card} aria-labelledby={titleId}>
        <header className={styles.group}>
          <span className={styles.badge}>Neu</span>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.detail}>{detail}</p>
        </header>
        {groups.map((group) => (
          <div key={group.title} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.title}</h3>
            <ul className={styles.items}>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
        <Button variant="primary" size="large" onClick={onDone}>
          Verstanden
        </Button>
      </section>
    </Card>
  )
}
