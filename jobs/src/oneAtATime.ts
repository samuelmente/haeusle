// Calls during a run start one more run after it, however many there were
export function oneAtATime(run: () => Promise<void>, warn: (error: unknown) => void) {
  let running = false
  let waiting = false
  const start = () => {
    if (running) {
      waiting = true
      return
    }
    running = true
    void run()
      .catch(warn)
      .finally(() => {
        running = false
        if (!waiting) return
        waiting = false
        start()
      })
  }
  return start
}
