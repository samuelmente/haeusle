import type { PushMessage } from './lib/pushMessage'

declare const self: ServiceWorkerGlobalScope
declare const __PRECACHE__: readonly string[]
declare const __CACHE_NAME__: string

// Data never passes through here, it lives in the TanStack Query cache

self.addEventListener('install', (event) => {
  // The HTTP cache may still hold the page of the previous build
  const requests = __PRECACHE__.map((url) => new Request(url, { cache: 'reload' }))
  event.waitUntil(caches.open(__CACHE_NAME__).then((cache) => cache.addAll(requests)))
})

// Only on request: it takes over every open tab and deletes the cache their old code still uses
self.addEventListener('message', (event) => {
  const { skipWaiting } = event.data as { skipWaiting?: true }
  if (skipWaiting) event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => name !== __CACHE_NAME__).map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_/')) return
  event.respondWith(fromCache(request.mode === 'navigate' ? '/' : request))
})

async function fromCache(key: Request | string): Promise<Response> {
  const cache = await caches.open(__CACHE_NAME__)
  // PocketBase sends Vary: Origin, and the page asks for scripts with an Origin the install had not
  return (await cache.match(key, { ignoreVary: true })) ?? fetch(key)
}

// Every push must show a notification, or Safari ends the subscription
self.addEventListener('push', (event) => {
  const message = event.data?.json() as PushMessage
  event.waitUntil(
    self.registration.showNotification('Häusle', {
      body: message.body,
      icon: '/icon-192.png',
      data: message.url,
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(openPage(event.notification.data as string))
})

async function openPage(url: string) {
  const target = new URL(url, self.location.origin)
  if (target.origin !== self.location.origin) return
  const path = `${target.pathname}${target.search}${target.hash}`
  const [open] = await self.clients.matchAll({ type: 'window' })
  if (open === undefined) {
    await self.clients.openWindow(path)
    return
  }
  await open.focus()
  // The app navigates itself, a reload would lose what is on screen
  open.postMessage({ open: path })
}
