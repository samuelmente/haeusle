export const sectionAligns = ['stretch', 'start'] as const

export type SectionAlign = (typeof sectionAligns)[number]

export const sectionSpacings = ['small', 'regular', 'large'] as const

export type SectionSpacing = (typeof sectionSpacings)[number]

export const sectionHeads = ['baseline', 'center'] as const

export type SectionHead = (typeof sectionHeads)[number]
