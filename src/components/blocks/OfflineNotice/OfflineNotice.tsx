import { useAnnouncement } from '@/components/shared/useAnnouncement'
import { Companion } from '@/components/blocks/Companion/Companion'
import type { CompanionAnimal } from '@/components/blocks/Companion/Companion.variants'
import styles from './OfflineNotice.module.css'

type OfflineNoticeProps = {
  online: boolean
  // null: the device cannot tell
  waiting: number | null
  companion: CompanionAnimal
}

export function OfflineNotice({ online, waiting, companion }: OfflineNoticeProps) {
  const title = online ? 'Der Server antwortet nicht' : 'Keine Verbindung'
  useAnnouncement(title)

  return (
    <div className={styles.notice}>
      <div className={styles.companion}>
        <Companion companion={companion} pose="search" holding="lamp" />
      </div>
      <div className={styles.text}>
        <p className={styles.title}>{title}</p>
        <p className={styles.detail}>
          {waiting === null
            ? 'Ob Änderungen auf diesem Gerät warten, lässt sich gerade nicht prüfen.'
            : waiting === 0
              ? 'Was du änderst, wartet, bis der Server wieder da ist.'
              : `${waiting} ${waiting === 1 ? 'Änderung wartet' : 'Änderungen warten'}, bis der Server wieder da ist.`}
        </p>
      </div>
    </div>
  )
}
