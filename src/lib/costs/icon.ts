import type { CostCategory } from './month'

// Same as the migration, the first icon of a category is its default
export const costIcons = {
  loan: ['bank'],
  energy: ['lightning', 'flame', 'thermometer-hot', 'gas-can', 'charging-station', 'drop'],
  insurance: ['shield-check', 'house', 'couch', 'umbrella'],
  taxes: ['receipt'],
  waste: ['trash'],
  maintenance: ['wrench', 'flame', 'broom', 'fan'],
  other: ['coins', 'wifi-high', 'television-simple'],
} as const satisfies Record<CostCategory, readonly string[]>

export type CostIconName = (typeof costIcons)[CostCategory][number]

export function costIcon(category: CostCategory, icon: CostIconName | null): CostIconName {
  const icons: readonly CostIconName[] = costIcons[category]
  return icon !== null && icons.includes(icon) ? icon : costIcons[category][0]
}
