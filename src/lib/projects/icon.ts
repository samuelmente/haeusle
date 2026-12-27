import { iconFromTitle, type TitleIcon } from '@/lib/titleIcon'

export type ProjectCategory = 'renovation' | 'maintenance' | 'purchase' | 'garden'

const iconByCategory = {
  renovation: 'hammer',
  maintenance: 'wrench',
  purchase: 'couch',
  garden: 'plant',
} as const satisfies Record<ProjectCategory, string>

export type SuggestedIcon = TitleIcon | (typeof iconByCategory)[ProjectCategory] | 'house'

export function suggestedIcon(title: string, category: ProjectCategory | null): SuggestedIcon {
  const icon = iconFromTitle(title)
  if (icon !== null) return icon
  return category === null ? 'house' : iconByCategory[category]
}

type IconSource = { title: string; category: ProjectCategory | null }

// Only what changed: an unchanged field could undo a change of the other person
export function iconSourceChanges(
  project: IconSource & { icon: string },
  change: Partial<IconSource>,
): Partial<IconSource> & { icon?: SuggestedIcon } {
  const before = suggestedIcon(project.title, project.category)
  const { title, category } = { ...project, ...change }
  const after = suggestedIcon(title, category)
  // An icon that differs from the suggestion was chosen by hand and stays
  return project.icon !== before || after === before ? change : { ...change, icon: after }
}
