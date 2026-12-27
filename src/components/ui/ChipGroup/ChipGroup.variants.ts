export const chipGroupLayouts = ['wrap', 'scroll'] as const

export type ChipGroupLayout = (typeof chipGroupLayouts)[number]
