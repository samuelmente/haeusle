export const titleSizes = ['large', 'medium'] as const

export type TitleSize = (typeof titleSizes)[number]

export const leadingPositions = ['beside', 'above'] as const

export type LeadingPosition = (typeof leadingPositions)[number]

export const leadingAligns = ['start', 'center'] as const

export type LeadingAlign = (typeof leadingAligns)[number]

export const noteSizes = ['regular', 'small'] as const

export type NoteSize = (typeof noteSizes)[number]
