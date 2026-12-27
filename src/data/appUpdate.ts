import { useSyncExternalStore } from 'react'
import { createStore } from './store'

// Whether to offer the new version, waiting or already taken over through another tab
const offered = createStore(false)
let dismissed = false
let registration: ServiceWorkerRegistration | undefined

function offer() {
  if (!dismissed) offered.set(true)
}

export function dismissUpdate() {
  dismissed = true
  offered.set(false)
}

export const getUpdateOffered = offered.get

export function useUpdateOffered() {
  return useSyncExternalStore(offered.subscribe, getUpdateOffered)
}

const reload = () => window.location.reload()

export function loadUpdate() {
  const waiting = registration?.waiting ?? null
  // Another tab has already activated the new version
  if (waiting === null) {
    reload()
    return
  }
  navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true })
  waiting.postMessage({ skipWaiting: true })
}

export function watchForUpdate(watched: ServiceWorkerRegistration) {
  registration = watched
  const { serviceWorker } = navigator
  // Without a controller it is the first install, whose worker claims the page too
  let { controller } = serviceWorker
  serviceWorker.addEventListener('controllerchange', () => {
    if (controller !== null) offer()
    controller = serviceWorker.controller
  })

  const offerInstalled = () => {
    // Not the live controller: WebKit can already name the first worker there while it still waits
    if (watched.waiting !== null && controller !== null) offer()
  }
  const watchInstalling = () => watched.installing?.addEventListener('statechange', offerInstalled)
  watched.addEventListener('updatefound', watchInstalling)
  watchInstalling()
  offerInstalled()
}
