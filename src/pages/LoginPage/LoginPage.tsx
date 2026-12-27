import { startTransition, useState, ViewTransition } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ClientResponseError } from 'pocketbase'
import { Navigate, useNavigate } from 'react-router'
import { HouseScene } from '@/components/blocks/HouseScene/HouseScene'
import { LoginForm } from '@/components/blocks/LoginForm/LoginForm'
import { Wordmark } from '@/components/blocks/Wordmark/Wordmark'
import { PageTitle } from '@/components/shared/PageTitle'
import { ThemeSwitch } from '@/components/ui/ThemeSwitch/ThemeSwitch'
import { useAuth } from '@/data/auth'
import { setupQuery } from '@/data/setup'
import { useCameFrom } from '@/hooks/useCameFrom'
import { useOnline } from '@/hooks/useOnline'
import { useTheme } from '@/hooks/useTheme'
import { useWinter } from '@/hooks/useWinter'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { theme, toggleTheme } = useTheme()
  const { winter } = useWinter()
  const { signedIn, signIn } = useAuth()
  const online = useOnline()
  const cameFrom = useCameFrom()
  const navigate = useNavigate()
  const [phase, setPhase] = useState<'intro' | 'form'>('intro')
  const { data: setup } = useQuery(setupQuery)

  if (signedIn) return <Navigate to={cameFrom ?? '/'} replace />
  if (setup?.people === false) return <Navigate to="/einrichtung" replace />

  const submit = async (email: string, password: string) => {
    try {
      await signIn(email, password)
    } catch (error) {
      if (!(error instanceof ClientResponseError)) throw error
      switch (error.status) {
        case 400:
          return 'E-Mail oder Passwort stimmt nicht.'
        case 429:
          return 'Zu viele Versuche. Bitte kurz warten.'
        // The SDK reports status 0 when no response arrived
        case 0:
          return online ? 'Der Server antwortet nicht.' : 'Kein Netz.'
        default:
          throw error
      }
    }
    // AppStart shows the loading screen meanwhile, back here the page would render nothing
    void navigate(cameFrom ?? '/', { replace: true })
    return null
  }

  return (
    <div className={styles.page} data-phase={phase}>
      <PageTitle name="Anmelden" />
      {phase === 'form' && (
        <div className={styles.actions}>
          <ThemeSwitch theme={theme} onToggleTheme={toggleTheme} />
        </div>
      )}
      <div className={styles.content}>
        <ViewTransition name="login-scene">
          <div className={styles.scene}>
            <HouseScene variant={winter ? 'winter' : theme === 'dark' ? 'night' : 'day'} />
          </div>
        </ViewTransition>
        <ViewTransition name="login-wordmark">
          <h1 className={styles.title}>
            <Wordmark onRisen={() => startTransition(() => setPhase('form'))} />
          </h1>
        </ViewTransition>
        {phase === 'form' && <LoginForm onSubmit={submit} />}
      </div>
    </div>
  )
}
