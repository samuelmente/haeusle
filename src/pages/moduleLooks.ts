import type { DuotoneIconName, IconName } from '@/components/ui/Icon/Icon.variants'
import type { ModuleKey } from '@/lib/modules'
import type { PaletteTone } from '@/styles/tones'

// Navigation and the icon tile in the settings show the same icon
type ModuleLook = {
  label: string
  note: string
  icon: Extract<DuotoneIconName, IconName>
  tone: PaletteTone
}

export const moduleLooks: Record<ModuleKey, ModuleLook> = {
  shopping: {
    label: 'Einkauf',
    note: 'Bestellungen fürs Haus, mit Paketstatus',
    icon: 'basket',
    tone: 'honey',
  },
  bins: { label: 'Müll', note: 'Tonnen und Abholtermine', icon: 'trash', tone: 'sage' },
  recurring: {
    label: 'Wiederkehrend',
    note: 'Wartung und Aufgaben mit festem Plan',
    icon: 'arrows-clockwise',
    tone: 'sky',
  },
  projects: {
    label: 'Projekte',
    note: 'Renovierungen mit Todos und Budget',
    icon: 'paint-roller',
    tone: 'brick',
  },
  costs: {
    label: 'Fixkosten',
    note: 'Laufende Kosten und Verträge',
    icon: 'file-text',
    tone: 'berry',
  },
}

// Sidebar and More list the modules in this order, the setup keeps the order of modules
export const moduleGroups = [
  { title: 'Alltag', modules: ['shopping', 'recurring', 'bins'] },
  { title: 'Haus', modules: ['projects'] },
  { title: 'Geld und Planung', modules: ['costs'] },
] as const satisfies readonly { title: string; modules: readonly ModuleKey[] }[]

type Grouped = (typeof moduleGroups)[number]['modules'][number]
// Fails to compile while a module is in no group
true satisfies Exclude<ModuleKey, Grouped> extends never ? true : false
