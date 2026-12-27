import { counted } from '@/lib/counted'
import type { ProjectStatus } from './status'

export function projectsSummary(projects: readonly { status: ProjectStatus }[]): string {
  if (projects.length === 0) return 'Noch keine Projekte'
  const count = (status: ProjectStatus) =>
    projects.filter((project) => project.status === status).length
  const parts = [
    counted(count('active'), 'läuft', 'laufen'),
    counted(count('planned'), 'geplant', 'geplant'),
  ].filter((part) => part !== null)
  return parts.length === 0 ? 'Nichts geplant' : parts.join(', ')
}

export function linkedSummary(todos: number, items: number): string {
  const parts = [counted(todos, 'Todo', 'Todos'), counted(items, 'Einkauf', 'Einkäufe')].filter(
    (part) => part !== null,
  )
  return `Daran ${todos + items === 1 ? 'hängt' : 'hängen'} ${parts.join(' und ')}.`
}
