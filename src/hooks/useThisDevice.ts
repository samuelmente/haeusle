import { useState } from 'react'
import { pushSupported, thisDeviceName } from '@/data/push'
import { useModules } from '@/data/settings'
import { readStored, writeStored } from '@/data/storage'
import { deviceParts } from '@/lib/push/device'

const DEVICE_SETUP_STORAGE_KEY = 'haeusle:device-setup'

export function useThisDevice() {
  const [done, setDone] = useState(() => readStored(DEVICE_SETUP_STORAGE_KEY) !== null)
  const { isOn } = useModules()
  const parts = deviceParts({
    name: thisDeviceName(),
    installed: matchMedia('(display-mode: standalone)').matches,
    push: pushSupported(),
    shopping: isOn('shopping'),
  })

  return {
    parts,
    // A device that can do none of it skips the step
    open: !done && (parts.home || parts.push || parts.shortcut),
    finish: () => {
      writeStored(DEVICE_SETUP_STORAGE_KEY, 'done')
      setDone(true)
    },
  }
}
