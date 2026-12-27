export const listRowDensities = ['regular', 'compact'] as const

export type ListRowDensity = (typeof listRowDensities)[number]

const listRowTitleSizes = ['regular', 'large'] as const

export type ListRowTitleSize = (typeof listRowTitleSizes)[number]

const listRowElements = ['div', 'li', 'label'] as const

export type ListRowElement = (typeof listRowElements)[number]
