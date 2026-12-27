import { startAuth } from './auth'
import { queryClient, restoreCache } from './queryClient'
import { layWaitingWrites, startQueue } from './saveChange'

export async function startData(): Promise<{ cached: boolean; sessionCheck: Promise<void> }> {
  const sessionCheck = startAuth()
  await startQueue()
  const cached = await restoreCache()
  if (cached) {
    // Before marking the lists stale: setting data would mark them fresh again
    layWaitingWrites()
    void queryClient.invalidateQueries({ refetchType: 'none' })
  }
  return { cached, sessionCheck }
}
