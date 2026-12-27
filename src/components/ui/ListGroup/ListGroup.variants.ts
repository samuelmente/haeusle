export const listGroupFolds = ['none', 'folded'] as const

export type ListGroupFold = (typeof listGroupFolds)[number]
