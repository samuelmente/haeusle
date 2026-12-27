export const pageAligns = ['stretch', 'start'] as const

export type PageAlign = (typeof pageAligns)[number]

export const pageWidths = ['content', 'wide'] as const

export type PageWidth = (typeof pageWidths)[number]
