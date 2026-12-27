export const rowTextReaches = ['title', 'row'] as const

export type RowTextReach = (typeof rowTextReaches)[number]

export const rowTextOverflows = ['clip', 'wrap'] as const

export type RowTextOverflow = (typeof rowTextOverflows)[number]
