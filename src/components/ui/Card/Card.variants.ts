export const cardPaddings = ['none', 'small', 'regular', 'inline'] as const

export type CardPadding = (typeof cardPaddings)[number]

export const cardTones = ['plain', 'active', 'done'] as const

export type CardTone = (typeof cardTones)[number]

export const cardEdges = ['raised', 'flat'] as const

export type CardEdge = (typeof cardEdges)[number]
