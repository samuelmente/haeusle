const todoRowsVariants = ['list', 'overview', 'project'] as const

export type TodoRowsVariant = (typeof todoRowsVariants)[number]
