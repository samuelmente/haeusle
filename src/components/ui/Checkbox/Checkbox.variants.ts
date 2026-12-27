export const checkboxEdges = ['inset', 'flush'] as const

export type CheckboxEdge = (typeof checkboxEdges)[number]
