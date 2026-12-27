const PREFIX = 'manual:'

export function manualUid(id: string): string {
  return `${PREFIX}${id}`
}

export function isManualPickup(pickup: { ics_uid: string }): boolean {
  return pickup.ics_uid.startsWith(PREFIX)
}
