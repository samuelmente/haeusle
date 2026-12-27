const pageNames = {
  '/': 'Übersicht',
  '/more': 'Mehr',
  '/todos': 'Todos',
  '/shopping': 'Einkauf',
  '/recurring': 'Wiederkehrend',
  '/bins': 'Müll',
  '/projects': 'Projekte',
  '/costs': 'Fixkosten',
  '/settings': 'Einstellungen',
  '/settings/rooms': 'Räume',
  '/setup/modules': 'Bereiche',
  '/setup/people': 'Personen',
  '/setup/rooms': 'Räume',
} as const

export type BackTarget = keyof typeof pageNames

const isBackTarget = (path: string): path is BackTarget => Object.hasOwn(pageNames, path)

// The path may come from a history entry an older version wrote, so it can be unknown
export function backLabel(path: string): string {
  if (isBackTarget(path)) return `Zurück zu ${pageNames[path]}`
  if (path.startsWith('/projects/')) return 'Zurück zum Projekt'
  if (path.startsWith('/todos/')) return 'Zurück zum Todo'
  return 'Zurück'
}
