import { useSyncExternalStore } from 'react'

const modalOpen = () => document.querySelector('dialog:modal') !== null

// A dialog that leaves the page while open fires neither toggle nor close, but the DOM changes
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] })
  return () => observer.disconnect()
}

export function useModalOpen() {
  return useSyncExternalStore(subscribe, modalOpen)
}
