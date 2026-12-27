// Timers pause while the phone sleeps, visibilitychange catches up
export function subscribeToTurns(nextTurn: () => Date) {
  return (onChange: () => void): (() => void) => {
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(update, nextTurn().getTime() - Date.now())
    }
    const update = () => {
      window.clearTimeout(timer)
      onChange()
      schedule()
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') update()
    }

    schedule()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }
}
