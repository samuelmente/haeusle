const todoRowSizes = ['regular', 'compact'] as const

export type TodoRowSize = (typeof todoRowSizes)[number]
