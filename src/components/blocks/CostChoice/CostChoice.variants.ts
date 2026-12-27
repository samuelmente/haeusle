const costChoiceKinds = ['waste', 'maintenance'] as const

export type CostChoiceKind = (typeof costChoiceKinds)[number]
