import { errorText } from '../../src/lib/errorText.ts'

// Only beats while realtime is connected, so a container without PocketBase shows as down
const BEAT_MS = 60_000
const TIMEOUT_MS = 10_000

export function startHeartbeat(pushUrl: string, realtime: { readonly isConnected: boolean }) {
  async function beat() {
    if (!realtime.isConnected) return
    try {
      const response = await fetch(pushUrl, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (!response.ok) console.warn(`jobs: heartbeat got status ${response.status}`)
    } catch (error) {
      console.warn(`jobs: heartbeat failed: ${errorText(error)}`)
    }
  }

  void beat()
  setInterval(() => void beat(), BEAT_MS)
}
