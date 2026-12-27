export const stepBarLabels = ['visible', 'hidden'] as const

export type StepBarLabels = (typeof stepBarLabels)[number]
