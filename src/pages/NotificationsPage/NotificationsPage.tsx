import { useId } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Switch } from '@/components/ui/Switch/Switch'
import { TimeField } from '@/components/ui/TimeField/TimeField'
import { useNotifySettings, type NotifyType } from '@/data/people'
import { useModules } from '@/data/settings'
import { CANCEL_SOON_DAYS } from '@/lib/costs/contract'
import { BACKUP_MAX_AGE_HOURS } from '@/lib/backup'
import { BINS_EVENING_HOUR } from '@/lib/push/bins'
import { isTypeOn, morningParts, notifyLabels } from '@/lib/push/notifyTypes'
import { DevicesSection } from './DevicesSection'
import styles from './NotificationsPage.module.css'

// Garden, frost and the weekly summary come with their stages
const notifySwitches: { type: keyof typeof notifyLabels; note: string }[] = [
  { type: 'todos', note: 'Am Morgen, an die zuständige Person' },
  {
    type: 'bins',
    note: 'Rausstellen am Vorabend, zurückstellen am Abholtag, dazu wenn der Müllkalender ausläuft',
  },
  { type: 'recurring_tasks', note: 'Je nach Vorlauf der Aufgabe' },
  { type: 'deadlines', note: `Kündigungen in ${CANCEL_SOON_DAYS} Tagen` },
  { type: 'deliveries', note: 'Wenn heute ein Paket kommt' },
  { type: 'backup', note: `Wenn die letzte älter als ${BACKUP_MAX_AGE_HOURS} Stunden ist` },
]

export function NotificationsPage() {
  const binsNoteId = useId()
  const notify = useNotifySettings()
  const { enabled, isOn } = useModules()

  const toggle = (type: NotifyType, on: boolean) =>
    notify.setTypes(on ? [...notify.types, type] : notify.types.filter((other) => other !== type))

  return (
    <Page>
      <PageHeader title="Mitteilungen" />
      {notifySwitches
        .filter(({ type }) => isTypeOn(type, enabled))
        .map(({ type, note }) => (
          <Switch
            key={type}
            label={notifyLabels[type]}
            note={note}
            checked={notify.types.includes(type)}
            onChange={(on) => toggle(type, on)}
          />
        ))}
      <div className={styles.morning}>
        <TimeField
          label="Mitteilungen am Morgen"
          note={`${morningParts(enabled)} kommen um ${notify.time} Uhr.`}
          value={notify.time}
          onChange={notify.setTime}
        />
        {isOn('bins') && (
          <FieldNote id={binsNoteId} kind="hint">
            Mitteilungen zu den Tonnen kommen immer um {BINS_EVENING_HOUR} Uhr.
          </FieldNote>
        )}
      </div>
      <DevicesSection />
    </Page>
  )
}
