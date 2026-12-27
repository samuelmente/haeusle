import { useId, useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Icon } from '@/components/ui/Icon/Icon'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { useBackupReport } from '@/data/backup'
import { useServerReachable } from '@/data/connection'
import { useJobsSeen } from '@/data/settings'
import { useMinute } from '@/hooks/useMinute'
import { backupStatus } from '@/lib/backup'
import { diagnosisText, jobsStatus } from '@/lib/diagnosis'
import styles from './DataPage.module.css'
import { useHouseExport } from './useHouseExport'

type CopyOutcome = 'copied' | 'failed'

export function DataPage() {
  const report = useBackupReport()
  const jobs = useJobsSeen()
  const reachable = useServerReachable()
  const minute = useMinute()
  const now = new Date(minute)
  const status = backupStatus(report, now, reachable)
  const houseExport = useHouseExport()
  const problemId = useId()
  const [copy, setCopy] = useState<CopyOutcome | null>(null)
  const diagnosis = diagnosisText({ version: __APP_VERSION__, report, jobs })

  const copyDiagnosis = () => {
    const report = (outcome: CopyOutcome) => {
      setCopy(outcome)
      document.ariaNotify(outcome === 'copied' ? 'Kopiert' : 'Nicht kopiert')
    }
    navigator.clipboard.writeText(diagnosis).then(
      () => report('copied'),
      () => report('failed'),
    )
  }

  return (
    <Page>
      <PageHeader title="Daten" />
      <Card tone={status.stale ? 'active' : 'done'} edge="flat">
        <p className={styles.backup}>
          <Icon name={status.stale ? 'shield-warning' : 'shield-check'} size="l" />
          <span className={styles.title}>{status.title}</span>
          {status.detail !== null && <span className={styles.detail}>{status.detail}</span>}
        </p>
      </Card>
      <div className={styles.diagnosis}>
        <ListRow
          start={null}
          density="compact"
          title={`Häusle ${__APP_VERSION__}`}
          to={null}
          details={[jobsStatus({ jobs, now, appVersion: __APP_VERSION__, reachable })]}
          overflow="wrap"
          end={
            <Button variant="ghost" size="small" onClick={copyDiagnosis}>
              {copy === null
                ? 'Für ein Issue kopieren'
                : copy === 'copied'
                  ? 'Kopiert'
                  : 'Nicht kopiert'}
            </Button>
          }
        />
        {copy !== null && (
          <>
            <p className={styles.note}>
              {copy === 'copied'
                ? 'Für ein Issue kopiert, ohne Namen und Adressen:'
                : 'Zum Kopieren von Hand, ohne Namen und Adressen:'}
            </p>
            <pre className={styles.copied}>{diagnosis}</pre>
          </>
        )}
      </div>
      <LinkCard
        onClick={() => void houseExport.start()}
        icon="download-simple"
        title={
          houseExport.fileName === null
            ? 'Hausdaten exportieren'
            : `${houseExport.fileName} ist fertig`
        }
        detail="Was du sehen kannst, als JSON. Kein Backup."
        variant="tile"
      />
      <FieldNote id={problemId} kind="error">
        {houseExport.problem}
      </FieldNote>
    </Page>
  )
}
