import { startTransition, useActionState, useId, useState } from 'react'
import { ClientResponseError } from 'pocketbase'
import { formText } from '@/components/shared/formText'
import { unreachableText } from '@/components/shared/unreachableText'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Switch } from '@/components/ui/Switch/Switch'
import { PasswordField } from '@/components/ui/PasswordField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { isUnreachable } from '@/data/connection'
import {
  addPerson,
  passwordLimits,
  personLimits,
  type NewPerson,
  type PersonEntry,
} from '@/data/people'
import { isEntry } from '@/lib/entry'
import { firstInitial, freeTone } from '@/lib/people'
import styles from './NewPersonForm.module.css'

type Field = 'name' | 'email' | 'password'
type Problem = { field: Field | null; message: string }

const passwordProblem = `Das Passwort braucht ${passwordLimits.min} bis ${passwordLimits.max} Zeichen.`

function problemOf(error: unknown): Problem {
  if (isUnreachable(error)) return { field: null, message: unreachableText }
  const data: unknown = error instanceof ClientResponseError ? error.response['data'] : undefined
  const rejected = isEntry(data) ? data : {}
  if (isEntry(rejected.email)) {
    const taken = rejected.email.code === 'validation_not_unique'
    return {
      field: 'email',
      message: taken ? 'Mit dieser E-Mail meldet sich schon jemand an.' : 'Das ist keine E-Mail.',
    }
  }
  if (rejected.password !== undefined) return { field: 'password', message: passwordProblem }
  return { field: null, message: 'Ging gerade nicht. Bitte noch einmal versuchen.' }
}

// Outside the component: the React Compiler cannot compile a try with a condition in it
async function tryAdd(person: NewPerson) {
  try {
    await addPerson(person)
    return null
  } catch (error) {
    return problemOf(error)
  }
}

type NewPersonFormProps = {
  people: readonly PersonEntry[]
}

export function NewPersonForm({ people }: NewPersonFormProps) {
  const [tone, setTone] = useState(() => freeTone(people.map((person) => person.tone)))
  const [signsIn, setSignsIn] = useState(false)
  const [round, setRound] = useState(0)
  const headingId = useId()
  const errorId = useId()

  const [problem, addFrom, pending] = useActionState(
    async (_previous: Problem | null, formData: FormData): Promise<Problem | null> => {
      const name = formText(formData, 'name').trim()
      const email = formText(formData, 'email').trim()
      if (name === '') return { field: 'name', message: 'Der Name fehlt.' }
      if (signsIn && email === '') {
        return { field: 'email', message: 'Ohne E-Mail meldet sich niemand an.' }
      }
      const refused = await tryAdd({
        name,
        initials: formText(formData, 'initials').trim() || firstInitial(name),
        tone,
        email: signsIn ? email : null,
        password: signsIn ? formText(formData, 'password') : null,
      })
      if (refused !== null) return refused
      setTone(freeTone([...people.map((person) => person.tone), tone]))
      setSignsIn(false)
      setRound((current) => current + 1)
      document.ariaNotify(`${name} hinzugefügt`)
      return null
    },
    null,
  )
  const errorOf = (field: Field) => (problem?.field === field ? problem.message : undefined)

  return (
    <Card>
      {/* Not the action prop: its reset after a refusal would empty the fields and uncheck the switch in the DOM only */}
      <form
        key={round}
        className={styles.form}
        aria-labelledby={headingId}
        onSubmit={(event) => {
          event.preventDefault()
          const formData = new FormData(event.currentTarget)
          startTransition(() => addFrom(formData))
        }}
      >
        <h2 id={headingId} className={styles.heading}>
          Weitere Person
        </h2>
        <div className={styles.names}>
          <TextField
            label="Name"
            type="text"
            name="name"
            autoComplete="off"
            error={errorOf('name')}
          />
          <TextField
            label="Initialen"
            type="initials"
            name="initials"
            width="short"
            autoComplete="off"
            maxLength={personLimits.initials}
          />
        </div>
        <ToneChoice label="Farbe" value={tone} onChange={setTone} />
        <div className={styles.signIn}>
          <Switch
            label="Nutzt Häusle selbst"
            note={
              signsIn
                ? 'Meldet sich mit E-Mail und Passwort an'
                : 'Ohne Anmeldung, nur zum Zuweisen, etwa ein Kind'
            }
            checked={signsIn}
            onChange={setSignsIn}
          />
        </div>
        {signsIn && (
          <>
            <TextField
              label="E-Mail"
              type="email"
              name="email"
              autoComplete="off"
              error={errorOf('email')}
            />
            <PasswordField
              label="Erstes Passwort"
              name="password"
              autoComplete="new-password"
              error={errorOf('password')}
              hint={`Mindestens ${passwordLimits.min} Zeichen. Sag es der Person, ändern kann sie es später selbst.`}
            />
          </>
        )}
        <FieldNote id={errorId} kind="error">
          {problem?.field === null && problem.message}
        </FieldNote>
        <Button type="submit" disabled={pending}>
          Hinzufügen
        </Button>
      </form>
    </Card>
  )
}
