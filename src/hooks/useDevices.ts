import { allowPush, readDevices, removeDevice, type Device } from '@/data/push'
import { useReadAgain } from './useReadAgain'

export function useDevices() {
  const {
    data: devices,
    busy,
    problem,
    run,
  } = useReadAgain(readDevices, 'Die Geräte ließen sich nicht laden.')

  return {
    devices,
    busy,
    problem,
    allow: () => run('Nicht erlaubt. Bitte noch einmal versuchen.', allowPush),
    remove: (device: Device) =>
      run('Entfernen ging nicht. Bitte noch einmal versuchen.', () => removeDevice(device)),
  }
}
