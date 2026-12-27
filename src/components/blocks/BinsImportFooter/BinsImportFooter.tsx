import { Button } from '@/components/ui/Button/Button'
import styles from './BinsImportFooter.module.css'

type BinsImportFooterProps = {
  coverage: string
}

export function BinsImportFooter({ coverage }: BinsImportFooterProps) {
  return (
    <footer className={styles.footer}>
      <p className={styles.coverage}>{coverage}</p>
      <Button to="/bins/import" size="small">
        Kalender importieren
      </Button>
    </footer>
  )
}
