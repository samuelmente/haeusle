import { useEffect } from 'react'

// role="status" that appears together with its text is often not read out
export function useAnnouncement(text: string) {
  useEffect(() => {
    document.ariaNotify(text)
  }, [text])
}
