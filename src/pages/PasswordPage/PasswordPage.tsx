import { useActionState, useId } from 'react'
import { formText } from '@/components/shared/formText'
import { unreachableText } from '@/components/shared/unreachableText'
import { Button } from '@/components/ui/Button/Button'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Page } from '@/components/ui/Page/Page'
import { PasswordField } from '@/components/ui/PasswordField/PasswordField'
import { useAuth } from '@/data/auth'
import { passwordLimits } from '@/data/people'
import { isUnreachable, rejectedField } from '@/data/connection'
import styles from './PasswordPage.module.css'

type Outcome = { field: 'old' | 'new' | null; message: string } | 'changed' | null

async function tryChange(
  change: (oldPassword: string, password: string) => Promise<void>,
  oldPassword: string,
  password: string,
): Promise<Outcome> {
  try {
    await change(oldPassword, password)
    return 'changed'
  } catch (error) {
    if (isUnreachable(error)) return { field: null, message: unreachableText }
    switch (rejectedField(error)) {
      case 'oldPassword':
        return { field: 'old', message: 'Das alte Passwort stimmt nicht.' }
      case 'password':
        return {
          field: 'new',
          message: `Das neue Passwort braucht ${passwordLimits.min} bis ${passwordLimits.max} Zeichen.`,
        }
      default:
        return { field: null, message: 'Ging gerade nicht. Bitte noch einmal versuchen.' }
    }
  }
}

export function PasswordPage() {
  const { changePassword } = useAuth()
  const [outcome, formAction, pending] = useActionState(
    (_previous: Outcome, formData: FormData) =>
      tryChange(changePassword, formText(formData, 'old'), formText(formData, 'new')),
    null,
  )
  const problem = outcome === 'changed' || outcome === null ? null : outcome
  const noteId = useId()
  const errorId = useId()

  return (
    <Page>
      <PageHeader title="Passwort ändern" />
      <form action={formAction} className={styles.form}>
        <PasswordField
          label="Altes Passwort"
          name="old"
          autoComplete="current-password"
          error={problem?.field === 'old' ? problem.message : undefined}
        />
        <PasswordField
          label="Neues Passwort"
          name="new"
          autoComplete="new-password"
          error={problem?.field === 'new' ? problem.message : undefined}
          hint={`Mindestens ${passwordLimits.min} Zeichen. Andere Geräte melden sich danach ab.`}
        />
        {/* Always there, a status that appears together with its text is often not read out */}
        <div role="status" className={styles.status}>
          <FieldNote id={noteId} kind="hint">
            {outcome === 'changed' && 'Passwort geändert.'}
          </FieldNote>
        </div>
        <FieldNote id={errorId} kind="error">
          {problem?.field === null && problem.message}
        </FieldNote>
        <Button type="submit" variant="primary" disabled={pending}>
          Passwort ändern
        </Button>
      </form>
    </Page>
  )
}
