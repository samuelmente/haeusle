import { useEffect } from 'react'
import { backupFeed } from './backup'
import { collections } from './collections'
import { markReachable, onReachableAgain } from './connection'
import { pb } from './pocketbase'
import { refetchMissed, retryWrites } from './saveChange'

const feeds = [...Object.values(collections), backupFeed]

// The SDK reconnects by itself but misses events in between, like those between the first fetch and the first connection
export function useRealtime() {
  useEffect(() => {
    // The SDK only reconnects after a successful first connection. A failed first attempt gives up
    let failed = false

    const subscribe = () => {
      failed = false
      const subscriptions = [
        pb.realtime.subscribe('PB_CONNECT', () => {
          // Back from unreachable, the listener below has refetched already
          const back = markReachable()
          if (!back) refetchMissed()
        }),
        ...feeds.map((feed) => feed.subscribe()),
      ]
      for (const subscription of subscriptions) {
        subscription.catch(() => {
          failed = true
        })
      }
    }

    // Goes in the same request as the new subscription, whose catch reports the failure
    const ignore = () => {}
    const unsubscribe = () => {
      pb.realtime.unsubscribe('PB_CONNECT').catch(ignore)
      for (const feed of feeds) feed.unsubscribe().catch(ignore)
    }

    // A new connection refetches on PB_CONNECT
    const resubscribe = () => {
      unsubscribe()
      subscribe()
    }

    const retry = () => {
      retryWrites()
      if (failed) resubscribe()
    }
    const retryVisible = () => {
      if (document.visibilityState === 'visible') retry()
    }

    subscribe()
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retryVisible)
    const stopBack = onReachableAgain(() => {
      // A failed subscription keeps a standing connection, which sends no PB_CONNECT
      const reconnects = failed && !pb.realtime.isConnected
      if (failed) resubscribe()
      if (!reconnects) refetchMissed()
    })

    return () => {
      stopBack()
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retryVisible)
      unsubscribe()
    }
  }, [])
}
