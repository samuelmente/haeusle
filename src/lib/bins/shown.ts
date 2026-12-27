type ShownPickup = { bin: string; cancelled: boolean }

// Cancelled pickups, those of a just deleted bin and those a bin keeps while it is taken away stay out
export function shownPickups<P extends ShownPickup>(
  pickups: readonly P[],
  bins: readonly { id: string; interval_days: number | null }[],
): P[] {
  const binIds = new Set(bins.filter((bin) => bin.interval_days === null).map((bin) => bin.id))
  return pickups.filter((pickup) => !pickup.cancelled && binIds.has(pickup.bin))
}
