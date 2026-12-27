import { startTransition, useEffect, useState, ViewTransition, type ReactNode } from 'react'
import { IntroScreen } from '@/components/blocks/IntroScreen/IntroScreen'
import { LoadingScreen } from '@/components/blocks/LoadingScreen/LoadingScreen'
import { IntroOpen } from '@/components/shared/introOpen'
import { useAuth } from '@/data/auth'
import { useFreshStart } from '@/hooks/useFreshStart'
import { useIntro } from '@/hooks/useIntro'
import { useTheme } from '@/hooks/useTheme'
import { useWinter } from '@/hooks/useWinter'

type AppStartProps = {
  cached: boolean
  sessionCheck: Promise<void>
  children: ReactNode
}

// Not Suspense: its fallback would unmount mid-animation
export function AppStart({ cached, sessionCheck, children }: AppStartProps) {
  const { theme } = useTheme()
  const { winter } = useWinter()
  const { signedIn } = useAuth()
  const freshStart = useFreshStart()
  const { introPace } = useIntro()
  const [introOpen, setIntroOpen] = useState(signedIn && introPace !== null)
  const [ready, setReady] = useState(!signedIn || (cached && !freshStart))
  const [wasSignedIn, setWasSignedIn] = useState(signedIn)

  // Signing in renders urgently, so the first page would suspend into an empty screen
  if (signedIn !== wasSignedIn) {
    setWasSignedIn(signedIn)
    if (signedIn) setReady(false)
    setIntroOpen(false)
  }

  const introOnReturn = signedIn && introPace !== null
  useEffect(() => {
    if (!introOnReturn) return
    const open = () => {
      if (document.visibilityState === 'visible') setIntroOpen(true)
    }
    // Capture runs before the listener of useOpenedAt, which can bring a brief at once
    document.addEventListener('visibilitychange', open, { capture: true })
    return () => document.removeEventListener('visibilitychange', open, { capture: true })
  }, [introOnReturn])

  // Two frames later the first page has its styles
  useEffect(() => {
    if (!ready) {
      delete document.documentElement.dataset.started
      return
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        document.documentElement.dataset.started = ''
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [ready])

  const scene = winter ? 'winter' : theme === 'dark' ? 'night' : 'day'

  const finish = () => {
    // A page that already stands below the intro does not wait for the session check
    void (ready ? Promise.resolve() : sessionCheck).then(() =>
      startTransition(() => {
        setReady(true)
        setIntroOpen(false)
      }),
    )
  }

  return (
    <IntroOpen value={introOpen}>
      {ready && children}
      {introOpen && introPace !== null ? (
        <ViewTransition>
          <IntroScreen scene={scene} pace={introPace} onDismiss={finish} />
        </ViewTransition>
      ) : (
        !ready && (
          <ViewTransition>
            <LoadingScreen scene={scene} onFinished={finish} />
          </ViewTransition>
        )
      )}
    </IntroOpen>
  )
}
