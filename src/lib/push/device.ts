export function deviceName(userAgent: string, touchPoints: number): string {
  if (userAgent.includes('iPhone')) return 'iPhone'
  // Safari on the iPad reports itself as a Mac
  if (userAgent.includes('Macintosh')) return touchPoints > 1 ? 'iPad' : 'Mac'
  // Android before Linux, its user agent names both
  if (userAgent.includes('Android')) return 'Android'
  if (userAgent.includes('Windows')) return 'Windows'
  if (userAgent.includes('Linux')) return 'Linux'
  return 'Gerät'
}

const phones = ['iPhone', 'iPad', 'Android']

export const isPhone = (name: string) => phones.includes(name)

type DeviceState = { name: string; installed: boolean; push: boolean; shopping: boolean }

export type DeviceParts = { home: boolean; push: boolean; shortcut: boolean }

const appleTouch = ['iPhone', 'iPad']

// The shortcut lives in the share menu of Apple's Shortcuts app
const apple = [...appleTouch, 'Mac']

export function deviceParts({ name, installed, push, shopping }: DeviceState): DeviceParts {
  return {
    home: appleTouch.includes(name) && !installed,
    push,
    shortcut: shopping && apple.includes(name),
  }
}
