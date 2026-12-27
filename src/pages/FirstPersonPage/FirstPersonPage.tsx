import { useState, useTransition, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ClientResponseError } from 'pocketbase'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Wordmark } from '@/components/blocks/Wordmark/Wordmark'
import { formText } from '@/components/shared/formText'
import { unreachableText } from '@/components/shared/unreachableText'
import { PageTitle } from '@/components/shared/PageTitle'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Icon } from '@/components/ui/Icon/Icon'
import { PasswordField } from '@/components/ui/PasswordField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import { ThemeSwitch } from '@/components/ui/ThemeSwitch/ThemeSwitch'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { useAuth } from '@/data/auth'
import { isUnreachable, rejectedField } from '@/data/connection'
import { passwordLimits, personLimits } from '@/data/people'
import { addFirstPerson, refreshSetup, setupQuery, type FirstPerson } from '@/data/setup'
import { useTheme } from '@/hooks/useTheme'
import { paletteTones, type PaletteTone } from '@/styles/tones'
import styles from './FirstPersonPage.module.css'

type Outcome =
  | 'added'
  | 'needsCode'
  | 'wrongCode'
  | 'taken'
  | { field: 'password' | null; message: string }

async function tryAdd(person: FirstPerson): Promise<Outcome> {
  try {
    await addFirstPerson(person)
    return 'added'
  } catch (error) {
    if (isUnreachable(error)) return { field: null, message: unreachableText }
    const status = error instanceof ClientResponseError ? error.status : null
    if (status === 403 || status === 409) {
      await refreshSetup()
      if (status === 409) return 'taken'
      return person.code === '' ? 'needsCode' : 'wrongCode'
    }
    switch (rejectedField(error)) {
      case 'name':
        return { field: null, message: 'Bitte deinen Namen eintragen.' }
      case 'initials':
        return { field: null, message: 'Bitte deine Initialen eintragen.' }
      case 'email':
        return { field: null, message: 'Die E-Mail fehlt oder passt nicht.' }
      case 'password':
        return {
          field: 'password',
          message: `Das Passwort braucht ${passwordLimits.min} bis ${passwordLimits.max} Zeichen.`,
        }
      default:
        throw error
    }
  }
}

export function FirstPersonPage() {
  const { theme, toggleTheme } = useTheme()
  const { signedIn } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const linkCode = searchParams.get('code') ?? ''
  const { data: setup } = useQuery(setupQuery)
  const [initials, setInitials] = useState('')
  const [tone, setTone] = useState<PaletteTone>(paletteTones[0])
  const [tooShort, setTooShort] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [pending, startTransition] = useTransition()

  if (signedIn) return <Navigate to="/" replace />
  if (setup?.people === true || outcome === 'taken') return <Navigate to="/login" replace />

  const wrongCode = outcome === 'wrongCode'
  const codeFromLink = linkCode !== '' && !wrongCode
  const codeField =
    !codeFromLink && (setup?.codeNeeded === true || wrongCode || outcome === 'needsCode')
  const problem = typeof outcome === 'object' ? outcome : null

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = formText(form, 'password')
    setTooShort(password.length < passwordLimits.min)
    if (password.length < passwordLimits.min) return
    const person = {
      code: codeFromLink ? linkCode : formText(form, 'code'),
      name: formText(form, 'name').trim(),
      initials: formText(form, 'initials').trim(),
      tone,
      email: formText(form, 'email').trim(),
      password,
    }
    startTransition(async () => {
      const result = await tryAdd(person)
      setOutcome(result)
      if (result === 'added') void navigate('/', { replace: true })
    })
  }

  return (
    <div className={styles.page}>
      <PageTitle name="Einrichtung" />
      <div className={styles.actions}>
        <ThemeSwitch theme={theme} onToggleTheme={toggleTheme} />
      </div>
      <div className={styles.content}>
        <div className={styles.head}>
          <h1 className={styles.title}>
            <Wordmark pace="short" />
          </h1>
          <p className={styles.lead}>
            Noch wohnt hier niemand. Leg dich als erste Person an, danach richtet ihr den Rest
            gemeinsam ein.
          </p>
        </div>
        <Card>
          <form
            className={styles.form}
            onSubmit={submit}
            onInput={(event) => {
              const field = event.target
              if (field instanceof HTMLInputElement && field.name === 'initials') {
                setInitials(field.value)
              }
            }}
          >
            {codeFromLink && (
              <p className={styles.fromLink}>
                <Icon name="check" />
                Einrichtungscode aus dem Link übernommen
              </p>
            )}
            {codeField && (
              <div className={styles.code}>
                <TextField
                  label="Einrichtungscode"
                  name="code"
                  type="code"
                  autoComplete="one-time-code"
                  placeholder="XXXX-XXXX"
                  hint="Die erste halbe Stunde nach dem Start ging es ohne Code. Jetzt braucht es den Link aus dem Protokoll des Servers:"
                  error={
                    wrongCode
                      ? 'Der Code passt nicht. Nach einem Neustart gilt ein neuer, nimm den neuesten Link.'
                      : undefined
                  }
                />
                <code className={styles.command}>docker compose logs pocketbase</code>
              </div>
            )}
            <TextField label="Name" name="name" type="text" autoComplete="name" />
            <div className={styles.initials}>
              <span aria-hidden="true">
                <Avatar variant="person" initials={initials} tone={tone} label="" size="profile" />
              </span>
              <TextField
                label="Initialen"
                name="initials"
                type="initials"
                width="short"
                autoComplete="off"
                maxLength={personLimits.initials}
              />
            </div>
            <ToneChoice label="Farbe" value={tone} onChange={setTone} />
            <TextField
              label="E-Mail"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="name@beispiel.de"
            />
            <PasswordField
              label="Passwort"
              name="password"
              autoComplete="new-password"
              minLength={passwordLimits.min}
              invalid={tooShort}
              error={problem?.field === 'password' ? problem.message : undefined}
            />
            <FieldNote id="first-person-error" kind="error">
              {problem?.field === null && problem.message}
            </FieldNote>
            <Button type="submit" variant="primary" disabled={pending}>
              Anlegen und anmelden
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
