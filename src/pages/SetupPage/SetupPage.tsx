import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { SetupFrame } from '@/components/blocks/SetupFrame/SetupFrame'
import { useAuth } from '@/data/auth'
import { useSetup } from '@/data/settings'
import { useCategorySuggestions } from '@/data/todos'
import { useThisDevice } from '@/hooks/useThisDevice'
import { CategoriesEditor } from '@/pages/editors/CategoriesEditor/CategoriesEditor'
import { PeopleEditor } from '@/pages/editors/PeopleEditor/PeopleEditor'
import { SaveFailures } from '@/pages/SaveFailures/SaveFailures'
import { NewVersionNotice } from '@/pages/NewVersionNotice/NewVersionNotice'
import { DeviceStep } from './DeviceStep'
import { ModulesStep } from './ModulesStep'
import { RoomsStep } from './RoomsStep'
import styles from './SetupPage.module.css'

type Step = { path: string; name: string; title: string; lead: string; content: ReactNode }

const suggestedCategories = ['Haushalt', 'Garten', 'Reparatur', 'Papierkram', 'Auto']

const steps: readonly Step[] = [
  {
    path: 'modules',
    name: 'Bereiche',
    title: 'Was braucht ihr?',
    lead: 'Schaltet ab, was ihr nicht nutzt. Häusle zeigt dann nur den Rest.',
    content: <ModulesStep />,
  },
  {
    path: 'people',
    name: 'Personen',
    title: 'Wer wohnt hier?',
    lead: 'Jede Person bekommt Initialen und eine Farbe. Wer Häusle nicht selbst nutzt, lässt sich trotzdem bei Todos eintragen.',
    content: (
      <div className={styles.step}>
        <PeopleEditor />
      </div>
    ),
  },
  {
    path: 'rooms',
    name: 'Räume',
    title: 'Welche Räume habt ihr?',
    lead: 'Wählt eine Vorlage und ergänzt eigene. Tippt einen Raum an, um Etage oder Icon zu ändern.',
    content: <RoomsStep />,
  },
  {
    path: 'categories',
    name: 'Kategorien',
    title: 'Wie sortiert ihr Todos?',
    lead: 'Ein paar Vorschläge zum Start. Löscht, was ihr nicht braucht.',
    content: (
      <div className={styles.step}>
        <CategoriesEditor />
      </div>
    ),
  },
]

export function SetupLayout() {
  const { signedIn } = useAuth()
  if (!signedIn) return <Navigate to="/login" replace />
  return <SignedInSetup />
}

function SignedInSetup() {
  const { completed } = useSetup()
  const { pathname } = useLocation()
  // This device comes on every new device, also after the house is set up
  if (completed && pathname !== '/setup/device') return <Navigate to="/" replace />

  return (
    <>
      <Outlet />
      <SaveFailures />
      <NewVersionNotice />
    </>
  )
}

const deviceStep = {
  name: 'Dieses Gerät',
  title: 'Dieses Gerät',
  lead: 'Damit Häusle auf diesem Gerät wie eine App läuft.',
}

// Marks the step as the last one of the setup, on a later device it comes alone
const fromSetup = 'setup'

function stepNames(withDevice: boolean) {
  const names = steps.map(({ name }) => name)
  return withDevice ? [...names, deviceStep.name] : names
}

export function SetupStep() {
  const { step: path } = useParams()
  const { complete } = useSetup()
  const device = useThisDevice()
  const suggestCategories = useCategorySuggestions(suggestedCategories)
  const navigate = useNavigate()
  const current = steps.findIndex((step) => step.path === path)
  const step = steps[current]

  if (step === undefined) return <Navigate to="/setup/modules" replace />

  const next = steps[current + 1]
  const back = steps[current - 1]
  // The house counts as set up before this device, a second person never lands in the setup
  const goOn = () => {
    if (next === undefined && device.open) {
      // Completed before the new page is on screen, the setup sends it to the start and loses the state, so no transition
      void Promise.resolve(
        navigate('/setup/device', { replace: true, state: fromSetup, flushSync: true }),
      ).then(complete)
      return
    }
    if (next === undefined) {
      complete()
      void navigate('/', { replace: true })
      return
    }
    if (next.path === 'categories') suggestCategories()
    void navigate(`/setup/${next.path}`)
  }

  return (
    <SetupFrame
      progress={{ steps: stepNames(device.open), current }}
      back={back === undefined ? null : `/setup/${back.path}`}
      title={step.title}
      lead={step.lead}
      nextLabel={next === undefined && !device.open ? 'Fertig' : 'Weiter'}
      onNext={goOn}
      onSkip={goOn}
    >
      {step.content}
    </SetupFrame>
  )
}

export function DeviceSetup() {
  const { parts, open, finish } = useThisDevice()
  const { state } = useLocation()

  if (!open) return <Navigate to="/" replace />

  const names = stepNames(true)
  return (
    <SetupFrame
      progress={state === fromSetup ? { steps: names, current: names.length - 1 } : null}
      back={null}
      title={deviceStep.title}
      lead={deviceStep.lead}
      nextLabel="Fertig"
      onNext={finish}
      onSkip={finish}
    >
      <DeviceStep parts={parts} />
    </SetupFrame>
  )
}
