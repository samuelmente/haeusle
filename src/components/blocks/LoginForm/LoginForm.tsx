import { useActionState } from 'react'
import { formText } from '@/components/shared/formText'
import { Button } from '@/components/ui/Button/Button'
import { PasswordField } from '@/components/ui/PasswordField/PasswordField'
import { TextField } from '@/components/ui/TextField/TextField'
import styles from './LoginForm.module.css'

type LoginFormProps = {
  onSubmit: (email: string, password: string) => Promise<string | null>
}

type LoginState = {
  error: string | null
  email: string
  attempt: number
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    async (previous: LoginState, formData: FormData): Promise<LoginState> => {
      const email = formText(formData, 'email').trim()
      const password = formText(formData, 'password')
      const attempt = previous.attempt + 1
      if (email === '' || password === '') {
        return { error: 'Bitte E-Mail und Passwort eingeben.', email, attempt }
      }
      // An uncaught rejection would hit the error boundary and replace the page
      try {
        return { error: await onSubmit(email, password), email, attempt }
      } catch {
        return { error: 'Anmelden ging gerade nicht. Bitte noch einmal versuchen.', email, attempt }
      }
    },
    { error: null, email: '', attempt: 0 },
  )
  const failed = state.error !== null

  return (
    <form action={formAction} className={styles.form}>
      {/* React resets the form after each submit. The new key remounts it with the email filled in */}
      <div key={state.attempt} className={styles.fields} data-shake={failed}>
        <TextField
          label="E-Mail"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.email}
          invalid={failed}
          autoFocus={failed && state.email === ''}
        />
        <PasswordField
          label="Passwort"
          name="password"
          autoComplete="current-password"
          invalid={failed}
          autoFocus={failed && state.email !== ''}
        />
      </div>
      {failed && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={pending}>
        Anmelden
      </Button>
      <details className={styles.help}>
        <summary className={styles.summary}>Passwort vergessen?</summary>
        <p className={styles.helpText}>
          Ein neues Passwort gibt es im Admin-Bereich von PocketBase.
        </p>
      </details>
    </form>
  )
}
