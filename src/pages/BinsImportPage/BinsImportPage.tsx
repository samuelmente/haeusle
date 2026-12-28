import { useState } from 'react'
import { flushSync } from 'react-dom'
import { showWrong } from '@/components/shared/showWrong'
import { unreachableText } from '@/components/shared/unreachableText'
import { useFocusOnChange } from '@/components/shared/useFocusOnChange'
import { BinRow } from '@/components/blocks/BinRow/BinRow'
import { BinTitleCard } from '@/components/blocks/BinTitleCard/BinTitleCard'
import { BinsCalendarArt } from '@/components/blocks/BinsCalendarArt/BinsCalendarArt'
import { Button } from '@/components/ui/Button/Button'
import { FileChoice } from '@/components/ui/FileChoice/FileChoice'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { StepBar } from '@/components/ui/StepBar/StepBar'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import {
  binLimits,
  emptyBin,
  importCalendar,
  loadBins,
  loadKnownUids,
  loadTitleChoices,
  useBins,
  type Bin,
  type CalendarImport,
} from '@/data/bins'
import { isUnreachable } from '@/data/connection'
import { newRecordId } from '@/data/recordId'
import { useToday } from '@/hooks/useToday'
import { importYear } from '@/lib/bins/calendar'
import { drawnBin } from '@/lib/bins/drawn'
import {
  parseIcs,
  planImport,
  type IcsEvent,
  type ImportTitle,
  type TitleChoice,
} from '@/lib/bins/ics'
import { calendarCoverage, importBinRows, lastPickupDay } from '@/lib/bins/importView'
import {
  newBinColor,
  newBinProblem,
  spareNewBin,
  usedNewBins,
  withNewBins,
} from '@/lib/bins/newBins'
import styles from './BinsImportPage.module.css'

type Step = 'file' | 'assign' | 'check' | 'done'

const steps = ['Datei', 'Zuordnen', 'Prüfen']
const stepIndex: Record<Step, number> = { file: 0, assign: 1, check: 2, done: 3 }

type Calendar = {
  events: IcsEvent[]
  knownUids: Set<string>
  remembered: Map<string, TitleChoice>
}

// Outside the component: the React Compiler cannot handle a branch inside try

async function readCalendar(file: File): Promise<(Calendar & { bins: Bin[] }) | string> {
  try {
    const [text, knownUids, remembered, bins] = await Promise.all([
      file.text(),
      loadKnownUids(),
      loadTitleChoices(),
      loadBins(),
    ])
    const events = parseIcs(text)
    return events.length === 0
      ? 'In dieser Datei stehen keine Termine.'
      : { events, knownUids, remembered, bins }
  } catch (error) {
    return isUnreachable(error) ? unreachableText : 'Die Datei ließ sich nicht lesen.'
  }
}

const saveProblem = (error: unknown) =>
  isUnreachable(error) ? unreachableText : 'Nicht alles gespeichert. Bitte noch einmal versuchen.'

type SaveResult = { problem: string | null; knownUids: Set<string> | null }

async function saveCalendar(calendar: CalendarImport): Promise<SaveResult> {
  try {
    await importCalendar(calendar)
    return { problem: null, knownUids: null }
  } catch (error) {
    return findSaved(calendar, saveProblem(error))
  }
}

// The answer to a save that went through can be lost, then there is no problem
async function findSaved(
  { titles, pickups }: CalendarImport,
  problem: string,
): Promise<SaveResult> {
  try {
    const [knownUids, choices] = await Promise.all([loadKnownUids(), loadTitleChoices()])
    const complete =
      pickups.every(({ ics_uid }) => knownUids.has(ics_uid)) &&
      titles.every(({ title, bin, label }) => {
        const choice = choices.get(title)
        return choice?.bin === bin && choice.label === label
      })
    return { problem: complete ? null : problem, knownUids }
  } catch {
    // The next try asks again before it saves
    return { problem, knownUids: null }
  }
}

async function readKnownUids(): Promise<Set<string> | string> {
  try {
    return await loadKnownUids()
  } catch (error) {
    return saveProblem(error)
  }
}

function saveLabel(count: number, onlyTitles: boolean): string {
  if (count === 0) return onlyTitles ? 'Auswahl merken' : 'Termine übernehmen'
  return count === 1 ? '1 Termin übernehmen' : `${count} Termine übernehmen`
}

function savedTitle(count: number): string {
  if (count === 0) return 'Auswahl gemerkt'
  return count === 1 ? '1 Termin übernommen' : `${count} Termine übernommen`
}

export function BinsImportPage() {
  const { bins, pickups } = useBins()
  const today = useToday()
  const [step, setStep] = useState<Step>('file')
  // Fixed on opening, the saved pickups would move the title on to the next year
  const [year] = useState(() => importYear(bins, pickups, today))
  const stepSection = useFocusOnChange(step)
  const [calendar, setCalendar] = useState<Calendar | null>(null)
  // Fixed on opening the file, so no card changes its group while someone chooses
  const [openTitles, setOpenTitles] = useState<ReadonlySet<string>>(new Set())
  const [chosen, setChosen] = useState<ReadonlyMap<string, TitleChoice>>(new Map())
  const [addedBins, setAddedBins] = useState<readonly { bin: Bin; title: string }[]>([])
  // New bins whose name someone has typed or tried to go on with
  const [checkedBins, setCheckedBins] = useState<ReadonlySet<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // A failed try can have saved pickups, even after the page asked for them
  const [retrying, setRetrying] = useState(false)
  const [saved, setSaved] = useState<{ count: number; until: string | null } | null>(null)

  const newBins = addedBins.map(({ bin }) => bin)
  const plan =
    calendar === null
      ? null
      : planImport(
          calendar.events,
          withNewBins(bins, newBins),
          calendar.knownUids,
          today,
          new Map([...calendar.remembered, ...chosen]),
        )
  const open = plan?.titles.filter(({ title }) => openTitles.has(title)) ?? []
  const assigned = plan?.titles.filter(({ title }) => !openTitles.has(title)) ?? []
  const usedBins = usedNewBins(newBins, [...open, ...assigned])
  const allBins = withNewBins(
    bins,
    usedBins.map(({ bin }) => bin),
  )
  const collected = allBins.filter((bin) => bin.interval_days === null)
  const wrongBins = usedBins.filter(({ bin }) => newBinProblem(bin, allBins) !== null)
  const leftOut = plan?.titles.filter(({ choice }) => choice === null || choice.bin === null) ?? []
  const titlesToSave = (plan?.titles ?? []).flatMap(({ title, choice }) =>
    choice !== null && chosen.has(title) ? [{ title, ...choice }] : [],
  )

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
    setChosen(new Map())
    setAddedBins([])
    setRetrying(false)
    const { titles } = planImport(read.events, read.bins, read.knownUids, today, read.remembered)
    const unknown = titles.filter(({ choice }) => choice === null)
    setOpenTitles(new Set(unknown.map(({ title }) => title)))
    setStep(unknown.length > 0 ? 'assign' : 'check')
  }

  async function save() {
    if (calendar === null || plan === null) return
    // Someone else can take the name while this step is open
    if (wrongBins.length > 0) {
      setProblem(null)
      flushSync(() => setStep('assign'))
      showWrong(stepSection.current!, checkNames)
      return
    }
    setBusy(true)
    setProblem(null)
    if (retrying) {
      const known = await readKnownUids()
      if (typeof known === 'string') {
        setBusy(false)
        setProblem(known)
        return
      }
      // Saved pickups stay as they are, so the step shows what is left before anything is saved
      if (calendar.events.some(({ uid }) => known.has(uid) && !calendar.knownUids.has(uid))) {
        setBusy(false)
        setCalendar({ ...calendar, knownUids: known })
        return
      }
    }
    const result = await saveCalendar({
      newBins: usedBins.map(({ bin }) => bin),
      titles: titlesToSave,
      pickups: plan.pickups,
    })
    setBusy(false)
    if (result.problem !== null) {
      setProblem(result.problem)
      setRetrying(true)
      if (result.knownUids !== null) setCalendar({ ...calendar, knownUids: result.knownUids })
      return
    }
    setSaved({ count: plan.pickups.length, until: lastPickupDay(plan.pickups) })
    setStep('done')
  }

  const checkNames = () => setCheckedBins(new Set(newBins.map(({ id }) => id)))

  const titleCard = (title: ImportTitle) => {
    const own = usedBins.find(({ firstTitle }) => firstTitle === title.title)
    const choose = (choice: TitleChoice) =>
      setChosen((before) => new Map(before).set(title.title, choice))
    return (
      <BinTitleCard
        key={title.title}
        title={title}
        bins={collected}
        newBin={
          own === undefined
            ? null
            : {
                name: own.bin.name,
                color: own.bin.color,
                error: checkedBins.has(own.bin.id)
                  ? (newBinProblem(own.bin, allBins) ?? undefined)
                  : undefined,
              }
        }
        nameLimit={binLimits.name}
        onChoose={choose}
        onAddBin={
          own?.onlyTitle
            ? null
            : () => {
                const label = title.choice?.label ?? null
                const spare = spareNewBin(addedBins, plan?.titles ?? [], title.title)
                if (spare !== undefined) {
                  choose({ bin: spare.id, label })
                  return
                }
                const bin = emptyBin({
                  id: newRecordId(),
                  name: title.suggestedLabel.slice(0, binLimits.name).trim(),
                  color: newBinColor(usedBins.length),
                })
                setAddedBins((before) => [...before, { bin, title: title.title }])
                choose({ bin: bin.id, label })
              }
        }
        onChangeBin={(changes) => {
          if (own === undefined) return
          const { id } = own.bin
          setAddedBins((before) =>
            before.map((entry) =>
              entry.bin.id === id ? { ...entry, bin: { ...entry.bin, ...changes } } : entry,
            ),
          )
          if (changes.name !== undefined) setCheckedBins((before) => new Set(before).add(id))
        }}
      />
    )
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
            Gib jedem Titel eine Tonne. Häusle merkt sich die Wahl fürs nächste Jahr. Was offen
            bleibt, fehlt im Kalender.
          </p>
          {open.map(titleCard)}
          {assigned.length > 0 && (
            <details className={styles.assigned} open={openTitles.size === 0}>
              <summary className={styles.summary}>
                {assigned.length} Titel schon zugeordnet
                <span className={styles.toggle}>
                  <span className={styles.show}>Ansehen</span>
                  <span className={styles.hide}>Zuklappen</span>
                </span>
              </summary>
              <div className={styles.assignedTitles}>{assigned.map(titleCard)}</div>
            </details>
          )}
          <div className={styles.actions}>
            <Button onClick={() => setStep('file')}>Andere Datei</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (wrongBins.length === 0) setStep('check')
                else showWrong(stepSection.current!, checkNames)
              }}
            >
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
          {plan.titles.length === 0 && (
            <p className={styles.lead}>Alle Termine dieser Datei sind schon da.</p>
          )}
          {plan.pickups.length > 0 && (
            <ul role="list">
              {importBinRows(plan.pickups, allBins, new Set(usedBins.map(({ bin }) => bin.id))).map(
                ({ bin, name, detail }) => (
                  <BinRow
                    key={`${bin.id} ${name}`}
                    name={name}
                    bin={drawnBin(bin)}
                    details={[detail]}
                    to={null}
                  />
                ),
              )}
            </ul>
          )}
          {leftOut.length > 0 && (
            <p className={styles.hint}>
              Ausgelassen: {leftOut.map(({ title }) => title).join(', ')}
            </p>
          )}
          <p className={styles.hint}>
            Vergangene Termine gelten als erledigt. Was schon da ist, bleibt, wie es ist.
          </p>
          <div className={styles.actions}>
            <Button
              disabled={busy}
              onClick={() => setStep(plan.titles.length > 0 ? 'assign' : 'file')}
            >
              Zurück
            </Button>
            <Button
              variant="primary"
              disabled={busy || (plan.pickups.length === 0 && titlesToSave.length === 0)}
              onClick={() => void save()}
            >
              {saveLabel(plan.pickups.length, titlesToSave.length > 0)}
            </Button>
          </div>
        </section>
      )}

      {step === 'done' && saved !== null && (
        <section ref={stepSection} className={styles.section} tabIndex={-1} aria-label="Fertig">
          <h2 className={styles.doneTitle}>{savedTitle(saved.count)}</h2>
          <p className={styles.lead}>
            {saved.until === null
              ? 'Häusle lässt diese Titel auch nächstes Jahr aus.'
              : `Termine bis ${saved.until}. Einen Monat vorher erinnert Häusle an den nächsten Kalender.`}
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
