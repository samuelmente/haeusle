import { useEffect } from 'react'
import { Link, useRouteError } from 'react-router'
import { ErrorScene } from '@/components/blocks/ErrorScene/ErrorScene'
import { Button } from '@/components/ui/Button/Button'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { isUnreachable, onReachableAgain } from '@/data/connection'
import { useCompanion } from '@/data/people'
import { useOnline } from '@/hooks/useOnline'
import { errorText } from '@/lib/errorText'
import styles from './ErrorPage.module.css'

export function ErrorPage() {
  const error = useRouteError()
  const online = useOnline()
  const companion = useCompanion()
  const message = errorText(error)
  const unreachable = isUnreachable(error)

  useEffect(() => {
    if (!unreachable) return
    const stop = onReachableAgain(() => window.location.reload())
    return () => {
      stop()
    }
  }, [unreachable])

  return (
    <div className={styles.page}>
      <PageHeader title={unreachable ? 'Server nicht erreichbar' : 'Fehler beim Laden'} />
      <ErrorScene companion={companion} />
      <p className={styles.text}>
        {unreachable
          ? online
            ? 'Sobald der Server antwortet, lädt die Seite von selbst.'
            : 'Kein Netz. Sobald der Server antwortet, lädt die Seite von selbst.'
          : 'Diese Seite konnte nicht geladen werden. Lade sie neu oder geh zurück zur Übersicht.'}
      </p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Neu laden
        </Button>
        <Link to="/">Zur Übersicht</Link>
      </div>
      {import.meta.env.DEV && <pre className={styles.details}>{message}</pre>}
    </div>
  )
}
