import { useState } from 'react'
import { unreachableText } from '@/components/shared/unreachableText'
import { useFocusOnChange } from '@/components/shared/useFocusOnChange'
import { BinRow } from '@/components/blocks/BinRow/BinRow'
import { BinsCalendarArt } from '@/components/blocks/BinsCalendarArt/BinsCalendarArt'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { FileChoice } from '@/components/ui/FileChoice/FileChoice'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { StepBar } from '@/components/ui/StepBar/StepBar'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { importPickups, loadKnownUids, useBins } from '@/data/bins'
import { isUnreachable } from '@/data/connection'
import { useToday } from '@/hooks/useToday'
import { importYear } from '@/lib/bins/calendar'
import { drawnBin } from '@/lib/bins/drawn'
import { parseIcs, planImport, type IcsEvent, type NewPickup } from '@/lib/bins/ics'
import { calendarCoverage, importBinRows, lastPickupDay, pickupSpan } from '@/lib/bins/importView'
import styles from './BinsImportPage.module.css'

type Step = 'file' | 'assign' | 'check' | 'done'

const steps = ['Datei', 'Zuordnen', 'Prüfen']
const stepIndex: Record<Step, number> = { file: 0, assign: 1, check: 2, done: 3 }

type Calendar = {
  events: IcsEvent[]
  knownUids: Set<string>
}

// Outside the component: the React Compiler cannot handle a branch inside try

async function readCalendar(file: File): Promise<Calendar | string> {
  try {
    const [text, knownUids] = await Promise.all([file.text(), loadKnownUids()])
    const events = parseIcs(text)
    return events.length === 0 ? 'In dieser Datei stehen keine Termine.' : { events, knownUids }
  } catch (error) {
    return isUnreachable(error) ? unreachableText : 'Die Datei ließ sich nicht lesen.'
  }
}

async function saveCalendar(pickups: readonly NewPickup[]): Promise<string | null> {
  try {
    await importPickups(pickups)
    return null
  } catch (error) {
    return isUnreachable(error)
      ? unreachableText
      : 'Nicht alles gespeichert. Bitte noch einmal versuchen.'
  }
}

function saveLabel(count: number): string {
  if (count === 0) return 'Termine übernehmen'
  return count === 1 ? '1 Termin übernehmen' : `${count} Termine übernehmen`
}

export function BinsImportPage() {
  const { bins, pickups } = useBins()
  const today = useToday()
  const [step, setStep] = useState<Step>('file')
  // Fixed on opening, the saved pickups would move the title on to the next year
  const [year] = useState(() => importYear(bins, pickups, today))
  const stepSection = useFocusOnChange(step)
  const [calendar, setCalendar] = useState<Calendar | null>(null)
  const [assigned, setAssigned] = useState<ReadonlyMap<string, string>>(new Map())
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [saved, setSaved] = useState<{ count: number; until: string | null } | null>(null)

  const unknown =
    calendar === null ? [] : planImport(calendar.events, bins, calendar.knownUids, today).unmatched
  const plan =
    calendar === null
      ? null
      : planImport(calendar.events, bins, calendar.knownUids, today, assigned)

  async function chooseFile(file: File) {
    setBusy(true)
    setProblem(null)
    const read = await readCalendar(file)
    setBusy(false)
    if (typeof read === 'string') {
      setProblem(read)
      return
    }
    setCalendar(read)
    setAssigned(new Map())
    const first = planImport(read.events, bins, read.knownUids, today)
    setStep(first.unmatched.length > 0 ? 'assign' : 'check')
  }

  async function save() {
    if (plan === null) return
    setBusy(true)
    setProblem(null)
    const failed = await saveCalendar(plan.pickups)
    setBusy(false)
    if (failed !== null) {
      setProblem(failed)
      return
    }
    setSaved({ count: plan.pickups.length, until: lastPickupDay(plan.pickups) })
    setStep('done')
  }

  function assign(title: string, bin: string | null) {
    const next = new Map(assigned)
    if (bin === null) next.delete(title)
    else next.set(title, bin)
    setAssigned(next)
  }

  return (
    <Page>
      <PageHeader title={`Kalender ${year}`} note={calendarCoverage(bins, pickups)} />

      <StepBar label="Schritte des Imports" steps={steps} current={stepIndex[step]} />

      {step === 'file' && (
        <section ref={stepSection} className={styles.section} tabIndex={-1} aria-label="Datei">
          <FileChoice
            title="Kalenderdatei wählen"
            hint="Die .ics-Datei aus dem Abfallkalender der Stadt"
            image={<BinsCalendarArt />}
            accept=".ics,text/calendar"
            disabled={busy}
            onChoose={(file) => void chooseFile(file)}
          />
          <ol role="list" className={styles.howTo}>
            <li>Auf der Seite der Stadt den Abfallkalender für die eigene Adresse öffnen</li>
            <li>Den Kalender für {year} als iCal-Datei herunterladen</li>
            <li>Die Datei hier auswählen</li>
          </ol>
          <p className={styles.hint}>
            Die Datei bleibt auf deinem Gerät. Häusle liest nur die Termine daraus.
          </p>
        </section>
      )}

      {step === 'assign' && (
        <section ref={stepSection} className={styles.section} tabIndex={-1} aria-label="Zuordnen">
          <p className={styles.lead}>
            Diese Titel passen zu keiner Tonne. Ohne Zuordnung bleiben sie weg, mit Zuordnung
            behalten sie ihren Namen.
          </p>
          {unknown.map(({ title, dates }) => (
            <Card key={title}>
              <ChipGroup
                label={title}
                hint={pickupSpan(dates)}
                options={bins
                  .filter((bin) => bin.interval_days === null)
                  .map((bin) => ({ value: bin.id, label: bin.name }))}
                none={{ label: 'Auslassen', onSelect: () => assign(title, null) }}
                value={assigned.get(title) ?? null}
                onChange={(bin) => assign(title, bin)}
              />
            </Card>
          ))}
          <div className={styles.actions}>
            <Button onClick={() => setStep('file')}>Andere Datei</Button>
            <Button variant="primary" onClick={() => setStep('check')}>
              Weiter
            </Button>
          </div>
        </section>
      )}

      {step === 'check' && plan !== null && (
        <section ref={stepSection} className={styles.section} tabIndex={-1} aria-label="Prüfen">
          <KeyFigures
            figures={[
              { label: 'Neu', value: plan.pickups.length },
              { label: 'Schon vorhanden', value: plan.known },
            ]}
          />
          {plan.pickups.length === 0 ? (
            <p className={styles.lead}>Alle Termine dieser Datei sind schon da.</p>
          ) : (
            <ul role="list">
              {importBinRows(plan.pickups, bins).map(({ bin, name, detail }) => (
                <BinRow
                  key={`${bin.id} ${name}`}
                  name={name}
                  bin={drawnBin(bin)}
                  details={[detail]}
                  to={null}
                />
              ))}
            </ul>
          )}
          {plan.unmatched.length > 0 && (
            <p className={styles.hint}>
              Ausgelassen: {plan.unmatched.map(({ title }) => title).join(', ')}
            </p>
          )}
          <p className={styles.hint}>
            Vergangene Termine gelten als erledigt. Was schon da ist, bleibt, wie es ist.
          </p>
          <div className={styles.actions}>
            <Button disabled={busy} onClick={() => setStep(unknown.length > 0 ? 'assign' : 'file')}>
              Zurück
            </Button>
            <Button
              variant="primary"
              disabled={busy || plan.pickups.length === 0}
              onClick={() => void save()}
            >
              {saveLabel(plan.pickups.length)}
            </Button>
          </div>
        </section>
      )}

      {step === 'done' && saved !== null && (
        <section ref={stepSection} className={styles.section} tabIndex={-1} aria-label="Fertig">
          <h2 className={styles.doneTitle}>
            {saved.count === 1 ? '1 Termin übernommen' : `${saved.count} Termine übernommen`}
          </h2>
          <p className={styles.lead}>
            {saved.until !== null && `Termine bis ${saved.until}. `}
            Einen Monat vorher erinnert Häusle an den nächsten Kalender.
          </p>
          <div className={styles.actions}>
            <Button to="/" variant="primary">
              Zur Übersicht
            </Button>
          </div>
        </section>
      )}

      <p className={styles.problem} role="alert">
        {problem}
      </p>
    </Page>
  )
}
