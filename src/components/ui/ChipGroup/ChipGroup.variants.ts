import { legendDisplays } from '@/styles/legends'

export const chipGroupLayouts = ['wrap', 'scroll'] as const

export type ChipGroupLayout = (typeof chipGroupLayouts)[number]

export const chipGroupLegends = [...legendDisplays, 'title'] as const

export type ChipGroupLegend = (typeof chipGroupLegends)[number]
