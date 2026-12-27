import { groupProjects, type OrderableProject } from './order'

export type ChoosableProject = OrderableProject & { id: string }

export function projectChoices<T extends ChoosableProject>(
  projects: readonly T[],
  selected: string | null,
): T[] {
  const groups = groupProjects(projects)
  return [
    ...groups.active,
    ...groups.planned,
    ...groups.ideas,
    ...groups.done.filter((project) => project.id === selected),
  ]
}
