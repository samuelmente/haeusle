const moveDirections = ['up', 'down'] as const

export type MoveDirection = (typeof moveDirections)[number]
