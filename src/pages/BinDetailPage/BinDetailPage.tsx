import { useParams } from 'react-router'
import { BinColorChoice } from '@/components/blocks/BinColorChoice/BinColorChoice'
import { BinScene } from '@/components/blocks/BinScene/BinScene'
import { CostChoice } from '@/components/blocks/CostChoice/CostChoice'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { Button } from '@/components/ui/Button/Button'
import { DateField } from '@/components/ui/DateField/DateField'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { Icon } from '@/components/ui/Icon/Icon'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { TextField } from '@/components/ui/TextField/TextField'
import { binLimits, useBins, type BinChanges, type Emptying } from '@/data/bins'
import { useRecurringCosts } from '@/data/recurringCosts'
import { useModules } from '@/data/settings'
import { useCameFrom } from '@/hooks/useCameFrom'
import { useToday } from '@/hooks/useToday'
import { drawnBin } from '@/lib/bins/drawn'
import { binNameTaken, takenBinName } from '@/lib/bins/names'
import { dayLabel } from '@/lib/bins/month'
import { nextNote } from '@/lib/bins/next'
import { upcomingPickups } from '@/lib/bins/upcoming'
import { calendarDay } from '@/lib/calendarDay'
import { wholeNumber } from '@/lib/wholeNumber'
import styles from './BinDetailPage.module.css'

const emptyingOptions = [
  { value: 'pickup', label: 'Die Stadt holt ab' },
  { value: 'take_away', label: 'Wir bringen weg' },
] as const satisfies readonly { value: Emptying; label: string }[]

type CheckedField = 'name' | 'size' | 'interval'

const problems = {
  name: takenBinName,
  size: 'Eine ganze Zahl in Litern eintragen.',
  interval: '1 bis 365',
} satisfies Record<CheckedField, string>

export function BinDetailPage() {
  const { id = '' } = useParams()
  // The route stays mounted when switching between bins
  return <BinDetail key={id} id={id} />
}

function BinDetail({ id }: { id: string }) {
  const { bins, pickups, updateBin, setEmptying, deleteBin, addPickup, movePickup, deletePickup } =
    useBins()
  const { costs } = useRecurringCosts()
  const costsOn = useModules().isOn('costs')
  const today = useToday()
  const cameFrom = useCameFrom()
  const { errorOf, settle } = useRejectedFields(problems)
  const bin = bins.find((candidate) => candidate.id === id)

  if (!bin) {
    return (
      <MissingNotice
        title="Diese Tonne gibt es nicht"
        text="Sie wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Zu den Tonnen"
        to="/bins"
      />
    )
  }

  const save = (field: CheckedField, changes: BinChanges | null) => {
    settle([field], changes === null ? [field] : [])
    if (changes !== null) updateBin(bin.id, changes)
    return changes !== null
  }
  const takenAway = bin.interval_days !== null

  return (
    <Page>
      <PageHeader
        name={bin.name}
        size="medium"
        leading={<BinScene bins={[drawnBin(bin)]} place="wall" size="large" />}
        leadingAlign="center"
        title={
          <InlineTextField
            label="Name"
            value={bin.name}
            maxLength={binLimits.name}
            error={errorOf('name')}
            onCommit={(name) => {
              save('name', binNameTaken(bins, name, bin.id) ? null : { name })
            }}
          />
        }
        note={nextNote(bin, pickups, today)}
        noteSize="small"
      />

      <BinColorChoice value={bin.color} onChange={(color) => updateBin(bin.id, { color })} />

      <TextField
        label="Größe in Litern"
        type="integer"
        width="short"
        autoComplete="off"
        maxLength={4}
        hint="Bestimmt nur, wie groß die Tonne gezeichnet ist. Das Feld darf leer bleiben."
        error={errorOf('size')}
        value={bin.size_l === null ? '' : String(bin.size_l)}
        onCommit={(text) => {
          if (text === '') return save('size', { size_l: null })
          const size = wholeNumber(text, 1, 9999)
          return save('size', size === null ? null : { size_l: size })
        }}
      />

      <SegmentedControl
        label="Wie wird sie geleert?"
        options={emptyingOptions}
        value={takenAway ? 'take_away' : 'pickup'}
        onChange={(emptying) => {
          settle(['interval'], [])
          setEmptying(bin.id, emptying)
        }}
      />

      {takenAway ? (
        <TextField
          label="Abstand in Tagen"
          type="integer"
          width="short"
          autoComplete="off"
          maxLength={3}
          error={errorOf('interval')}
          value={String(bin.interval_days)}
          onCommit={(text) => {
            const days = wholeNumber(text, 1, 365)
            return save('interval', days === null ? null : { interval_days: days })
          }}
        />
      ) : (
        <TextField
          label="Erkennung im Kalender der Stadt"
          type="text"
          autoComplete="off"
          maxLength={binLimits.match_text}
          hint={
            bin.match_text === ''
              ? 'Ohne Erkennung bekommt die Tonne beim Import nur Titel, die du ihr dort gibst.'
              : `Der Import gibt dieser Tonne jeden Titel, in dem „${bin.match_text}“ steht, außer du ordnest ihn dort anders zu.`
          }
          value={bin.match_text}
          onCommit={(match_text) => updateBin(bin.id, { match_text })}
        />
      )}

      {!takenAway && (
        <fieldset>
          <legend>Kommende Termine</legend>
          <ul role="list">
            {upcomingPickups(pickups, bin.id, today).map((pickup) => (
              <li key={pickup.id} className={styles.pickup}>
                <DateField
                  variant="labelled"
                  label={pickup.label ?? bin.name}
                  date={pickup.date}
                  onChange={(date) => {
                    if (date !== null) movePickup(pickup.id, calendarDay(date))
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Termin am ${dayLabel(pickup.date)} löschen`}
                  onClick={() => deletePickup(pickup)}
                >
                  <Icon name="trash" size="s" />
                </Button>
              </li>
            ))}
            <li className={styles.pickup}>
              <DateField
                variant="labelled"
                label="Nachtragen"
                date={null}
                onChange={(date) => {
                  if (date !== null) addPickup(bin.id, calendarDay(date))
                }}
              />
            </li>
          </ul>
        </fieldset>
      )}

      {costsOn && (
        <CostChoice
          kind="waste"
          costs={costs}
          value={bin.recurring_cost}
          today={today}
          onChange={(recurring_cost) => updateBin(bin.id, { recurring_cost })}
        />
      )}

      <DetailFooter
        doneTo={cameFrom ?? '/bins'}
        name={bin.name}
        detail="Alle Termine der Tonne werden mit gelöscht."
        onDelete={() => deleteBin(bin.id)}
      />
    </Page>
  )
}
